import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { parseVerifiedBackup, planFirstWaveBlocks } from "../scripts/h06-backup-plan.mjs";
import { importHash, planHandoffImport } from "../src/lib/blocks/handoff-import";
import type { ScopedImportBackup } from "../src/lib/blocks/handoff-storage";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { syntheticBatch } from "./handoff-fixtures";

function fixture() {
  const store = seedCompositions();
  const services = [{ draft: { id: "end-of-lease-cleaning" }, documentRevision: 5 }];
  const backup: ScopedImportBackup = {
    schema: 1, workspaceId: "main", at: "test", snapshot: { workspace: { revision: 37, payload: store }, services },
    projectionCounts: {}, geography: {},
  };
  const itemId = "page-001";
  const draft = { id: "private-h06-fixture", type: "B01", title: "Test introduction", eyebrow: "", body: "Test body", items: [], links: [] };
  const { batch, evidence, sources } = syntheticBatch(store, services, [
    { kind: "blocks", id: draft.id, itemId, version: null, content: draft },
  ]);
  const inputs = { schema: 1 as const, itemId, sourceVersion: "2026-12-05", originalSha256: evidence.originalSha256,
    evidenceHash: importHash(evidence), operations: batch.operations };
  return { itemId, backup, inputs, evidence, sources };
}

test("H06 file digest and main workspace identity must match", () => {
  const { backup } = fixture();
  const bytes = Buffer.from(JSON.stringify(backup));
  const digest = (b: Buffer) => createHash("sha256").update(b).digest("hex");
  assert.equal(parseVerifiedBackup(bytes, digest(bytes)).snapshot.workspace.revision, 37);
  assert.throws(() => parseVerifiedBackup(bytes, "0".repeat(64)), /digest mismatch/);
  const other = Buffer.from(JSON.stringify({ ...backup, workspaceId: "isolated" }));
  assert.throws(() => parseVerifiedBackup(other, digest(other)), /workspace main/);
});

test("H06 planner produces the same envelope diff as the normal dry-run and preserves inputs", () => {
  const { itemId, backup, inputs, evidence, sources } = fixture();
  const before = structuredClone(backup);
  const plan = planFirstWaveBlocks(backup, itemId, inputs, evidence, sources, "QA");
  const { workspace, services } = backup.snapshot;
  const normal = planHandoffImport(workspace.payload, plan.batch, services, sources, "QA", evidence);
  assert.equal(plan.digest, normal.digest);
  assert.equal(plan.diffHash, importHash(normal.diff));
  assert.equal(plan.diff.length, 1);
  assert.deepEqual(backup, before);
});

test("H06 planner rejects existing IDs, explicit versions, item swaps and changed evidence", () => {
  for (const which of ["existing", "version", "item", "evidence"] as const) {
    const { itemId, backup, inputs, evidence, sources } = fixture();
    const op = inputs.operations[0];
    if (which === "existing") backup.snapshot.workspace.payload.blocks[op.id] = Object.values(backup.snapshot.workspace.payload.blocks)[0];
    if (which === "version") op.version = 3;
    if (which === "item") op.itemId = "page-002";
    if (which === "evidence") inputs.evidenceHash = "0".repeat(64);
    assert.throws(() => planFirstWaveBlocks(backup, itemId, inputs, evidence, sources, "QA"),
      /already exists|create-only|evidence changed/);
  }
});
