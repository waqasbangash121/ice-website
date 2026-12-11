import assert from "node:assert/strict";
import test from "node:test";
import { applyCompositionCommand, type RecordKind } from "../src/lib/blocks/commands";
import { handoffBlogBodyId, handoffBlogPageId, handoffBlogSlot, handoffBlogTemplate } from "../src/lib/blocks/editorial";
import { homepageSeed } from "../src/lib/blocks/homepage-seed";
import type { BlockContent, CompositionStore, PageComposition, Revision } from "../src/lib/blocks/schema";

const mainService = "/services/window-cleaning/";
const otherService = "/services/carpet-cleaning/";
const futureService = "/services/future-test-service/";
const publishedServicePaths = [mainService, otherService];
const postId = "A1";
const pageId = handoffBlogPageId(postId);
const bodyId = handoffBlogBodyId(postId);

function revision<T>(draft: T, status: Revision<T>["status"]): Revision<T> {
  return {
    draft, status, published: structuredClone(draft), publishedRevision: status === "published" ? 1 : 0,
    version: 1, owner: "Test owner", source: "Workflow fixture", history: [],
  };
}

function fixture(link = otherService) {
  const store = homepageSeed();
  const title = "Cleaning advice";
  const date = "2020-06-01";
  const author = "Test author";
  const authorRole = "Operations manager";
  store.templates[handoffBlogTemplate.id] = revision(structuredClone(handoffBlogTemplate), "published");
  store.blocks[bodyId] = revision<BlockContent>({
    id: bodyId, type: "B21", title, eyebrow: "", body: "", items: [], links: [],
    richBody: { schema: 1, markdown: `# ${title}\n\n[View the service](${link}).`, headingOffset: 0 },
    authorReview: { author, authorRole, reviewer: "Test reviewer", reviewerRole: "Reviewer", reviewedOn: date },
    sources: [{ id: "source-test", title: "Test source", publisher: "Test publisher", url: "https://example.org/",
      retrievedOn: date, applicability: "Test evidence", claims: ["A test claim"], reviewed: true }],
  }, "published");
  store.pages[pageId] = revision<PageComposition>({
    id: pageId, path: "/blog/cleaning-advice/", title, description: "Cleaning advice.", intent: "Give advice about cleaning.",
    serviceId: "window-cleaning", template: handoffBlogTemplate.id,
    placements: [{ slot: handoffBlogSlot.id, type: handoffBlogSlot.block, ref: bodyId, enabled: true }],
    article: { kind: "blog", focusKeyword: title, publishedOn: date, updatedOn: date,
      handoff: { postId, title, author, authorRole, cluster: "Cleaning", mainServicePath: mainService } },
  }, "review");
  return store;
}

function transition(store: CompositionStore, kind: RecordKind, id: string, action: string, paths = publishedServicePaths) {
  const form = new FormData();
  form.set("action", action);
  form.set("version", String(store[kind][id].version));
  return applyCompositionCommand(store, kind, id, form, "Test reviewer", [
    { draft: { id: "window-cleaning" }, published: { id: "window-cleaning" } },
    { draft: { id: "carpet-cleaning" }, published: { id: "carpet-cleaning" } },
    { draft: { id: "future-test-service" } },
  ], paths);
}

test("H07 page approval and publication accept links to eligible catalogue routes", () => {
  const store = fixture();
  assert.equal(transition(store, "pages", pageId, "approve").status, "approved");
  assert.equal(transition(store, "pages", pageId, "publish").status, "published");
});

test("page candidate validation accepts a published article's catalogue links", () => {
  const store = fixture();
  store.pages[pageId].status = "published";
  store.pages[pageId].publishedRevision = 1;
  store.pages.homepage.status = "draft";
  assert.equal(transition(store, "pages", "homepage", "review").status, "review");
  assert.equal(transition(store, "pages", "homepage", "approve").status, "approved");
  assert.equal(transition(store, "pages", "homepage", "publish").status, "published");
});

test("block candidate validation accepts a published article's catalogue links", () => {
  const store = fixture();
  store.pages[pageId].status = "published";
  store.pages[pageId].publishedRevision = 1;
  store.blocks["home-introduction"].status = "draft";
  assert.equal(transition(store, "blocks", "home-introduction", "review").status, "review");
  assert.equal(transition(store, "blocks", "home-introduction", "approve").status, "approved");
  assert.equal(transition(store, "blocks", "home-introduction", "publish").status, "published");
});

test("publication rechecks catalogue routes against the current public inventory", () => {
  const store = fixture();
  assert.equal(transition(store, "pages", pageId, "approve").status, "approved");
  assert.throws(() => transition(store, "pages", pageId, "publish", [mainService]), /eligible published pages/);
  assert.equal(store.pages[pageId].publishedRevision, 0);
});

test("a draft service and a reserved future path never qualify a public article link", () => {
  const store = fixture(futureService);
  store.handoffImports = { future: {
    digest: "fixture", sourceVersion: "fixture", baseline: "fixture", evidenceHash: "fixture",
    futureTargets: [{ itemId: "page-test", path: futureService }], projections: [], sources: [], outputs: [],
  } };
  assert.throws(() => transition(store, "pages", pageId, "approve"), /eligible published pages/);
  assert.equal(store.pages[pageId].publishedRevision, 0);
  store.blocks[bodyId].status = "draft";
  store.blocks[bodyId].publishedRevision = 0;
  assert.equal(transition(store, "blocks", bodyId, "review").status, "review");
  assert.throws(() => transition(store, "blocks", bodyId, "approve"), /eligible published pages/);
  assert.equal(store.blocks[bodyId].publishedRevision, 0);
});
