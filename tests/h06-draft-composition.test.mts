import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { h06CompositionItems, validateH06MainBatch } from "../src/lib/blocks/h06-draft-scope";
import { h06OriginalPage } from "../src/lib/blocks/h06-page-source";
import type { ImportEvidence } from "../src/lib/blocks/handoff-evidence";
import { importBaseline, importHash, planHandoffImport, type HandoffImport } from "../src/lib/blocks/handoff-import";
import { planH06MainDrafts, planHandoffRollback, type MainDraftProof, type ScopedImportBackup } from "../src/lib/blocks/handoff-storage";
import type { CompositionStore, PageComposition, Revision } from "../src/lib/blocks/schema";

const actor = "Disposable H06 draft tester";
const itemId = "page-056";
const pageId = "h06-page-056";
const route = "/draft-support/";
const projectRef = "abcdefghijklmnopqrst";
const sourceFile = "1-pages/056_draft_support.md";
const emptyRequiredTypes = ["B36", "B02", "B10", "B16"];
const bytes = Buffer.from([
  "# Draft support test",
  "- **Page number:** 056 of 61",
  '- **URL path:** `/draft-support/`',
  "- **Template:** A18 Support",
  "- **Primary keyword:** draft support",
  "## Copy, in template order",
  "### B01 Intent-led introduction (required)",
  "| SEO title | Source SEO title |",
  "| Meta description | Source description |",
  "| H1 | Source H1 |",
  "| Lead paragraph | Source block details |",
  ...emptyRequiredTypes.map(type => "### " + type + " Held source section (required)"),
  "## Technical SEO",
  "- **BreadcrumbList** matching the visible breadcrumb trail: Home > Source support.",
].join("\n"));
const source = { path: sourceFile, sha256: createHash("sha256").update(bytes).digest("hex"), start: 0, end: bytes.length };
const sources = new Map([[sourceFile, bytes]]);
const evidence: ImportEvidence = {
  schema: 1, originalSha256: source.sha256, bindings: {}, routes: { [itemId]: route },
  holds: emptyRequiredTypes.map(block => ({ id: itemId + ":" + block, itemId, block,
    fieldId: itemId + ":" + block + ":Held", instruction: "LEAVE BLANK" })),
  fields: [
    ["META", "SEO title", "Source SEO title"],
    ["META", "Meta description", "Source description"],
    ["B01", "H1", "Source H1"],
    ["B01", "Lead paragraph", "Source block details"],
  ].map(([block, label, text]) => {
    const start = bytes.indexOf(text);
    return { id: itemId + ":" + block + ":" + label, itemId, block, format: "utf8",
      source: { ...source, start, end: start + Buffer.byteLength(text) } };
  }),
};

function fixture() {
  const { layout, metadata, projections } = h06OriginalPage(itemId, evidence, sources);
  const before: PageComposition = {
    id: pageId, template: "A18", path: "/draft-support", serviceId: "", title: "Existing SEO title",
    description: "Existing description", intent: "Existing intent", placements: [],
  };
  const publicPage: Revision<PageComposition> = {
    draft: before, published: { ...before, title: "Public support" },
    version: 3, publishedRevision: 2, status: "published", history: [], owner: actor, source: "Existing local fixture",
  };
  const draftStore: CompositionStore = { schemaVersion: 2, blocks: {}, templates: {}, pages: { [pageId]: publicPage } };
  const blockId = "source-page-056-b01";
  const batch: HandoffImport = {
    schema: 1, sourceVersion: "2026-12-05", key: "h06-page-056-drafts",
    baseline: importBaseline(draftStore, []), evidenceHash: importHash(evidence),
    operations: [
      { kind: "templates", version: null, itemId, id: layout.id, content: { ...layout }, source, projections: [] },
      { kind: "blocks", version: null, itemId, id: blockId,
        content: { id: blockId, type: "B01", title: "Source H1", eyebrow: "", body: "Source block details", items: [], links: [] },
        source, projections: [
          { pointer: "/title", fieldId: itemId + ":B01:H1" },
          { pointer: "/body", fieldId: itemId + ":B01:Lead paragraph" },
        ] },
      { kind: "pages", version: publicPage.version, itemId, id: pageId, source, projections,
        content: { ...before, ...metadata, template: layout.id, breadcrumbLabel: "Source support", breadcrumbParents: [],
          placements: layout.placements.map(slot => ({ slot: slot.id, type: slot.block, ref: slot.block === "B01" ? blockId : "", enabled: true })) } },
    ],
  };
  return { batch, draftStore, blockId, layout };
}

