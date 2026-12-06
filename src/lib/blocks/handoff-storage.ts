import {richDestinations,internalRichTarget,type RichFields} from "./rich-content";
import type postgres from "postgres";
import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { importBaseline, importHash, planHandoffImport, type HandoffImport, type ImportServices } from "./handoff-import";
import type { ImportEvidence } from "./handoff-evidence";
import { CompositionInputError, type CompositionStore } from "./schema";
import { canonicalPath } from "../canonical-url";

export interface ImportSnapshot { workspace: { payload: CompositionStore; revision: number }; services: ImportServices }
export interface PreparedImport { revision: number; digest: string; diffHash: string; replayed: boolean; diff: { kind: string; id: string; before: string | null; after: string }[] }
const isolated = (id: string) => {
  if (!/^h01-import-[a-f0-9-]{36}$/.test(id)) throw new CompositionInputError("Writes require an explicit isolated H01 workspace; active apply is not enabled.");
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
  return await db.begin("isolation level serializable", async tx => {
    const sql = tx as unknown as postgres.Sql;
    await sql`set local statement_timeout = '20s'`;
    await sql`set local lock_timeout = '5s'`;
    const snapshot = await readImportSnapshot(sql, workspaceId, true);
    const plan = planHandoffImport(snapshot.workspace.payload, batch, snapshot.services, sources, actor, evidence);
    if (plan.digest !== prepared.digest) throw new CompositionInputError("Prepared import content changed.");
    if (plan.replayed) return { revision: snapshot.workspace.revision, replayed: true };
    if (snapshot.workspace.revision !== prepared.revision || importHash(plan.diff) !== prepared.diffHash) throw new CompositionInputError("Prepared revision or dependency diff changed.");
    const rows = await sql`update public.ice_documents set payload=${sql.json(plan.next as unknown as postgres.JSONValue)},revision=revision+1 where namespace='workspace' and id=${workspaceId} and revision=${prepared.revision} returning revision`;
    if (rows.length !== 1) throw new CompositionInputError("Workspace CAS conflict.");
    await verifyImportProjection(sql, workspaceId, plan.next);
    return { revision: Number(rows[0].revision), replayed: false };
  });
}
export interface ScopedImportBackup { schema: 1; at: string; workspaceId: string; snapshot: ImportSnapshot; projectionCounts: Record<string, number>; geography: Record<string, unknown[]> }
/** A fresh private source/dependency backup. Restore always goes through ice_documents. */
export async function backupHandoffScope(db: postgres.Sql, workspaceId: string) {
  const backup = await db.begin("isolation level repeatable read read only", async tx => {
    const sql = tx as unknown as postgres.Sql, snapshot = await readImportSnapshot(sql, workspaceId);
    const projectionCounts = await verifyImportProjection(sql, workspaceId, snapshot.workspace.payload);
    const geography: Record<string, unknown[]> = {};
    for (const table of ["ice_states", "ice_regions", "ice_localities", "ice_locality_postcodes", "ice_locality_regions", "ice_business_settings"]) {
      geography[table] = [...await sql`select * from public.${sql(table)} order by 1,2`];
    }
    return { schema: 1, at: new Date().toISOString(), workspaceId, snapshot, projectionCounts, geography } as ScopedImportBackup;
  }) as unknown as ScopedImportBackup;
  const directory = ".data/backups/handoff";
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const path = `${directory}/${Date.now()}-${randomUUID()}.json`;
  await writeFile(path, JSON.stringify(backup) + "\n", { flag: "wx", mode: 0o600 });
  return { backup, path, sha256: importHash(backup) };
}
/** Scope-limited restore: refuses edited owned records and newly attached dependencies. */
export function planHandoffRollback(current: CompositionStore, before: CompositionStore, key: string) {
  const receipt = current.handoffImports?.[key];
  if (!receipt || before.handoffImports?.[key] || current.handoffRollbacks?.[key]) throw new CompositionInputError("Rollback receipt missing or already consumed.");
  const owned = new Set(receipt.outputs.map(o => `${o.kind}:${o.id}`));
  for (const output of receipt.outputs) {
    if ((before[output.kind][output.id] ? importHash(before[output.kind][output.id]) : null) !== output.beforeHash) throw new CompositionInputError("Rollback backup does not match the receipt's original record.");
    if (importHash(current[output.kind][output.id]) !== output.hash) throw new CompositionInputError("Rollback would overwrite a later edit.");
    if(output.kind==='blocks')for(const [id,record]of Object.entries(current.blocks)){
      if(!owned.has(`blocks:${id}`)&&[record.draft,record.published].some(b=>b.reassurance?.policyId===output.id)&&importHash(record)!==importHash(before.blocks[id]))throw new CompositionInputError('Rollback policy dependency changed outside its owned scope.');
    }
    if (output.kind === "blocks" || output.kind === "templates") {
      for (const [id, page] of Object.entries(current.pages)) {
        const used = [page.draft, page.published].some(p => output.kind === "templates" ? p.template === output.id : p.placements.some(slot => slot.ref === output.id));
        if (used && !owned.has(`pages:${id}`) && importHash(page) !== importHash(before.pages[id])) throw new CompositionInputError("Rollback dependency changed outside its owned scope.");
      }
    }
    if (output.kind === "pages" && !before.pages[output.id]) {
      const path = canonicalPath(current.pages[output.id].draft.path);
      const referencesPath = (value: unknown): boolean => !!value && typeof value === "object" && (richDestinations(value as RichFields).some(href=>{const t=internalRichTarget(href);return !!t?.path&&canonicalPath(t.path)===path;}) || Object.entries(value).some(([field, child]) => (field === "href" || field === "policyHref") && typeof child === "string" ? canonicalPath(child.split(/[?#]/)[0]) === path : referencesPath(child)));
      for (const kind of ["blocks", "pages"] as const) for (const [id, record] of Object.entries(current[kind])) {
        if (!owned.has(`${kind}:${id}`) && referencesPath(record)) throw new CompositionInputError("Rollback would orphan an outside canonical link dependency.");
      }
    }
  }
  const next = structuredClone(current);
  for (const { kind, id } of receipt.outputs) {
    if (before[kind][id]) (next[kind] as Record<string, unknown>)[id] = structuredClone(before[kind][id]);
    else delete next[kind][id];
  }
  delete next.handoffImports![key];
  next.handoffRollbacks = { ...next.handoffRollbacks, [key]: { digest: receipt.digest, at: new Date().toISOString() } };
  return next;
}
export async function rollbackHandoffImportIsolated(db: postgres.Sql, workspaceId: string, backup: ScopedImportBackup, key: string, expectedRevision: number) {
  isolated(workspaceId);
  if (backup.schema !== 1 || backup.workspaceId !== workspaceId) throw new CompositionInputError("Rollback backup scope mismatch.");
  return await db.begin("isolation level serializable", async tx => {
    const sql = tx as unknown as postgres.Sql;
    await sql`set local statement_timeout = '20s'`;
    await sql`set local lock_timeout = '5s'`;
    const snapshot = await readImportSnapshot(sql, workspaceId, true);
    if (snapshot.workspace.revision !== expectedRevision || importHash(snapshot.services) !== importHash(backup.snapshot.services)) throw new CompositionInputError("Rollback revision or service dependency drift.");
    if (snapshot.workspace.payload.handoffImports?.[key]?.baseline !== importBaseline(backup.snapshot.workspace.payload, backup.snapshot.services)) throw new CompositionInputError("Rollback backup baseline mismatch.");
    const next = planHandoffRollback(snapshot.workspace.payload, backup.snapshot.workspace.payload, key);
    const rows = await sql`update public.ice_documents set payload=${sql.json(next as unknown as postgres.JSONValue)},revision=revision+1 where namespace='workspace' and id=${workspaceId} and revision=${expectedRevision} returning revision`;
    if (rows.length !== 1) throw new CompositionInputError("Rollback CAS conflict.");
    await verifyImportProjection(sql, workspaceId, next);
    return { revision: Number(rows[0].revision) };
  });
}
