/** Rehearse the eight source batches in an owner-only disposable filesystem workspace. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, stat, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { handoffBlogServiceId, handoffBlogTemplateId } from "../src/lib/blocks/editorial";
import { handoffBlogSource, handoffBlogTemplateOperation } from "../src/lib/blocks/handoff-blog-source";
import { sourceValue, type ImportEvidence } from "../src/lib/blocks/handoff-evidence";
import { importBaseline, importHash, planHandoffImport, type HandoffImport, type ImportServices } from "../src/lib/blocks/handoff-import";
import type { CompositionStore } from "../src/lib/blocks/schema";
import { services as fixtureServices } from "../src/data/services";
import { parseVerifiedBackup } from "./h06-backup-plan.mjs";
import { loadHandoffEvidence } from "./handoff-evidence.mjs";

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const sourceVersion = "2026-12-05";
const rehearsalActor = "Disposable H07 rehearsal";
const geographyTables = ["ice_states", "ice_regions", "ice_localities", "ice_locality_postcodes", "ice_locality_regions", "ice_business_settings"];

export function rehearseHandoffBlog(initial: CompositionStore, services: ImportServices, evidence: ImportEvidence, sources: ReadonlyMap<string, Uint8Array>, actor = rehearsalActor) {
  assert.equal(initial.schemaVersion, 2, "Choose a verified disposable CMS workspace fixture.");
  const authorFields = new Map(evidence.fields.filter(field => field.id.startsWith("blog-") && field.id.endsWith(":META:main_service_page")).map(field => [field.itemId, field]));
  assert.equal(authorFields.size, 200, "The eight batches require all 200 source articles.");
  assert.ok(!initial.templates[handoffBlogTemplateId], "The rehearsal baseline already contains the handoff blog layout.");
  for (const collection of [initial.blocks, initial.pages]) {
    assert.ok(Object.keys(collection).length + 200 <= 1_000, "The original CMS record limit would be exceeded.");
  }
  const futureTargets = Object.entries(evidence.routes).map(([itemId, path]) => ({ itemId, path }));
  const evidenceHash = importHash(evidence);
  const posts = [...authorFields.keys()].map(itemId => {
    const sourcePath = sourceValue(authorFields.get(itemId)!, sources);
    assert.equal(typeof sourcePath, "string");
    const serviceId = handoffBlogServiceId(sourcePath as string, services);
    assert.notEqual(serviceId, undefined, `Resolve the current workspace service identity for ${itemId}.`);
    return handoffBlogSource(itemId, evidence, sources, field => sourceValue(field, sources), serviceId!);
  });
  let current = initial;
  const plans: { batch: HandoffImport; next: CompositionStore; digest: string; diff: ReturnType<typeof planHandoffImport>["diff"];
    diffHash: string; beforePayloadHash: string; afterPayloadHash: string; articles: number; operations: number; sourceBytes: number }[] = [];
  for (let start = 1; start <= 200; start += 25) {
    const range = `${String(start).padStart(3, "0")}-${String(start + 24).padStart(3, "0")}`;
    const group = posts.filter(post => post.original.path.startsWith(`4-blogs/Posts_${range}.zip!/`));
    assert.equal(group.length, 25, "Check the original archive membership for " + range + ".");
    const operations = [...(start === 1 ? [handoffBlogTemplateOperation(group.find(post => post.postId === "A1")!)] : []),
      ...group.flatMap(post => [post.body, post.page])];
    const batch: HandoffImport = { schema: 1, key: "h07-blog-" + range, sourceVersion, baseline: importBaseline(current, services), evidenceHash, operations, futureTargets };
    const plan = planHandoffImport(current, batch, services, sources, actor, evidence);
    assert.equal(plan.replayed, false);
    assert.equal(plan.diff.length, operations.length);
    assert.ok(plan.diff.every(row => row.before === null), "All handoff records are create-only.");
    assert.equal(planHandoffImport(plan.next, batch, services, sources, actor, evidence).replayed, true);
    plans.push({ batch, next: plan.next, digest: plan.digest, diff: plan.diff, diffHash: importHash(plan.diff),
      beforePayloadHash: importHash(current), afterPayloadHash: importHash(plan.next), articles: group.length,
      operations: operations.length, sourceBytes: group.reduce((count, post) => count + post.original.end, 0) });
    current = plan.next;
  }
  for (const kind of ["blocks", "pages", "templates"] as const) {
    for (const [id, record] of Object.entries(initial[kind])) assert.deepEqual(current[kind][id], record, "Keep existing record " + id + ".");
  }
  const articles = posts.map(post => {
    const page = current.pages[post.page.id], body = current.blocks[post.body.id];
    assert.equal(page.status, "draft");
    assert.equal(body.status, "draft");
    assert.equal(page.publishedRevision, 0);
    assert.equal(body.publishedRevision, 0);
    assert.deepEqual(page.draft.article?.handoff, post.handoff);
    assert.equal(page.draft.article?.publishedOn, "");
    assert.equal(page.draft.article?.updatedOn, "");
    assert.equal(body.draft.authorReview?.reviewedOn, "");
    assert.equal(body.draft.richBody?.markdown, (post.body.content.richBody as {markdown: string}).markdown);
    return { itemId: post.page.itemId, pageId: page.draft.id, path: page.draft.path, body: body.draft.id,
      sourceSha256: post.original.sha256, markdownSha256: sha256(body.draft.richBody!.markdown) };
  });
  return { workspace: current, plans, articles };
}

async function main() {
  const args = process.argv.slice(2);
  const fromBackup = args[0] === "--backup";
  assert.ok((fromBackup && args.length === 4 && args[3].trim()) || (!fromBackup && args.length === 1),
    "Use scripts/h07-rehearse.mts <disposable H06 workspace.json> or --backup <backup.json> <receipt.json> <operator>.");
  assert.notEqual(process.env.ICE_STORAGE, "supabase", "Use filesystem-only disposable rehearsal storage.");
  assert.equal(process.env.SUPABASE_DB_URL, undefined, "Remove the database connection from this disposable rehearsal.");
  let initial: CompositionStore;
  let services: ImportServices;
  let provenance: { revision: number; projectRef?: string; fileSha256: string; contentSha256: string; scopeHash: string } | undefined;
  if (fromBackup) {
    const [, backupPath, receiptPath] = args;
    for (const path of [backupPath, receiptPath]) {
      const info = await stat(path);
      assert.ok(info.isFile() && (process.platform === "win32" || (info.mode & 0o077) === 0), "Keep the scoped backup and receipt owner-only.");
    }
    const receipt = JSON.parse(await readFile(receiptPath, "utf8"));
    const backup = parseVerifiedBackup(await readFile(backupPath), receipt.fileSha256);
    const { workspace } = backup.snapshot;
    assert.equal(receipt.contentSha256, importHash(backup), "Scoped backup content digest mismatch.");
    assert.equal(receipt.workspaceId, backup.workspaceId, "Scoped backup workspace differs from its receipt.");
    assert.equal(receipt.revision, workspace.revision, "Scoped backup revision differs from its receipt.");
    assert.equal(receipt.serviceCount, backup.snapshot.services.length, "Scoped backup service count differs from its receipt.");
    assert.equal(receipt.baseline, importBaseline(workspace.payload, backup.snapshot.services), "Scoped backup dependency baseline differs from its receipt.");
    assert.deepEqual(receipt.projectionCounts, backup.projectionCounts, "Scoped backup projection counts differ from its receipt.");
    const { blocks, pages, templates } = workspace.payload;
    assert.deepEqual(backup.projectionCounts, {
      blocks: Object.keys(blocks).length, pages: Object.keys(pages).length, templates: Object.keys(templates).length,
      placements: Object.values(pages).reduce((count, record) => count + record.draft.placements.length + (record.publishedRevision ? record.published.placements.length : 0), 0),
      templateSlots: Object.values(templates).reduce((count, record) => count + record.draft.placements.length + record.published.placements.length, 0),
      history: [blocks, pages, templates].flatMap(collection => Object.values(collection)).reduce((count, record) => count + record.history.length, 0),
    }, "Scoped backup projections differ from the workspace.");
    assert.ok(geographyTables.every(table => Array.isArray(backup.geography[table])), "Scoped backup is missing geography.");
    if (receipt.geographyCounts) {
      assert.deepEqual(receipt.geographyCounts, Object.fromEntries(geographyTables.map(table => [table, backup.geography[table].length])), "Scoped backup geography differs from its receipt.");
    }
    if (backup.projectRef) assert.equal(receipt.projectRef, backup.projectRef, "Scoped backup project differs from its receipt.");
    initial = workspace.payload;
    services = backup.snapshot.services;
    provenance = { revision: workspace.revision, projectRef: backup.projectRef, fileSha256: receipt.fileSha256, contentSha256: receipt.contentSha256,
      scopeHash: importHash({ geography: backup.geography, projections: backup.projectionCounts }) };
  } else {
    initial = JSON.parse(await readFile(args[0], "utf8")) as CompositionStore;
    services = fixtureServices.map(service => ({ draft: service, published: service }));
  }
  const { evidence, sources } = await loadHandoffEvidence();
  const actor = fromBackup ? args[3] : rehearsalActor;
  const { workspace, plans, articles } = rehearseHandoffBlog(initial, services, evidence, sources, actor);
  await mkdir(".data/h07", { mode: 0o700, recursive: true });
  const runDir = await mkdtemp(".data/h07/run-");
  await mkdir(runDir + "/admin/composition", { mode: 0o700, recursive: true });
  await writeFile(runDir + "/admin/composition/workspace.json", JSON.stringify(workspace) + "\n", { mode: 0o600, flag: "wx" });
  for (const [index, { batch, next, diff, digest, diffHash, beforePayloadHash, afterPayloadHash }] of plans.entries()) {
    await writeFile(`${runDir}/${batch.key}.json`, JSON.stringify(batch) + "\n", { mode: 0o600, flag: "wx" });
    if (provenance) {
      await writeFile(`${runDir}/${batch.key}.next.json`, JSON.stringify(next) + "\n", { mode: 0o600, flag: "wx" });
      const review = { mode: "offline-dry-run", workspace: "main", actor, beforeRevision: provenance.revision + index,
        baseRevision: provenance.revision, projectedFromPriorBatches: index > 0, backupFileSha256: provenance.fileSha256,
        backupContentSha256: provenance.contentSha256, capturedScopeHash: provenance.scopeHash, projectRef: provenance.projectRef,
        baseline: batch.baseline, digest, diff, diffHash, beforePayloadHash, afterPayloadHash,
        applyAuthorized: false };
      await writeFile(`${runDir}/${batch.key}.plan.json`, JSON.stringify(review, null, 2) + "\n", { mode: 0o600, flag: "wx" });
    }
  }
  const receipt = { schema: 1, originalSha256: evidence.originalSha256, sourceVersion, provenance,
    scope: fromBackup ? "offline dry run from verified scoped backup" : "disposable filesystem rehearsal",
    before: { pages: Object.keys(initial.pages).length, blocks: Object.keys(initial.blocks).length, templates: Object.keys(initial.templates).length },
    after: { pages: Object.keys(workspace.pages).length, blocks: Object.keys(workspace.blocks).length, templates: Object.keys(workspace.templates).length },
    batches: plans.map(({ batch, digest, diffHash, beforePayloadHash, afterPayloadHash, articles, operations, sourceBytes }) =>
      ({ key: batch.key, baseline: batch.baseline, digest, diffHash, beforePayloadHash, afterPayloadHash, articles, operations, sourceBytes })),
    articles, publishedChanges: 0, activeApply: false };
  await writeFile(runDir + "/receipt.json", JSON.stringify(receipt, null, 2) + "\n", { mode: 0o600, flag: "wx" });
  console.log(JSON.stringify({ runDir, articles: articles.length, batches: plans.length, before: receipt.before, after: receipt.after, publishedChanges: 0 }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
