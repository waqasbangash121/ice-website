import {richDestinations,internalRichTarget,type RichFields} from "./rich-content";
import type postgres from "postgres";
import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { importBaseline, importHash, planHandoffImport, type HandoffImport, type ImportServices } from "./handoff-import";
import type { ImportEvidence } from "./handoff-evidence";
import { CompositionInputError, type CompositionStore } from "./schema";
import { privateLinks } from "./commands";
import { canonicalPath } from "../canonical-url";
import { h06CompositionItems, validateH06MainBatch } from "./h06-draft-scope";

export interface ImportSnapshot { workspace: { payload: CompositionStore; revision: number }; services: ImportServices }
export interface PreparedImport { revision: number; digest: string; diffHash: string; replayed: boolean; diff: { kind: string; id: string; before: string | null; after: string }[] }
export interface ReviewedMainDraftPlan extends Omit<PreparedImport, "replayed"> {
  mode: "offline-dry-run";
  workspace: "main";
  backupFileSha256: string;
  baseline: string;
}
export interface MainDraftProof {
  backup: ScopedImportBackup;
  projectRef: string;
  fileSha256: string;
  contentSha256: string;
  reviewed: ReviewedMainDraftPlan;
}
const geographyTables = ["ice_states", "ice_regions", "ice_localities", "ice_locality_postcodes", "ice_locality_regions", "ice_business_settings"];
const projectRefPattern = /^[a-z0-9]{20}$/;

