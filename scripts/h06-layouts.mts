/** Prepare and replay draft layouts from each original page. This command does not connect to a CMS. */
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { loadHandoffEvidence } from "./handoff-evidence.mjs";
import { sourceLayout } from "../src/lib/blocks/handoff-layout";
import { importBaseline, importHash, planHandoffImport, type HandoffImport, type ImportOperation } from "../src/lib/blocks/handoff-import";
import { supportedBlocks, supportsBlock, templatePublicationIssues, type CompositionStore } from "../src/lib/blocks/schema";

const { evidence, sources } = await loadHandoffEvidence();
const index: {item_id: string; source: string; sha256: string; source_blocks: string[]}[] =
  JSON.parse(await readFile("docs/handoff-audit/pages.json", "utf8"));
const operations = new Map<string, ImportOperation>();
const assignments = index.map(({item_id: itemId, source, sha256, source_blocks: order}) => {
  const bytes = sources.get(source);
  assert.ok(bytes, source);
  const layout = sourceLayout(bytes, itemId, evidence.routes[itemId]);
  assert.deepEqual(layout.placements.map(p => p.block), order.filter(type => type !== "META"), itemId);
  const receipt = { path: source, sha256: sha256.toLowerCase(), start: 0, end: bytes.length };
  if (!operations.has(layout.id)) {
    operations.set(layout.id, {kind:"templates", id:layout.id, version:null, itemId, content:{...layout}, source:receipt, projections:[]});
  } else {
    assert.deepEqual(operations.get(layout.id)!.content, layout);
  }
  return {itemId, layout:layout.id, source:receipt, publicationIssues:templatePublicationIssues(layout)};
});
assert.equal(new Set(assignments.map(a => a.itemId)).size, 61);
const initial: CompositionStore = {schemaVersion:2, blocks:{}, templates:{}, pages:{}};
const batch: HandoffImport = {schema:1, key:"h06-source-layouts", sourceVersion:"2026-12-05",
  baseline:importBaseline(initial, []), evidenceHash:importHash(evidence), operations:[...operations.values()]};
const planned = planHandoffImport(initial, batch, [], sources, "H06 private layout verification", evidence);
assert.equal(planned.diff.length, operations.size);
assert.equal(planHandoffImport(planned.next, batch, [], sources, "H06 private layout verification", evidence).diff.length, 0);
for (const op of batch.operations) {
  assert.deepEqual(planned.next.templates[op.id].draft, op.content);
  assert.equal(planned.next.templates[op.id].publishedRevision, 0);
}
const dir = ".data/h06/layouts";
await mkdir(dir, {recursive:true, mode:0o700});
const publicationSupportedBlockTypes = supportedBlocks.filter(supportsBlock);
await writeFile(dir + "/candidates.json", JSON.stringify({
  schema:1, assignments, operations:batch.operations, publicationSupportedBlockTypes,
},null,2) + "\n", {mode:0o600});
console.log(JSON.stringify({pageAssignments:assignments.length, uniqueLayouts:operations.size,
  pagesWithPublicationIssues:assignments.filter(a=>a.publicationIssues.length).length, offlineReplay:true, activeApply:false}));
