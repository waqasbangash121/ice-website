import { createHash } from "node:crypto";
import { canonicalPath } from "../canonical-url";
import { applyCompositionCommand, publicLinks, type RecordKind } from "./commands";
import { CompositionInputError, type CompositionStore } from "./schema";
import { validateProjection, type ImportEvidence } from "./handoff-evidence";
import { h06CompositionItems, validateH06MainBatch } from "./h06-draft-scope";
import { validateH06SourcePage } from "./h06-page-source";

/** Versioned source evidence stays in the authoritative workspace, never a public store. */
export interface SourceReceipt { path: string; sha256: string; start: number; end: number }
export interface ImportOperation {
  kind: RecordKind; id: string; version: number | null;
  content: Record<string, unknown>; source: SourceReceipt;
  compositionServiceId?: string;
  itemId: string;
  scopeSourceBlock?: "B19";
  projections: { pointer: string; fieldId: string; transform?: {kind:"held-review-collection-v1"} | {kind:"blog-listing-controls-v1"} | {kind:"editorial-contents-v1"} | {kind:"editorial-structure-v1"} | {kind:"legal-source-v1"} | {kind:"markdown-v1";headingOffset:0|1|2} | {kind:"scope-status-v1"} | {kind:"action-secondary-v1"} | {kind:"source-href-v1";index:number} | {kind:"source-inline-v1"|"sydney-coverage-helper-v1";field:string;start:number;end:number;hrefFieldId:string;index:number} | {kind:"inline-link-v1";field:string;start:number;anchorFieldId:string;hrefFieldId:string} }[];
}
export interface HandoffImport {
  schema: 1; key: string; sourceVersion: string; baseline: string;
  evidenceHash: string;
  operations: ImportOperation[];
  futureTargets?: {itemId:string;path:string}[];
}
export interface ImportReceipt { digest: string; sourceVersion: string; baseline: string; evidenceHash: string; futureTargets?:{itemId:string;path:string}[]; projections: ImportOperation["projections"][]; sources: SourceReceipt[]; outputs: { kind: RecordKind; id: string; hash: string; beforeHash: string | null }[] }
export type ImportServices = { draft: { id: string; slug?: string }; published?: { id: string; slug?: string } }[];
type Services = ImportServices;
function stable(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([k, v]) => [k, stable(v)]));
  return value;
}
export const importHash = (value: unknown) => createHash("sha256").update(JSON.stringify(stable(value)) ?? "undefined").digest("hex");
/** Conservative dependency closure includes all draft/public reservations and service context. */
export const importBaseline = (store: CompositionStore, services: Services) => importHash({ store, services });
const diffHash = (record: unknown) => {
  const fields = { ...(record as Record<string, unknown>) }; delete fields.history;
  return importHash(fields);
};
const fail = (message: string): never => { throw new CompositionInputError(message); };
function reservations(store: CompositionStore, services: Services) {
  const paths = new Map<string, string>();
  const reserve = (path: string, owner: string) => {
    const key = canonicalPath(path); if (!key) throw new CompositionInputError("Invalid canonical reservation.");
    if (paths.has(key) && paths.get(key) !== owner) fail("Canonical route ownership conflict.");
    paths.set(key, owner);
  };
  for (const [id, record] of Object.entries(store.pages)) for (const page of [record.draft, record.published]) reserve(page.path, `page:${id}`);
  for (const service of services) for (const variant of [service.draft, service.published].filter((v): v is Services[number]["draft"] => !!v)) {
    if (variant.id !== service.draft.id) fail("Service identity conflict.");
    const path = `/services/${variant.slug || variant.id}`;
    // An existing composition may own this service route, but never another service's context.
    const owners = Object.entries(store.pages).filter(([, r]) => [r.draft, r.published].some(p => canonicalPath(p.path) === canonicalPath(path)));
    if (owners.some(([, r]) => r.draft.serviceId !== service.draft.id || r.published.serviceId !== service.draft.id)) fail("Service fallback ownership conflict.");
    reserve(path, owners.length === 1 ? `page:${owners[0][0]}` : `service:${service.draft.id}`);
  }
  return paths;
}
/** Pure dry-run; callers must provide original bytes, not extracted/trimmed copy. */
export function planHandoffImport(store: CompositionStore, batch: HandoffImport, services: Services, sources: ReadonlyMap<string, Uint8Array>, actor: string, evidence: ImportEvidence) {
  if (batch.schema !== 1 || !/^[a-z0-9][a-z0-9-]{7,79}$/.test(batch.key) || !batch.sourceVersion?.trim() || batch.sourceVersion.length > 100 || !actor.trim() || !Array.isArray(batch.operations) || !batch.operations.length || batch.operations.length > 250 || JSON.stringify(batch).length > 2000000) fail("Invalid import envelope.");
  const digest = importHash(batch);
  const h06Pages = h06CompositionItems(batch.key);
  if (h06Pages) validateH06MainBatch(batch);
  if (store.handoffRollbacks?.[batch.key]) fail("This import was rolled back; use a newly reviewed import identity.");
  if (evidence.schema !== 1 || batch.evidenceHash !== importHash(evidence) || new Set(evidence.fields.map(f => f.id)).size !== evidence.fields.length || new Set(evidence.holds.map(h => h.id)).size !== evidence.holds.length) fail("Source policy changed or contains duplicate identities.");
  if(batch.futureTargets!==undefined){if(!Array.isArray(batch.futureTargets)||batch.futureTargets.length>300)fail('Bound private future targets to source inventory.');const seen=new Set<string>();for(const target of batch.futureTargets){const key=target&&canonicalPath(target.path);if(!key||key!==canonicalPath(evidence.routes[target.itemId]||'')||seen.has(key))fail('Future target must identify its unique original source route.');seen.add(key!);}}
  for (const op of batch.operations) {
    if (!["pages", "blocks", "templates"].includes(op.kind) || !op.source || !Array.isArray(op.projections)) fail("Invalid import operation.");
    if(op.kind==='blocks'&&op.content.scope&&/^page-\d{3}$/.test(op.itemId)){
      const scope=op.content.scope as {serviceId?:unknown};const route=canonicalPath(evidence.routes[op.itemId]||'')?.replace(/\/checklist\/$/,'/');
      const service=services.find(s=>s.draft.id===scope.serviceId);const slug=service?.published?.slug||service?.draft.slug||service?.draft.id;
      const canonicalService=slug?canonicalPath('/services/'+slug):null;
      if(!route||!canonicalService||!route.endsWith('/'+canonicalService.split('/').filter(Boolean).at(-1)+'/'))fail('Source scope must match the existing service identity of its source route.');
    }
    const source = op.source, bytes = sources.get(source.path);
    if (!bytes || !/^[a-f0-9]{64}$/.test(source.sha256) || createHash("sha256").update(bytes).digest("hex") !== source.sha256 || !Number.isInteger(source.start) || !Number.isInteger(source.end) || source.start < 0 || source.end <= source.start || source.end > bytes.length) fail("Exact source receipt mismatch.");
  }
  const plannedBlocks = new Map(batch.operations.filter(op => op.kind === "blocks").map(op => [op.id, op]));
  const getDraftBlock = (id: string): unknown => plannedBlocks.get(id)?.content ?? store.blocks[id]?.draft;
  const checkProjection = (op: ImportOperation, previous: unknown) => {
    if (h06Pages && op.kind === "pages") {
      validateH06SourcePage(op, store, services, evidence, sources, plannedBlocks, getDraftBlock);
    } else validateProjection(op, previous, evidence, sources, getDraftBlock);
  };
  const previous = store.handoffImports?.[batch.key];
  if (previous) {
    if (previous.digest !== digest) fail("Import key already contains different content.");
    for (const op of batch.operations) checkProjection(op, op.content);
    if (previous.outputs.some(o => importHash(store[o.kind][o.id]) !== o.hash)) fail("Imported records changed; replay cannot overwrite later edits.");
    return { replayed: true, digest, diff: [], next: structuredClone(store) };
  }
  for (const op of batch.operations) checkProjection(op, store[op.kind]?.[op.id]?.draft);
  if (batch.baseline !== importBaseline(store, services)) fail("Workspace or dependency drift; prepare a fresh dry-run.");
  reservations(store, services);
  const next = structuredClone(store); const seen = new Set<string>();
  const diff: { kind: RecordKind; id: string; before: string | null; after: string }[] = [];
  for (const op of batch.operations) {
    if (!["pages", "blocks", "templates"].includes(op.kind) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(op.id) || op.id.length > 80 || seen.has(`${op.kind}:${op.id}`)) fail("Invalid or duplicate record binding.");
    seen.add(`${op.kind}:${op.id}`);
    const source = op.source; const bytes = sources.get(source.path);
    if (!bytes || !/^[a-f0-9]{64}$/.test(source.sha256) || createHash("sha256").update(bytes).digest("hex") !== source.sha256 || !Number.isInteger(source.start) || !Number.isInteger(source.end) || source.start < 0 || source.end <= source.start || source.end > bytes.length) fail("Exact source receipt mismatch.");
    const existing = next[op.kind][op.id];
    if ((existing?.version ?? null) !== op.version || op.content.id !== op.id) fail("Record identity/version conflict.");
    if (!existing && op.kind === "pages") {
      const owner = reservations(next, services).get(canonicalPath(String(op.content.path)) || "");
      if (owner && (!owner.startsWith("service:") || op.compositionServiceId !== owner.slice(8) || op.content.serviceId !== op.compositionServiceId)) fail("Choose an explicit compatible service composition binding.");
    }
    const beforeHash = existing ? diffHash(existing) : null;
    const form = new FormData();
    form.set("action", existing ? "save" : "create"); form.set("newId", op.id); form.set("version", String(op.version ?? 0));
    form.set("owner", actor); form.set("source", `${batch.sourceVersion}:${source.path}#bytes=${source.start}-${source.end};sha256=${source.sha256}`);
    const commandContent = structuredClone(op.content);
    if (op.kind === "pages") {
      const previousPath = next.pages[op.id]?.draft.path;
      if (previousPath && canonicalPath(previousPath) === canonicalPath(String(commandContent.path))) commandContent.path = previousPath;
      else commandContent.path = String(commandContent.path).replace(/\/$/, "") || "/";
    }
    form.set("content", JSON.stringify(commandContent));
    // Source text remains untouched. Only typed destinations explicitly supplied by the batch
    // are admitted privately; workflow calls never receive these extra private destinations.
    const plannedPaths = [...batch.operations.filter(o => o.kind === "pages").map(o => String(o.content.path)),...(batch.futureTargets||[]).map(t=>t.path)];
    const servicePaths = services.filter(s => s.published).map(s => `/services/${s.published!.slug || s.published!.id}`);
    const allowed = [...publicLinks(next, servicePaths), ...plannedPaths];
    const canonicalLinks = allowed.map(p => canonicalPath(p)).filter((p): p is string => !!p);
    const draftPaths = [...allowed, ...canonicalLinks];
    if (h06Pages && op.kind === "pages" && existing && next.pages[op.id].draft.template !== commandContent.template) {
      form.set("action", "change-template");
      form.set("template", String(commandContent.template));
      applyCompositionCommand(next, "pages", op.id, form, actor, services, draftPaths);
      form.set("action", "save");
      form.set("version", String(next.pages[op.id].version));
    }
    applyCompositionCommand(next, op.kind, existing ? op.id : "new", form, actor, services, draftPaths);
    if (!existing && op.kind === "pages") {
      // Create establishes immutable context; save validates the authored placements/metadata.
      form.set("action", "save"); form.set("version", String(next.pages[op.id].version));
      form.set("content", JSON.stringify(commandContent));
      applyCompositionCommand(next, "pages", op.id, form, actor, services, draftPaths);
    }
    reservations(next, services);
    const output = next[op.kind][op.id];
    // Never silently accept a validator's truncation, trimming or dropped fields.
    for (const [field, value] of Object.entries(commandContent)) if (importHash((output.draft as unknown as Record<string, unknown>)[field]) !== importHash(value)) fail(`Lossy import field: ${field}.`);
    diff.push({ kind: op.kind, id: op.id, before: beforeHash, after: diffHash(output) });
  }
  const receipt: ImportReceipt = { digest, sourceVersion: batch.sourceVersion, baseline: batch.baseline, evidenceHash: batch.evidenceHash,...(batch.futureTargets?{futureTargets:structuredClone(batch.futureTargets)}:{}), projections: batch.operations.map(o => o.projections), sources: batch.operations.map(o => o.source), outputs: diff.map(o => ({ kind: o.kind, id: o.id, hash: importHash(next[o.kind][o.id]), beforeHash: store[o.kind][o.id] ? importHash(store[o.kind][o.id]) : null })) };
  next.handoffImports = { ...next.handoffImports, [batch.key]: receipt };
  return { replayed: false, digest, diff, next };
}
/** Isolated command simulation only until H01.5 proves backup/rollback and atomic projection. */
export function applyHandoffImportIsolated(store: CompositionStore, batch: HandoffImport, services: Services, sources: ReadonlyMap<string, Uint8Array>, actor: string, evidence: ImportEvidence) {
  const plan = planHandoffImport(store, batch, services, sources, actor, evidence);
  if (!plan.replayed) Object.assign(store, plan.next);
  return { replayed: plan.replayed, digest: plan.digest, diff: plan.diff };
}