/** Only bind a backup or write to a project that can be identified from its PostgreSQL connection. */
export function handoffSupabaseProjectRef(connectionString: string) {
  try {
    const url = new URL(connectionString);
    // postgres.js can pass connection query parameters through as startup options.
    if (!["postgres:", "postgresql:"].includes(url.protocol) ||
        [...url.searchParams.keys()].some(key => key !== "sslmode")) return undefined;
    const host = url.hostname;
    const direct = /^db\.([a-z0-9]{20})\.supabase\.co$/.exec(host);
    if (direct) return direct[1];
    if (/^[a-z0-9-]+\.pooler\.supabase\.com$/.test(host)) {
      return /^[^.]+\.([a-z0-9]{20})$/.exec(decodeURIComponent(url.username))?.[1];
    }
  } catch {
    return undefined;
  }
}
const isolated = (id: string) => {
  if (!/^h01-import-[a-f0-9-]{36}$/.test(id)) throw new CompositionInputError("This operation requires an explicit isolated H01 workspace.");
};
/** Serializers see services before workspace, matching the writer's lock order. */
export async function readImportSnapshot(db: postgres.Sql, workspaceId: string, lock = false): Promise<ImportSnapshot> {
  const serviceRows = lock
    ? await db`select id,payload,revision from public.ice_documents where namespace='services' and id=payload->'draft'->>'id' order by id for share`
    : await db`select id,payload,revision from public.ice_documents where namespace='services' and id=payload->'draft'->>'id' order by id`;
  const rows = lock
    ? await db`select payload,revision from public.ice_documents where namespace='workspace' and id=${workspaceId} for update`
    : await db`select payload,revision from public.ice_documents where namespace='workspace' and id=${workspaceId}`;
  if (rows.length !== 1) throw new CompositionInputError("Import workspace missing.");
  return { workspace: { payload: rows[0].payload as CompositionStore, revision: Number(rows[0].revision) }, services: serviceRows.map(r => ({ ...r.payload, documentRevision: Number(r.revision) })) as ImportServices };
}
/** Check only projections; never use them as a write authority. */
export async function verifyImportProjection(db: postgres.Sql, workspaceId: string, payload: CompositionStore) {
  const counts: Record<string, number> = {};
  for (const [kind, table] of [["blocks", "ice_blocks"], ["templates", "ice_templates"], ["pages", "ice_pages"]] as const) {
    const rows = await db`select id,record from public.${db(table)} where workspace_id=${workspaceId} order by id`;
    const projected = Object.fromEntries(rows.map(row => [row.id, row.record]));
    if (importHash(projected) !== importHash(payload[kind])) throw new CompositionInputError(`Source/projection mismatch: ${kind}.`);
    counts[kind] = rows.length;
  }
  const workspace = await db`select revision,schema_version from public.ice_cms_workspaces where id=${workspaceId}`;
  if (workspace.length !== 1 || workspace[0].schema_version !== payload.schemaVersion) throw new CompositionInputError("Workspace projection mismatch.");
  const source = await db`select revision from public.ice_documents where namespace='workspace' and id=${workspaceId}`;
  if (source.length !== 1 || Number(source[0].revision) !== Number(workspace[0].revision)) throw new CompositionInputError("Projection revision mismatch.");
  const expectedPlacements = Object.entries(payload.pages).flatMap(([id, record]) => (["draft", "published"] as const).filter(snapshot => snapshot === "draft" || record.publishedRevision > 0).flatMap(snapshot => record[snapshot].placements.map((p, i) => ({ page_id: id, snapshot, slot_id: p.slot || p.type, position: i + 1, block_type: p.type, block_id: p.ref || null, enabled: p.enabled }))));
  const actualPlacements = await db`select page_id,snapshot,slot_id,position,block_type,block_id,enabled from public.ice_page_placements where workspace_id=${workspaceId}`;
  const sorted = (rows: unknown[]) => rows.map(importHash).sort();
  if (importHash(sorted(expectedPlacements)) !== importHash(sorted([...actualPlacements]))) throw new CompositionInputError("Placement projection mismatch.");
  const expectedSlots = Object.entries(payload.templates).flatMap(([id, record]) => (["draft", "published"] as const).flatMap(snapshot => record[snapshot].placements.map((p, i) => ({ template_id: id, snapshot, slot_id: p.id, position: i + 1, block_type: p.block, rule: p.rule, contract: p.contract }))));
  const actualSlots = await db`select template_id,snapshot,slot_id,position,block_type,rule,contract from public.ice_template_slots where workspace_id=${workspaceId}`;
  if (importHash(sorted(expectedSlots)) !== importHash(sorted([...actualSlots]))) throw new CompositionInputError("Template slot projection mismatch.");
  const expectedHistory = (["blocks", "pages", "templates"] as const).flatMap(collection => Object.entries(payload[collection]).flatMap(([record_id, record]) => record.history.map((h: { version: number; action: string; actor: string; at: string }) => ({ collection, record_id, version: h.version, action: h.action, actor: h.actor, occurred_at: new Date(h.at).toISOString() }))));
  const actualHistory = await db`select collection,record_id,version,action,actor,occurred_at from public.ice_content_history where source_namespace='workspace' and source_id=${workspaceId}`;
  const normalizedHistory = actualHistory.map(row => ({ ...row, occurred_at: new Date(row.occurred_at).toISOString() }));
  if (importHash(sorted(expectedHistory)) !== importHash(sorted(normalizedHistory))) throw new CompositionInputError("History projection mismatch.");
  counts.placements = actualPlacements.length; counts.templateSlots = actualSlots.length; counts.history = actualHistory.length;
  return counts;
}
export async function prepareHandoffImport(db: postgres.Sql, workspaceId: string, batch: HandoffImport, evidence: ImportEvidence, sources: ReadonlyMap<string, Uint8Array>, actor: string): Promise<PreparedImport> {
  return await db.begin("isolation level repeatable read read only", async tx => {
    const snapshot = await readImportSnapshot(tx as unknown as postgres.Sql, workspaceId);
    const plan = planHandoffImport(snapshot.workspace.payload, batch, snapshot.services, sources, actor, evidence);
    return { revision: snapshot.workspace.revision, digest: plan.digest, diffHash: importHash(plan.diff), replayed: plan.replayed, diff: plan.diff };
  }) as unknown as PreparedImport;
}
export async function commitHandoffImportIsolated(db: postgres.Sql, workspaceId: string, batch: HandoffImport, prepared: PreparedImport, evidence: ImportEvidence, sources: ReadonlyMap<string, Uint8Array>, actor: string) {
  isolated(workspaceId);
  return withLockedWorkspace(db, workspaceId, async (sql, snapshot) => {
    const plan = planHandoffImport(snapshot.workspace.payload, batch, snapshot.services, sources, actor, evidence);
    if (plan.digest !== prepared.digest) throw new CompositionInputError("Prepared import content changed.");
    if (plan.replayed) return { revision: snapshot.workspace.revision, replayed: true };
    if (snapshot.workspace.revision !== prepared.revision || importHash(plan.diff) !== prepared.diffHash) throw new CompositionInputError("Prepared revision or dependency diff changed.");
    const revision = await saveWorkspace(sql, workspaceId, prepared.revision, plan.next, "Workspace CAS conflict.");
    return { revision, replayed: false };
  });
}
async function withLockedWorkspace<T>(db: postgres.Sql, workspaceId: string, action: (sql: postgres.Sql, snapshot: ImportSnapshot) => Promise<T>) {
  return db.begin("isolation level serializable", async tx => {
    const sql = tx as unknown as postgres.Sql;
    await sql`set local statement_timeout = '20s'`;
    await sql`set local lock_timeout = '5s'`;
    return action(sql, await readImportSnapshot(sql, workspaceId, true));
  });
}
async function saveWorkspace(sql: postgres.Sql, workspaceId: string, expectedRevision: number, next: CompositionStore, conflict: string) {
  const rows = await sql`update public.ice_documents set payload=${sql.json(next as unknown as postgres.JSONValue)},revision=revision+1 where namespace='workspace' and id=${workspaceId} and revision=${expectedRevision} returning revision`;
  if (rows.length !== 1) throw new CompositionInputError(conflict);
  await verifyImportProjection(sql, workspaceId, next);
  return Number(rows[0].revision);
}
export interface ScopedImportBackup { schema: 1; at: string; workspaceId: string; projectRef?: string; snapshot: ImportSnapshot; projectionCounts: Record<string, number>; geography: Record<string, unknown[]> }

