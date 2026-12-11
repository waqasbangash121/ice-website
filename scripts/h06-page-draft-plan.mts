/** Build a guarded H06 page or wave receipt offline from its scoped backup and generated input packets. */
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { loadHandoffEvidence } from "./handoff-evidence.mjs";
import { parseVerifiedBackup } from "./h06-backup-plan.mjs";
import { canonicalPath } from "../src/lib/canonical-url";
import { h06CompositionItems } from "../src/lib/blocks/h06-draft-scope";
import { h06OriginalPage, hasH06SourceBlock } from "../src/lib/blocks/h06-page-source";
import type { ImportEvidence } from "../src/lib/blocks/handoff-evidence";
import { importBaseline, importHash, planHandoffImport, type HandoffImport, type ImportOperation } from "../src/lib/blocks/handoff-import";
import type { ScopedImportBackup } from "../src/lib/blocks/handoff-storage";
import type { PageComposition } from "../src/lib/blocks/schema";

interface H06Input { itemId: string; page: PageComposition; operations: ImportOperation[] }
interface Candidate { privateLayoutCandidate: { page: PageComposition }; operations: ImportOperation[] }
interface PageBatch { operations: ImportOperation[] }
const readJson = async <T,>(path: string): Promise<T> => JSON.parse(await readFile(path, "utf8"));

async function loadInputs(items: string[], directory: string): Promise<H06Input[]> {
  const number = Number(items[0].slice(5));
  if (number <= 17) return Promise.all(items.map(async itemId => {
    const input = await readJson<Candidate & { itemId: string }>(join(directory, "first-wave/pages", itemId + ".json"));
    assert.equal(input.itemId, itemId);
    return { itemId, page: input.privateLayoutCandidate.page, operations: input.operations };
  }));
  if (number <= 36) {
    const { inputs } = await readJson<{ inputs: (Candidate & { item: string })[] }>(join(directory, "cities.json"));
    return items.map(itemId => {
      const input = inputs.find(value => value.item === itemId);
      assert.ok(input, "Missing source packet for " + itemId);
      return { itemId, page: input.privateLayoutCandidate.page, operations: input.operations };
    });
  }
  const relative = number <= 48 ? "editorial-inputs.json" : "final-rollout-inputs.json";
  const input = await readJson<PageBatch & {
    items?: { itemId: string; page: PageComposition }[];
    manifests?: { itemId: string; page: PageComposition }[];
  }>(join(directory, relative));
  return items.map(itemId => {
    const record = (input.items ?? input.manifests)?.find(value => value.itemId === itemId);
    assert.ok(record, "Missing source packet for " + itemId);
    return { ...record, operations: input.operations.filter(op => op.itemId === itemId) };
  });
}

export async function planH06PageDraftBatch(backup: ScopedImportBackup, key: string, evidence: ImportEvidence,
  sources: ReadonlyMap<string, Uint8Array>, actor: string, inputDirectory = ".data/h06") {
  const items = h06CompositionItems(key);
  assert.ok(items, "Choose one source page or a documented H06 wave.");
  const inputs = await loadInputs(items, inputDirectory);
  const { workspace, services } = backup.snapshot;
  const layouts = new Map<string, ImportOperation>();
  const blocks: ImportOperation[] = [];
  const pages: ImportOperation[] = [];
  for (const { itemId, page, operations } of inputs) {
    const original = h06OriginalPage(itemId, evidence, sources);
    assert.equal(canonicalPath(page.path), canonicalPath(original.route));
    assert.equal(page.template, original.layout.id);
    assert.ok(operations.every(op => op.kind === "blocks" && op.itemId === itemId && op.version === null));
    const existingLayout = workspace.payload.templates[original.layout.id];
    if (existingLayout) {
      assert.equal(importHash(existingLayout.draft), importHash(original.layout), "Existing source layout differs from the original slot contract.");
    } else if (!layouts.has(original.layout.id)) {
      layouts.set(original.layout.id, { kind: "templates", id: original.layout.id, itemId, version: null,
        content: { ...original.layout }, source: original.source, projections: [] });
    }
    for (const op of operations) {
      const existing = workspace.payload.blocks[op.id];
      if (!existing) {
        blocks.push(op);
      } else {
        assert.ok(hasH06SourceBlock(workspace.payload, original.source, op.id) && importHash(existing.draft) === importHash(op.content),
          "Existing block differs from the verified source import: " + op.id);
      }
    }
    const existing = Object.hasOwn(workspace.payload.pages, page.id) ? workspace.payload.pages[page.id] : undefined;
    if (existing) {
      assert.equal(canonicalPath(existing.draft.path), canonicalPath(page.path), "Existing page route differs from source");
      for (const key of ["serviceId", "listingServiceId", "localityId"] as const) {
        assert.equal(existing.draft[key], page[key], "Existing page context differs for " + key);
      }
    }
    const path = existing?.draft.path ?? page.path;
    const pendingService = !existing && services.find(service => [service.draft, service.published].some(record =>
      record && canonicalPath("/services/" + (record.slug || record.id)) === canonicalPath(path)));
    pages.push({
      kind: "pages", id: page.id, itemId, version: existing?.version ?? null,
      content: { ...page, ...original.metadata, path }, source: original.source, projections: original.projections,
      ...(pendingService ? { compositionServiceId: pendingService.draft.id } : {}),
    });
  }
  const batch: HandoffImport = {
    schema: 1, key, sourceVersion: "2026-12-05", baseline: importBaseline(workspace.payload, services),
    evidenceHash: importHash(evidence), futureTargets: Object.entries(evidence.routes).map(([itemId, path]) => ({ itemId, path })),
    operations: [...layouts.values(), ...blocks, ...pages],
  };
  const plan = planHandoffImport(workspace.payload, batch, services, sources, actor, evidence);
  assert.ok(!plan.replayed, "An existing batch receipt must use its original reviewed plan.");
  return { batch, ...plan, diffHash: importHash(plan.diff) };
}

async function main() {
  const [backupPath, fileSha256, key, actor, inputDirectory] = process.argv.slice(2);
  if (!backupPath || !fileSha256 || !key || !actor?.trim() || process.argv.length > 7) {
    throw new Error("Usage: node --import tsx scripts/h06-page-draft-plan.mts <backup-path> <fileSha256> <h06-page-NNN-drafts|h06-wave-NNN-NNN-drafts> <actor> [input-dir]");
  }
  const backup = parseVerifiedBackup(await readFile(backupPath), fileSha256);
  const { evidence, sources } = await loadHandoffEvidence();
  const { batch, digest, diff, diffHash } = await planH06PageDraftBatch(backup, key, evidence, sources, actor, inputDirectory);
  const root = ".data/h06/plans";
  await mkdir(root, { recursive: true, mode: 0o700 });
  const runDir = await mkdtemp(join(root, key + "-"));
  const path = join(runDir, "batch.json");
  const receipt = { path, workspace: "main", revision: backup.snapshot.workspace.revision,
    backupFileSha256: fileSha256, baseline: batch.baseline, digest, diffHash, diff, mode: "offline-dry-run" };
  await writeFile(path, JSON.stringify(batch, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  await writeFile(join(runDir, "plan.json"), JSON.stringify(receipt, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  console.log(JSON.stringify({ path, revision: receipt.revision, digest, diffHash, operations: diff.length }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    console.error(error instanceof Error && !(error instanceof SyntaxError) ? error.message : "Invalid private JSON input for H06 planning.");
    process.exitCode = 1;
  });
}
