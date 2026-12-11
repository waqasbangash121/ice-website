/** Run source-bound group eligibility on a verified private backup. Never writes. */
import assert from "node:assert/strict";
import { constants } from "node:fs";
import { open, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { services as catalogue } from "../src/data/services";
import { canonicalOrigin } from "../src/lib/canonical-url";
import { ensureEditorialListings } from "../src/lib/blocks/editorial-listing-seed";
import { importBaseline, importHash } from "../src/lib/blocks/handoff-import";
import { rehearseHandoffReleaseGroup } from "../src/lib/blocks/handoff-release-rehearsal";
import { ensureLocationPages } from "../src/lib/blocks/location-seed";
import { ensureServicesDirectory } from "../src/lib/blocks/services-directory-seed";
import type { Service } from "../src/types/content";
import { parseVerifiedBackup } from "./h06-backup-plan.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));

async function privateBytes(path: string) {
  const file = await open(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | constants.O_NONBLOCK);
  try {
    const info = await file.stat();
    assert.ok(info.isFile() && (process.platform === "win32" || (info.mode & 0o077) === 0), "Use owner-only regular receipt and backup files.");
    return await file.readFile();
  } finally { await file.close(); }
}

async function main() {
  const [receiptPath, ...selection] = process.argv.slice(2);
  assert.ok(receiptPath && selection.length, "Usage: node --import tsx scripts/handoff-release-rehearsal.mts <private backup receipt.json> <page-013@3> [...]");
  const requested = selection.map(item => {
    const match = /^((?:page-\d{3}|blog-[A-Z][1-9]\d{0,2}))@([1-9]\d*)$/.exec(item);
    assert.ok(match && Number.isSafeInteger(Number(match[2])), "Select an exact source ID and expected page version, such as page-013@3.");
    return { itemId: match[1], expectedVersion: Number(match[2]) };
  });
  const receipt = JSON.parse((await privateBytes(receiptPath)).toString("utf8"));
  const backup = parseVerifiedBackup(await privateBytes(resolve(root, receipt.path)), receipt.fileSha256);
  const { workspace, services } = backup.snapshot;
  assert.ok(receipt.workspaceId === backup.workspaceId && receipt.projectRef && receipt.projectRef === backup.projectRef &&
    receipt.revision === workspace.revision && receipt.contentSha256 === importHash(backup) &&
    receipt.baseline === importBaseline(workspace.payload, services) && receipt.serviceCount === services.length &&
    importHash(receipt.projectionCounts) === importHash(backup.projectionCounts), "Backup evidence does not match its receipt.");
  const manifest: { canonical_origin: string; supplied: { item_id: string; canonical: string }[] } =
    JSON.parse(await readFile(resolve(root, "docs/handoff-routes/manifest.json"), "utf8"));
  const ledger: { pages: { itemId: string; heldMediaRows: number }[] } = JSON.parse(await readFile(resolve(root, "docs/h06/rollout.json"), "utf8"));
  const sources = new Map(manifest.supplied.map(item => [item.item_id, item.canonical]));
  const holds = new Map(ledger.pages.map(item => [item.itemId, item.heldMediaRows]));
  assert.equal(manifest.canonical_origin, canonicalOrigin);
  assert.equal(sources.size, 261);
  assert.equal(holds.size, 61);
  const publicServices = services.flatMap(record => {
    const service = (record.published ?? catalogue.find(item => item.id === record.draft.id)) as Service | undefined;
    if (!service) return [];
    assert.ok([service.id, service.slug, service.name, service.summary, service.category].every(value => typeof value === "string" && value.trim()), "Invalid service catalogue snapshot.");
    return [service];
  });
  const payload = ensureEditorialListings(ensureLocationPages(ensureServicesDirectory(structuredClone(workspace.payload))), publicServices);
  const result = rehearseHandoffReleaseGroup({ workspace: { ...workspace, payload }, services }, sources, requested, holds, publicServices);
  console.log(JSON.stringify({ backupFileSha256: receipt.fileSha256, ...result }, null, 2));
}

main().catch(error => {
  console.error(error instanceof Error && !(error instanceof SyntaxError) ? error.message : "Invalid release rehearsal input.");
  process.exitCode = 1;
});