function validateMainDraftProof(batch: HandoffImport, { backup, projectRef, fileSha256, contentSha256, reviewed }: MainDraftProof) {
  validateH06MainBatch(batch);
  if (!backup || backup.schema !== 1 || backup.workspaceId !== "main" ||
      !projectRefPattern.test(projectRef) || backup.projectRef !== projectRef ||
      !Number.isSafeInteger(backup.snapshot?.workspace?.revision) || backup.snapshot.workspace.revision <= 0 ||
      !backup.snapshot.workspace.payload || !Array.isArray(backup.snapshot.services) ||
      !geographyTables.every(table => Array.isArray(backup.geography?.[table])) ||
      !/^[a-f0-9]{64}$/.test(fileSha256) || importHash(backup) !== contentSha256) {
    throw new CompositionInputError("A verified scoped main backup is required.");
  }
  const baseline = importBaseline(backup.snapshot.workspace.payload, backup.snapshot.services);
  if (!reviewed || reviewed.mode !== "offline-dry-run" || reviewed.workspace !== "main" ||
      reviewed.backupFileSha256 !== fileSha256 || reviewed.revision !== backup.snapshot.workspace.revision ||
      reviewed.baseline !== baseline || batch.baseline !== baseline || reviewed.digest !== importHash(batch) ||
      !Array.isArray(reviewed.diff) || reviewed.diff.length !== batch.operations.length ||
      reviewed.diff.some((row, index) => {
        const operation = batch.operations[index];
        return row.kind !== operation.kind || row.id !== operation.id ||
          (operation.version === null ? row.before !== null : !row.before || !/^[a-f0-9]{64}$/.test(row.before)) ||
          !/^[a-f0-9]{64}$/.test(row.after);
      }) ||
      reviewed.diffHash !== importHash(reviewed.diff)) {
    throw new CompositionInputError("Reviewed main dry-run does not match the backup and batch.");
  }
}

function requireUnpublishedChanges(store: CompositionStore, before: CompositionStore, batch: HandoffImport) {
  for (const op of batch.operations) {
    const record = store[op.kind][op.id], old = before[op.kind][op.id];
    if (!record || record.status !== "draft" || record.publishedRevision !== (old?.publishedRevision ?? 0) ||
        (old && importHash(record.published) !== importHash(old.published))) {
      throw new CompositionInputError("Main H06 operations must preserve existing public snapshots and leave affected records as drafts.");
    }
  }
}