test("ordered H06 keys bind only the selected source page inventory", () => {
  assert.deepEqual(h06CompositionItems("h06-wave-058-061-drafts"), ["page-058", "page-059", "page-060", "page-061"]);
  assert.deepEqual(h06CompositionItems("h06-page-056-drafts-r11"), [itemId]);
  assert.equal(h06CompositionItems("h06-wave-001-061-drafts"), undefined);
  const { batch } = fixture();
  assert.throws(() => validateH06MainBatch({ ...batch, key: "h06-wave-049-057-drafts" }), /one draft page per selected/);
  assert.throws(() => validateH06MainBatch({ ...batch, key: "h06-page-057-drafts" }), /documented draft wave/);
});

test("guarded H06 layout transition preserves an existing published snapshot, replays and rolls back", () => {
  const { batch, draftStore, blockId, layout } = fixture();
  const backup: ScopedImportBackup = {
    schema: 1, at: "2026-12-11T00:00:00Z", workspaceId: "main", projectRef,
    snapshot: { workspace: { revision: 9, payload: draftStore }, services: [] }, projectionCounts: {},
    geography: Object.fromEntries(["ice_states", "ice_regions", "ice_localities", "ice_locality_postcodes",
      "ice_locality_regions", "ice_business_settings"].map(table => [table, []])),
  };
  const dry = planHandoffImport(draftStore, batch, [], sources, actor, evidence);
  const fileSha256 = "a".repeat(64);
  const proof: MainDraftProof = { backup, projectRef, fileSha256, contentSha256: importHash(backup),
    reviewed: { mode: "offline-dry-run", workspace: "main", revision: 9, backupFileSha256: fileSha256,
      baseline: batch.baseline, digest: dry.digest, diffHash: importHash(dry.diff), diff: dry.diff } };
  const plan = planH06MainDrafts(backup.snapshot, batch, proof, evidence, sources, actor);
  assert.equal(plan.next.blocks[blockId].publishedRevision, 0);
  assert.equal(plan.next.pages[pageId].publishedRevision, 2);
  assert.deepEqual(plan.next.pages[pageId].published, draftStore.pages[pageId].published);
  assert.equal(plan.next.pages[pageId].draft.template, layout.id);
  assert.equal(plan.next.pages[pageId].version, 5);
  assert.ok(planHandoffImport(plan.next, batch, [], sources, actor, evidence).replayed);
  const restored = planHandoffRollback(plan.next, draftStore, batch.key);
  assert.deepEqual(restored.pages, draftStore.pages);
  assert.deepEqual(restored.blocks, draftStore.blocks);
  assert.deepEqual(restored.templates, draftStore.templates);
});

test("draft composition refuses replacement copy, invented breadcrumbs and unproven slot links", () => {
  const { batch, draftStore } = fixture();
  for (const [patch, error] of [
    [{ title: "A new sales heading" }, /metadata differs/],
    [{ breadcrumbLabel: "Invented crumb" }, /original complete trail/],
    [{ placements: (batch.operations.at(-1)!.content.placements as PageComposition["placements"])
      .map((slot, index) => index === 0 ? { ...slot, ref: "unrelated-block" } : slot) }, /verified block/],
  ] as const) {
    const changed = structuredClone(batch);
    const op = changed.operations.at(-1)!;
    Object.assign(op.content, patch);
    assert.throws(() => planHandoffImport(draftStore, changed, [], sources, actor, evidence), error);
    assert.equal(draftStore.pages[pageId].draft.title, "Existing SEO title");
  }
});
