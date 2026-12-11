/** Plan one first-wave block batch using a verified backup. No database connection. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { loadHandoffEvidence } from "./handoff-evidence.mjs";
import { importBaseline, importHash, planHandoffImport, type HandoffImport, type ImportOperation } from "../src/lib/blocks/handoff-import";
import type { ScopedImportBackup } from "../src/lib/blocks/handoff-storage";
import type { ImportEvidence } from "../src/lib/blocks/handoff-evidence";

interface PageInputs {
  schema: 1;
  itemId: string;
  sourceVersion: string;
  originalSha256: string;
  evidenceHash: string;
  operations: ImportOperation[];
}

export function parseVerifiedBackup(bytes: Buffer, expectedFileSha256: string): ScopedImportBackup {
  assert.ok(/^[a-f0-9]{64}$/i.test(expectedFileSha256), "Expected the backup receipt's fileSha256.");
  const actual = createHash("sha256").update(bytes).digest("hex");
  assert.ok(actual === expectedFileSha256.toLowerCase(), "Backup file digest mismatch.");
  const backup: ScopedImportBackup = JSON.parse(bytes.toString("utf8"));
  assert.ok(backup.schema === 1 && backup.workspaceId === "main", "Expected the verified workspace main backup.");
  assert.ok(Number.isSafeInteger(backup.snapshot?.workspace?.revision) && backup.snapshot.workspace.revision > 0, "Missing workspace revision.");
  assert.ok(Array.isArray(backup.snapshot.services), "Missing backup service snapshots.");
  return backup;
}

export function planFirstWaveBlocks(backup: ScopedImportBackup, itemId: string, inputs: PageInputs,
  evidence: ImportEvidence, sources: ReadonlyMap<string, Uint8Array>, actor: string) {
  assert.ok(/^page-0(?:0[1-9]|1[0-7])$/.test(itemId) && inputs.itemId === itemId, "Choose one source page from 001 through 017.");
  assert.ok(inputs.schema === 1 && inputs.sourceVersion === "2026-12-05" &&
    inputs.originalSha256 === evidence.originalSha256 && inputs.evidenceHash === importHash(evidence),
  "First-wave source evidence changed. Regenerate the page inputs.");
  assert.ok(Array.isArray(inputs.operations) && inputs.operations.length, "No source-bound operations in this page input.");
  const { workspace, services } = backup.snapshot;
  for (const op of inputs.operations) {
    assert.ok(op.kind === "blocks" && op.itemId === itemId && op.version === null,
      "Expected only unchanged, create-only block operations for the selected page.");
    assert.ok(!Object.hasOwn(workspace.payload.blocks, op.id), "An intended block ID already exists in the captured workspace: " + op.id);
  }
  const batch: HandoffImport = {
    schema: 1, key: "h06-first-wave-" + itemId + "-blocks", sourceVersion: inputs.sourceVersion,
    evidenceHash: inputs.evidenceHash, baseline: importBaseline(workspace.payload, services),
    futureTargets: Object.entries(evidence.routes).map(([itemId, path]) => ({ itemId, path })),
    operations: inputs.operations,
  };
  const plan = planHandoffImport(workspace.payload, batch, services, sources, actor, evidence);
  return { batch, digest: plan.digest, diffHash: importHash(plan.diff), diff: plan.diff };
}

async function main() {
  const [backupPath, fileSha256, itemId, actor] = process.argv.slice(2);
  if (process.argv.length !== 6 || !/^page-0(?:0[1-9]|1[0-7])$/.test(itemId) || !actor.trim()) {
    throw new Error("Usage: node --import tsx scripts/h06-backup-plan.mts <backup-path> <fileSha256> <page-001..page-017> <actor>");
  }
  const backup = parseVerifiedBackup(await readFile(backupPath), fileSha256);
  const { evidence, sources } = await loadHandoffEvidence();
  const inputs = JSON.parse(await readFile(`.data/h06/first-wave/pages/${itemId}.json`, "utf8"));
  const { batch, digest, diffHash, diff } = planFirstWaveBlocks(backup, itemId, inputs, evidence, sources, actor);
  const root = ".data/h06/plans";
  await mkdir(root, { recursive: true, mode: 0o700 });
  const runDir = await mkdtemp(`${root}/${itemId}-`);
  const path = runDir + "/batch.json";
  await writeFile(path, JSON.stringify(batch, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  const receipt = { path, workspace: "main", revision: backup.snapshot.workspace.revision,
    backupFileSha256: fileSha256, baseline: batch.baseline, digest, diffHash, diff, mode: "offline-dry-run" };
  await writeFile(runDir + "/plan.json", JSON.stringify(receipt, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  console.log(JSON.stringify({ path, revision: receipt.revision, digest, diffHash, operations: diff.length }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    console.error(error instanceof Error && !(error instanceof SyntaxError) ? error.message :
      "Invalid private JSON input for H06 planning.");
    process.exitCode = 1;
  });
}