function assertOutsideImportUnchanged(before: CompositionStore, after: CompositionStore, batch: HandoffImport) {
  const affected = new Set(batch.operations.map(op => op.kind + ":" + op.id));
  for (const kind of ["blocks", "pages", "templates"] as const) {
    const otherRecords = (store: CompositionStore) => Object.fromEntries(
      Object.entries(store[kind]).filter(([id]) => !affected.has(kind + ":" + id)),
    );
    if (importHash(otherRecords(before)) !== importHash(otherRecords(after))) {
      throw new CompositionInputError("Main H06 operations cannot change unrelated records.");
    }
  }
  const otherReceipts = (store: CompositionStore) => [store.handoffImports, store.handoffRollbacks]
    .map(records => Object.fromEntries(Object.entries(records ?? {}).filter(([key]) => key !== batch.key)));
  if (before.schemaVersion !== after.schemaVersion || importHash(before.siteSettings) !== importHash(after.siteSettings) ||
      importHash(otherReceipts(before)) !== importHash(otherReceipts(after))) {
    throw new CompositionInputError("Main H06 operations cannot change other workspace state or receipts.");
  }
}

function planReviewedMainDrafts(snapshot: ImportSnapshot, batch: HandoffImport, proof: MainDraftProof, evidence: ImportEvidence, sources: ReadonlyMap<string, Uint8Array>, actor: string) {
  const { reviewed, backup } = proof;
  const store = snapshot.workspace.payload;
  if (!store.handoffImports?.[batch.key] && !store.handoffRollbacks?.[batch.key] &&
      (snapshot.workspace.revision !== reviewed.revision || importBaseline(store, snapshot.services) !== reviewed.baseline)) {
    throw new CompositionInputError("Main revision or dependency baseline changed. Take a fresh backup and dry run.");
  }
  const plan = planHandoffImport(store, batch, snapshot.services, sources, actor, evidence);
  requireUnpublishedChanges(plan.next, backup.snapshot.workspace.payload, batch);
  assertOutsideImportUnchanged(store, plan.next, batch);
  if (!plan.replayed && (plan.digest !== reviewed.digest || importHash(plan.diff) !== reviewed.diffHash)) {
    throw new CompositionInputError("Main dry-run diff changed. Review a fresh plan.");
  }
  return { ...plan, revision: snapshot.workspace.revision };
}

/** Compute the exact guarded main draft output without connecting or mutating the input. */
export function planH06MainDrafts(snapshot: ImportSnapshot, batch: HandoffImport, proof: MainDraftProof, evidence: ImportEvidence, sources: ReadonlyMap<string, Uint8Array>, actor: string) {
  validateMainDraftProof(batch, proof);
  return planReviewedMainDrafts(snapshot, batch, proof, evidence, sources, actor);
}

/** Apply a reviewed H06 draft batch to main using the backed-up state as a precondition. */
export async function commitHandoffImportMainDrafts(db: postgres.Sql, batch: HandoffImport, proof: MainDraftProof, evidence: ImportEvidence, sources: ReadonlyMap<string, Uint8Array>, actor: string) {
  validateMainDraftProof(batch, proof);
  const { reviewed, backup } = proof;
  return withLockedWorkspace(db, "main", async (sql, snapshot) => {
    const plan = planReviewedMainDrafts(snapshot, batch, proof, evidence, sources, actor);
    const projectionCounts = await verifyImportProjection(sql, "main", snapshot.workspace.payload);
    if (plan.replayed) return { revision: snapshot.workspace.revision, replayed: true };
    if (importHash(projectionCounts) !== importHash(backup.projectionCounts) ||
        importHash(await readHandoffGeography(sql)) !== importHash(backup.geography)) {
      throw new CompositionInputError("Main scope changed since the backup. Take a fresh backup and dry run.");
    }
    const revision = await saveWorkspace(sql, "main", reviewed.revision, plan.next, "Main workspace CAS conflict.");
    return { revision, replayed: false };
  });
}

