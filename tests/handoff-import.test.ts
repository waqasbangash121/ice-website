import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import type { ImportEvidence } from "../src/lib/blocks/handoff-evidence";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { applyHandoffImportIsolated, importBaseline, importHash, planHandoffImport, type HandoffImport } from "../src/lib/blocks/handoff-import";
const services = [{ draft: { id: "end-of-lease-cleaning" } }];
function fixture() {
  const store = seedCompositions(); const id = Object.keys(store.blocks)[0];
  const bytes = Buffer.from(JSON.stringify({body: "Exact source body"}));
  const batch: HandoffImport = { schema: 1, key: "handoff-test-001", sourceVersion: "v5", evidenceHash: "", baseline: importBaseline(store, services), operations: [{ kind: "blocks", itemId: "page-test", projections: [{pointer:"/body",fieldId:"body"}], id, version: store.blocks[id].version, content: { ...store.blocks[id].draft, body: "Exact source body" }, source: { path: "test.md", sha256: createHash("sha256").update(bytes).digest("hex"), start: 0, end: bytes.length } }] };
  const evidence: ImportEvidence = {schema:1, originalSha256:"synthetic", fields:[{id:"body",itemId:"page-test",block:String(store.blocks[id].draft.type),source:batch.operations[0].source,format:"json",pointer:"/body"}],holds:[],bindings:{},routes:{"page-test":"/test"}};
  batch.evidenceHash=importHash(evidence);
  return { store, batch, evidence, sources: new Map([["test.md", bytes]]), id };
}
test("dry-run is isolated, command import preserves public snapshots and exact replay is inert", () => {
  const { store, batch, sources, id, evidence } = fixture(); const before = structuredClone(store);
  const plan = planHandoffImport(store, batch, services, sources, "QA", evidence);
  assert.deepEqual(store, before); assert.equal(plan.diff.length, 1);
  applyHandoffImportIsolated(store, batch, services, sources, "QA", evidence);
  assert.deepEqual(store.blocks[id].published, before.blocks[id].published);
  assert.equal(store.blocks[id].publishedRevision, before.blocks[id].publishedRevision);
  const after = structuredClone(store);
  assert.equal(applyHandoffImportIsolated(store, batch, services, sources, "QA", evidence).replayed, true);
  assert.deepEqual(store, after);
  store.blocks[id].version++;
  assert.throws(() => planHandoffImport(store, batch, services, sources, "QA", evidence), /later edits/);
});
test("source mismatch, dependency drift and lossy input fail without mutation", () => {
  for (const mode of ["source", "drift", "lossy"] as const) {
    const { store, batch, sources, id, evidence } = fixture();
    if (mode === "source") sources.set("test.md", Buffer.from("changed"));
    if (mode === "drift") store.blocks[id].version++;
    if (mode === "lossy") batch.operations[0].content.body = "  whitespace  ";
    const before = structuredClone(store);
    assert.throws(() => applyHandoffImportIsolated(store, batch, services, sources, "QA", evidence));
    assert.deepEqual(store, before);
  }
});

test("a changed import key payload and a late invalid operation are atomic conflicts", () => {
  const { store, batch, sources, evidence } = fixture();
  const before = structuredClone(store);
  const invalid = structuredClone(batch);
  invalid.operations.push({ ...invalid.operations[0], id: "missing-record", version: 12 });
  assert.throws(() => applyHandoffImportIsolated(store, invalid, services, sources, "QA", evidence));
  assert.deepEqual(store, before);
  applyHandoffImportIsolated(store, batch, services, sources, "QA", evidence);
  const changed = structuredClone(batch); changed.sourceVersion = "v6";
  assert.throws(() => planHandoffImport(store, changed, services, sources, "QA", evidence), /different content/);
});

test("canonical-equivalent private page reservations fail closed", () => {
  const { store, batch, sources, evidence } = fixture();
  const original = Object.values(store.pages).find(p => p.draft.path.includes("suburbs/sydney"));
  assert.ok(original);
  const duplicate = structuredClone(original);
  duplicate.draft.id = "alias-collision"; duplicate.published.id = "alias-collision";
  duplicate.draft.path = duplicate.draft.path.replace("suburbs/sydney", "regions/sydney") + "/";
  duplicate.published.path = duplicate.draft.path;
  store.pages["alias-collision"] = duplicate;
  batch.baseline = importBaseline(store, services);
  assert.throws(() => planHandoffImport(store, batch, services, sources, "QA", evidence), /ownership conflict/);
});

test("dry-run content diffs are deterministic", async () => {
  const { store, batch, sources, evidence } = fixture();
  const first = planHandoffImport(store, batch, services, sources, "QA", evidence);
  await new Promise(resolve => setTimeout(resolve, 5));
  assert.deepEqual(planHandoffImport(store, batch, services, sources, "QA", evidence).diff, first.diff);
  assert.notEqual(first.diff[0].before, first.diff[0].after);
});
