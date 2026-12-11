import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { StructuredBlock } from "../src/components/content/structured-block";
import { validateBlock, type BlockContent } from "../src/lib/blocks/schema";
import { applyCompositionCommand } from "../src/lib/blocks/commands";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { blockCatalogue, ensureArchitectureBlocks } from "../src/lib/blocks/catalogue";
import { blockContracts } from "../src/lib/blocks/schema";
const fixture = (type: BlockContent["type"]): BlockContent => ({ id: `test-${type.toLowerCase()}`, type, title: "Test section", eyebrow: "", body: "Synthetic verification content", items: [], links: [] });
test("all 44 types gain private editable records without changing existing data; initialization is replay-safe", () => {
  const store = seedCompositions(); const before = structuredClone(store);
  const added = ensureArchitectureBlocks(store, "QA", "2026-12-04T00:00:00Z");
  assert.equal(blockCatalogue(store).length, 44);
  assert.ok(blockCatalogue(store).every(entry => entry.records.length));
  for (const [id, original] of Object.entries(before.blocks)) assert.deepEqual(store.blocks[id], original);
  assert.deepEqual(store.pages, before.pages); assert.deepEqual(store.templates, before.templates);
  for (const id of added) { assert.equal(store.blocks[id].publishedRevision, 0); assert.equal(store.blocks[id].draft.body, ""); }
  const snapshot = JSON.stringify(store);
  assert.deepEqual(ensureArchitectureBlocks(store, "QA"), []); assert.equal(JSON.stringify(store), snapshot);
  for (const contract of blockContracts) {
    const record = blockCatalogue(store).find(entry => entry.id === contract.id)!.records[0];
    const form = new FormData(); form.set("action", "save"); form.set("version", String(record.version)); form.set("owner", "QA"); form.set("source", "Synthetic source"); form.set("content", JSON.stringify({ ...record.draft, body: "Updated private draft" }));
    applyCompositionCommand(store, "blocks", record.draft.id, form, "QA", []);
    assert.equal(store.blocks[record.draft.id].draft.body, "Updated private draft");
  }
});
test("pending and shell records can save but cannot be approved or published", () => {
  for (const type of ["B09", "B37", "G01"] as const) {
    const store = seedCompositions(); const content = fixture(type);
    const form = new FormData(); form.set("action", "create"); form.set("newId", content.id); form.set("content", JSON.stringify(content)); form.set("owner", "QA"); form.set("source", "Synthetic source");
    applyCompositionCommand(store, "blocks", "new", form, "QA", []);
    form.set("action", "review"); form.set("version", "1");
    if (type !== "G01") {
      const issue = type === "B09" ? /Complete the estimator copy/ : /Add a versioned policy document/;
      assert.throws(() => applyCompositionCommand(store, "blocks", content.id, form, "QA", []), issue);
      assert.equal(store.blocks[content.id].publishedRevision, 0);
      continue;
    }
    applyCompositionCommand(store, "blocks", content.id, form, "QA", []);
    form.set("action", "approve"); form.set("version", "2");
    assert.throws(() => applyCompositionCommand(store, "blocks", content.id, form, "QA", []), /renderer is not connected/);
    assert.equal(store.blocks[content.id].publishedRevision, 0);
  }
});
test("new structures pass the actual draft/review/approval/publication workflow", () => {
  const store = seedCompositions();
  for (const type of ["B05", "B20", "B22", "B27", "B36", "B38"] as const) {
    const block = fixture(type);
    if (["B05", "B27", "B36"].includes(type)) block.links = [{ label: "Sydney", href: "/locations/nsw/suburbs/sydney" }];
    if (type === "B22") block.comparison = { columns: ["Method A", "Method B"], rows: [{ label: "Suitability", cells: ["Condition A", "Condition B"] }] };
    const form = new FormData();
    form.set("newId", block.id); form.set("action", "create"); form.set("content", JSON.stringify(block)); form.set("owner", "QA"); form.set("source", "Synthetic test only");
    applyCompositionCommand(store, "blocks", "new", form, "QA", []);
    assert.equal(store.blocks[block.id].publishedRevision, 0);
    for (const action of ["review", "approve", "publish"]) {
      form.set("action", action); form.set("version", String(store.blocks[block.id].version));
      applyCompositionCommand(store, "blocks", block.id, form, "QA", []);
    }
    assert.deepEqual(store.blocks[block.id].published, block);
  }
});
test("directories reject unpublished or non-geographic destinations; tables reject malformed cells", () => {
  const directory = fixture("B05");
  assert.throws(() => validateBlock({ ...directory, links: [{ label: "Private", href: "/admin" }] }, directory), /published page/);
  assert.throws(() => validateBlock({ ...directory, links: [{ label: "Services", href: "/services" }] }, directory), /location pages/);
  const comparison = fixture("B22");
  assert.throws(() => validateBlock(comparison, comparison), /comparison columns/);
  assert.throws(() => validateBlock({ ...comparison, comparison: { columns: ["A", "B"], rows: [{ label: "Criterion", cells: ["Only one"] }] } }, comparison), /one cell per column/);
});
test("contents anchors disambiguate repeats and comparison markup escapes text", () => {
  const contents = fixture("B20");
  const blocks = [fixture("B01"), contents, fixture("B06"), fixture("B06")];
  const html = renderToStaticMarkup(<StructuredBlock block={contents} blocks={blocks}/>);
  assert.match(html, /href="#scope"/); assert.match(html, /href="#scope-3"/);
  assert.doesNotMatch(html, /href="#block-b20"/);
  const table = { ...fixture("B22"), comparison: { columns: ["A", "B"], rows: [{ label: "<script>", cells: ["one", "two"] }] } };
  const markup = renderToStaticMarkup(<StructuredBlock block={table} blocks={[table]}/>);
  assert.match(markup, /scope="row"/); assert.match(markup, /&lt;script&gt;/); assert.doesNotMatch(markup, /<script>/);
});
test("sitemap deduplicates published paths and pagination exposes crawlable previous/next", () => {
  const sitemap = fixture("B38"); sitemap.links = [{ label: "Services", href: "/services" }];
  const html = renderToStaticMarkup(<StructuredBlock block={sitemap} blocks={[sitemap]} publicPaths={["/", "/services", "/guides/preparation"]}/>);
  assert.equal((html.match(/href="\/services"/g) || []).length, 1); assert.match(html, /href="\/guides\/preparation"/);
  const pagination = fixture("B27"); pagination.links = ["/first", "/second", "/third"].map(href => ({ label: href, href }));
  const nav = renderToStaticMarkup(<StructuredBlock block={pagination} blocks={[pagination]} path="/second"/>);
  assert.match(nav, /rel="prev"/); assert.match(nav, /rel="next"/); assert.match(nav, /aria-current="page"/);
});