async function readHandoffGeography(sql: postgres.Sql) {
  const geography: Record<string, unknown[]> = {};
  for (const table of geographyTables) {
    geography[table] = [...await sql`select * from public.${sql(table)} order by 1,2`];
  }
  return geography;
}
/** A fresh private source/dependency backup. Restore always goes through ice_documents. */
export async function backupHandoffScope(db: postgres.Sql, workspaceId: string, projectRef?: string) {
  if (projectRef !== undefined && !projectRefPattern.test(projectRef)) throw new CompositionInputError("Invalid backup project reference.");
  const backup = await db.begin("isolation level repeatable read read only", async tx => {
    const sql = tx as unknown as postgres.Sql, snapshot = await readImportSnapshot(sql, workspaceId);
    const projectionCounts = await verifyImportProjection(sql, workspaceId, snapshot.workspace.payload);
    const geography = await readHandoffGeography(sql);
    return { schema: 1, at: new Date().toISOString(), workspaceId, ...(projectRef ? { projectRef } : {}), snapshot, projectionCounts, geography } as ScopedImportBackup;
  }) as unknown as ScopedImportBackup;
  const directory = ".data/backups/handoff";
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const path = `${directory}/${Date.now()}-${randomUUID()}.json`;
  await writeFile(path, JSON.stringify(backup) + "\n", { flag: "wx", mode: 0o600 });
  return { backup, path, sha256: importHash(backup) };
}
function referencesCanonicalPath(value: unknown, paths: ReadonlySet<string>): boolean {
  if (!value || typeof value !== "object") return false;
  const matches = (href: string) => {
    const target = internalRichTarget(href);
    const path = target?.path && canonicalPath(target.path);
    return !!path && paths.has(path);
  };
  return richDestinations(value as RichFields).some(matches) || Object.entries(value).some(([field, child]) =>
    (field === "href" || field === "policyHref") && typeof child === "string"
      ? matches(child)
      : referencesCanonicalPath(child, paths));
}

/** Scope-limited restore: refuses edited owned records and newly attached dependencies. */
export function planHandoffRollback(current: CompositionStore, before: CompositionStore, key: string, services: ImportServices = []) {
  const receipt = current.handoffImports?.[key];
  if (!receipt || before.handoffImports?.[key] || current.handoffRollbacks?.[key]) throw new CompositionInputError("Rollback receipt missing or already consumed.");
  const owned = new Set(receipt.outputs.map(o => `${o.kind}:${o.id}`));
  const servicePaths = services.flatMap(service => service.published ? [`/services/${service.published.slug || service.published.id}`] : []);
  const priorH06Paths = h06CompositionItems(key) ? new Set(privateLinks(before, servicePaths).map(canonicalPath)) : undefined;
  for (const output of receipt.outputs) {
    if ((before[output.kind][output.id] ? importHash(before[output.kind][output.id]) : null) !== output.beforeHash) throw new CompositionInputError("Rollback backup does not match the receipt's original record.");
    if (importHash(current[output.kind][output.id]) !== output.hash) throw new CompositionInputError("Rollback would overwrite a later edit.");
    if (output.kind === "blocks") for (const [id, record] of Object.entries(current.blocks)) {
      if (owned.has(`blocks:${id}`)) continue;
      const snapshots = [record.draft, record.published];
      const policy = snapshots.some(block => block.reassurance?.policyId === output.id);
      const scope = snapshots.some(block => block.checklist?.scopeId === output.id);
      if ((policy || scope) && importHash(record) !== importHash(before.blocks[id])) {
        throw new CompositionInputError(`Rollback ${policy ? "policy" : "checklist scope"} dependency changed outside its owned scope.`);
      }
    }
    if (output.kind === "blocks" || output.kind === "templates") {
      for (const [id, page] of Object.entries(current.pages)) {
        const used = [page.draft, page.published].some(p => output.kind === "templates" ? p.template === output.id : p.placements.some(slot => slot.ref === output.id));
        if (used && !owned.has(`pages:${id}`) && importHash(page) !== importHash(before.pages[id])) throw new CompositionInputError("Rollback dependency changed outside its owned scope.");
      }
    }
    if (output.kind === "pages" && !before.pages[output.id]) {
      const path = canonicalPath(current.pages[output.id].draft.path);
      if (path) {
        const removed = new Set([path]);
        const orphaned = (record: unknown, original: unknown) => referencesCanonicalPath(record, removed) &&
          (!priorH06Paths?.has(path) || importHash(record) !== importHash(original));
        for (const kind of ["blocks", "pages"] as const) for (const [id, record] of Object.entries(current[kind])) {
          if (!owned.has(`${kind}:${id}`) && orphaned(record, before[kind][id])) throw new CompositionInputError("Rollback would orphan an outside canonical link dependency.");
        }
        if (orphaned(current.siteSettings, before.siteSettings)) throw new CompositionInputError("Rollback would orphan a site settings link dependency.");
      }
    }
  }
  const next = structuredClone(current);
  for (const { kind, id } of receipt.outputs) {
    if (before[kind][id]) (next[kind] as Record<string, unknown>)[id] = structuredClone(before[kind][id]);
    else delete next[kind][id];
  }
  delete next.handoffImports![key];
  if (receipt.futureTargets?.length) {
    const remaining = new Set(privateLinks(next, servicePaths).map(canonicalPath));
    const withdrawn = new Set<string>();
    for (const target of receipt.futureTargets) {
      const path = canonicalPath(target.path);
      if (path && !remaining.has(path)) withdrawn.add(path);
    }
    if (withdrawn.size) {
      const laterLink = (current: unknown, original: unknown) =>
        referencesCanonicalPath(current, withdrawn) && importHash(current) !== importHash(original);
      const changedDependency = (["blocks", "pages"] as const).some(kind =>
        Object.entries(next[kind]).some(([id, record]) => laterLink(record, before[kind][id])));
      if (changedDependency || laterLink(next.siteSettings, before.siteSettings)) {
        throw new CompositionInputError("Rollback would withdraw a private link destination still in use.");
      }
    }
  }
  next.handoffRollbacks = { ...next.handoffRollbacks, [key]: { digest: receipt.digest, at: new Date().toISOString() } };
  return next;
}
export async function rollbackHandoffImportIsolated(db: postgres.Sql, workspaceId: string, backup: ScopedImportBackup, key: string, expectedRevision: number) {
  isolated(workspaceId);
  if (backup.schema !== 1 || backup.workspaceId !== workspaceId) throw new CompositionInputError("Rollback backup scope mismatch.");
  return withLockedWorkspace(db, workspaceId, async (sql, snapshot) => {
    if (snapshot.workspace.revision !== expectedRevision || importHash(snapshot.services) !== importHash(backup.snapshot.services)) throw new CompositionInputError("Rollback revision or service dependency drift.");
    if (snapshot.workspace.payload.handoffImports?.[key]?.baseline !== importBaseline(backup.snapshot.workspace.payload, backup.snapshot.services)) throw new CompositionInputError("Rollback backup baseline mismatch.");
    const next = planHandoffRollback(snapshot.workspace.payload, backup.snapshot.workspace.payload, key, snapshot.services);
    return { revision: await saveWorkspace(sql, workspaceId, expectedRevision, next, "Rollback CAS conflict.") };
  });
}

/** Restore only unchanged records tracked by the reviewed H06 import receipt. */
export async function rollbackHandoffImportMainDrafts(db: postgres.Sql, batch: HandoffImport, proof: MainDraftProof, expectedRevision: number) {
  validateMainDraftProof(batch, proof);
  const { backup, reviewed } = proof;
  if (!Number.isSafeInteger(expectedRevision) || expectedRevision <= reviewed.revision) {
    throw new CompositionInputError("An explicit current main revision is required for rollback.");
  }
  return withLockedWorkspace(db, "main", async (sql, snapshot) => {
    const store = snapshot.workspace.payload;
    if (snapshot.workspace.revision !== expectedRevision || importHash(snapshot.services) !== importHash(backup.snapshot.services)) {
      throw new CompositionInputError("Main rollback revision or service dependency changed.");
    }
    const receipt = store.handoffImports?.[batch.key];
    if (!receipt || receipt.digest !== reviewed.digest || receipt.baseline !== reviewed.baseline ||
        receipt.outputs.length !== batch.operations.length || receipt.outputs.some((out, index) => {
          const operation = batch.operations[index];
          const original = backup.snapshot.workspace.payload[operation.kind][operation.id];
          return out.kind !== operation.kind || out.id !== operation.id ||
            out.beforeHash !== (original ? importHash(original) : null);
        })) {
      throw new CompositionInputError("Main rollback requires the original reviewed import receipt.");
    }
    requireUnpublishedChanges(store, backup.snapshot.workspace.payload, batch);
    const next = planHandoffRollback(store, backup.snapshot.workspace.payload, batch.key, snapshot.services);
    assertOutsideImportUnchanged(store, next, batch);
    await verifyImportProjection(sql, "main", store);
    return { revision: await saveWorkspace(sql, "main", expectedRevision, next, "Main rollback CAS conflict.") };
  });
}
