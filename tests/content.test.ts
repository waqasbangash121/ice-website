import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { applyDraftBundle } from "../src/lib/blocks/draft-import";
import { validateBlock, type BlockContent } from "../src/lib/blocks/schema";
import { editorialPublicationIssues } from "../src/lib/blocks/editorial";
import { parseAnalyticsPayload, ctaRate, refreshRecommendation } from "../src/lib/content-analytics/model";
import { reportRange } from "../src/lib/content-analytics/reporting";
import { validateGeneratedArticle } from "../src/lib/content-automation/generation";
import { pageDependencies } from "../src/lib/blocks/commands";
import { readContentStamp, signContentStamp } from "../src/lib/content-analytics/stamp";
import { parseTopic } from "../src/lib/content-automation/model";
import { generationRequest, requestOpenAi } from "../src/lib/content-automation/generation";
import { slotsFor } from "../src/lib/blocks/schema";

import { bundleFixture, generatedFixture, topicFixture } from "./content-fixtures";
const services = [{ draft: { id: "end-of-lease-cleaning" } }];
test("draft import is atomic, replayable, private and never edits shared source blocks", () => {
  const store = seedCompositions(); const before = structuredClone(store.blocks); const bundle = bundleFixture();
  const receipt = applyDraftBundle(store, bundle, "QA", services);
  assert.equal(store.pages[receipt.pageId].publishedRevision, 0); assert.equal(store.pages[receipt.pageId].status, "draft");
  for (const [id, block] of Object.entries(before)) assert.deepEqual(store.blocks[id], block);
  const snapshot = JSON.stringify(store); assert.equal(applyDraftBundle(store, bundle, "QA", services).replayed, true); assert.equal(JSON.stringify(store), snapshot);
  assert.throws(() => applyDraftBundle(store, { ...bundle, page: { ...bundle.page, title: "Different" } }, "QA", services), /different content/);
  const invalid = bundleFixture(); invalid.page.path += "-invalid"; invalid.blocks = invalid.blocks.filter(b => b.type !== "B24");
  assert.throws(() => applyDraftBundle(store, invalid, "QA", services), /B24/); assert.equal(JSON.stringify(store), snapshot);
});
test("refresh rejects stale page/block revisions and preserves identity", () => {
  const store = seedCompositions(); const original = bundleFixture(); const { pageId } = applyDraftBundle(store, original, "QA", services);
  const record = store.pages[pageId]; const fresh = bundleFixture(); fresh.base = { pageId, version: record.version, dependencies: pageDependencies(record.draft, store), blockVersions: Object.fromEntries(record.draft.placements.filter(p => p.enabled).map(p => [p.ref, store.blocks[p.ref].version])) };
  store.blocks[record.draft.placements[0].ref].version++;
  assert.throws(() => applyDraftBundle(store, fresh, "QA", services), /changed/);
});
test("article publication requires genuine review and sources dated by the Sydney calendar", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-11T13:10:00Z") });
  const bundle = bundleFixture(); assert.ok(editorialPublicationIssues(bundle.page, bundle.blocks).length >= 3);
  const today = "2026-12-12"; bundle.page.article.publishedOn = today; bundle.page.article.updatedOn = today;
  const reviewer = { author: "QA", authorRole: "Synthetic role", reviewer: "QA", reviewerRole: "Synthetic role", reviewedOn: today };
  bundle.blocks.find(b => b.type === "B23")!.authorReview = reviewer;
  bundle.blocks.find(b => b.type === "B24")!.sources!.forEach(source => { source.reviewed = true; source.retrievedOn = today; });
  assert.deepEqual(editorialPublicationIssues(bundle.page, bundle.blocks), []);

  reviewer.reviewedOn = "2026-12-11";
  assert.match(editorialPublicationIssues(bundle.page, bundle.blocks).join(" "), /must review the current article/);
  reviewer.reviewedOn = today;
  bundle.page.article.updatedOn = "2026-12-13";
  assert.match(editorialPublicationIssues(bundle.page, bundle.blocks).join(" "), /publication\/update dates/);
});
test("editorial parser preserves old text and rejects unsafe/unpublished links and markup", () => {
  const block: BlockContent = { id: "qa-body", type: "B21", title: "Body", eyebrow: "", body: "Legacy plain text", items: [], links: [] };
  assert.equal(validateBlock(block, block).body, block.body);
  assert.throws(() => validateBlock({ ...block, sections: [{ id: "one", heading: "Heading", paragraphs: ["<script>bad</script>"] }] }, block), /plain text/);
  assert.throws(() => validateBlock({ ...block, sections: [{ id: "one", heading: "Heading", paragraphs: ["Answer"], links: [{ label: "Bad", href: "/private-draft" }] }] }, block), /published/);
});
test("generation accepts a useful short answer without forced FAQs and blocks fabricated claims", () => {
  assert.equal(validateGeneratedArticle(generatedFixture(), ["/services/end-of-lease-cleaning"], ["source-1"]).faq.length, 0);
  assert.throws(() => validateGeneratedArticle({ ...generatedFixture(), summary: "Guaranteed bond refund for $99" }, ["/services/end-of-lease-cleaning"], ["source-1"]), /unsupported/);
});
test("analytics allowlist rejects query strings, contacts and quote tokens", () => {
  const event = { eventId: randomUUID(), navigationId: randomUUID(), eventName: "content_view", visitorId: randomUUID(), sessionId: randomUUID(), path: "/guides", consentVersion: "1" };
  assert.equal(parseAnalyticsPayload(event).path, "/guides");
  for (const extra of [{ email: "private@example.com" }, { quoteToken: "secret" }, { path: "/get-a-free-quote?email=private" }, { path: "/admin/pages" }]) assert.throws(() => parseAnalyticsPayload({ ...event, ...extra }));
});
test("report days handle Sydney DST and recommendations require a sample", () => {
  const dst = reportRange("2026-10-04", "2026-10-04", "Australia/Sydney");
  assert.equal((Date.parse(dst.end) - Date.parse(dst.start)) / 3600000, 23);
  assert.equal(ctaRate({ views: 10, cta_views: 2 }), 20);
  assert.match(refreshRecommendation({ views: 10 } as never), /Insufficient sample/);
});
test("rendered revision stamps cannot be forged or transferred to another page", () => {
  const original = process.env.ICE_ANALYTICS_RATE_SECRET; process.env.ICE_ANALYTICS_RATE_SECRET = "qa-only-rate-secret-for-stamp-validation";
  try { const stamp = signContentStamp("/guides", "a".repeat(64))!; assert.equal(readContentStamp(stamp, "/guides")?.revision, "a".repeat(64)); assert.equal(readContentStamp(stamp, "/blog"), null); assert.equal(readContentStamp(stamp.slice(0, -1) + (stamp.endsWith("0") ? "1" : "0"), "/guides"), null); }
  finally { if (original === undefined) delete process.env.ICE_ANALYTICS_RATE_SECRET; else process.env.ICE_ANALYTICS_RATE_SECRET = original; }
});
test("commissioned briefs do not accept contact details or credential assignments", () => {
  assert.throws(() => parseTopic({ ...topicFixture(), brief: "Customer contact: private@example.com" }), /contact details/);
  assert.throws(() => parseTopic({ ...topicFixture(), approvedFacts: "api_key=sk-test-credential-forbidden" }), /secrets/);
});
test("refresh preserves a reference-derived custom article template", () => {
  const store = seedCompositions(); const original = bundleFixture(); const receipt = applyDraftBundle(store, original, "QA", services);
  const template = { id: "qa-custom-guide", name: "QA guide", description: "QA", referenceId: "A10", placements: slotsFor("A10") };
  store.templates[template.id] = { draft: template, published: structuredClone(template), publishedRevision: 1, status: "published", version: 1, owner: "QA", source: "QA", history: [] };
  const record = store.pages[receipt.pageId]; record.draft.template = template.id;
  const fresh = bundleFixture(); fresh.base = { pageId: receipt.pageId, version: record.version, dependencies: pageDependencies(record.draft, store), blockVersions: Object.fromEntries(record.draft.placements.filter(p => p.enabled).map(p => [p.ref, store.blocks[p.ref].version])) };
  applyDraftBundle(store, fresh, "QA", services);
  assert.equal(store.pages[receipt.pageId].draft.template, template.id); assert.equal(store.pages[receipt.pageId].publishedRevision, 0);
  assert.equal(store.pages[receipt.pageId].draft.generation?.importKey, fresh.importKey, "refresh receipt advances with the draft");
  assert.equal(applyDraftBundle(store, fresh, "QA", services).replayed, true);
});
test("OpenAI adapter uses bounded JSON Responses calls without storing prompts", async () => {
  const previous = globalThis.fetch;
  globalThis.fetch = async (url, init) => { assert.equal(url, "https://api.openai.com/v1/responses"); const body = JSON.parse(String(init?.body)); assert.equal(body.store, false); assert.equal(body.max_output_tokens, 7000); assert.equal(body.text.format.type, "json_object"); return Response.json({ status: "completed", output: [{ content: [{ type: "output_text", text: JSON.stringify(generatedFixture()) }] }], usage: { input_tokens: 50, output_tokens: 100 } }); };
  try { const result = await requestOpenAi(generationRequest(topicFixture(), { available: false }, ["/services/end-of-lease-cleaning"], [], null), "qa-model", "qa-only-key"); assert.deepEqual(result.draft, generatedFixture()); assert.equal(result.usage.outputTokens, 100); }
  finally { globalThis.fetch = previous; }
});

// Presentation controls must survive the same validator used for saved CMS drafts.
test("presentation fields preserve editable actions/media and reject unsafe destinations", async () => {
  const { validatePresentation } = await import("../src/lib/blocks/presentation");
  const links = ["/", "/services", "/get-a-free-quote"];
  const content = { actions: [{ label: "Ask us", href: "/get-a-free-quote", secondary: false }], media: { src: "/images/cleaning-kitchen.jpg", alt: "Kitchen cleaning", caption: "Our approach", description: "Agreed scope" }, note: "Confirm availability", serviceCards: { limit: 0, actionLabel: "Discover", emptyText: "No services published" } };
  assert.deepEqual(validatePresentation(content, links), content);
  assert.deepEqual(validatePresentation({ actions: [], media: null, note: "" }, links), { actions: [], media: null, note: "" });
  assert.deepEqual(validatePresentation({}, links), {});
  for (const href of ["javascript:alert(1)", "//evil.example", "/private", "/services#ok#bad", "tel:abc", "/services?secret=x"]) assert.throws(() => validatePresentation({ actions: [{ label: "Go", href, secondary: false }] }, links));
  assert.throws(() => validatePresentation({ media: { ...content.media, src: "/images/../private.jpg" } }, links));
  assert.throws(() => validatePresentation({ media: { ...content.media, alt: "" } }, links));
  assert.throws(() => validatePresentation({ serviceCards: { ...content.serviceCards, limit: -1 } }, links));
  const block = Object.values(seedCompositions().blocks)[0].draft;
  assert.deepEqual(validateBlock({ ...block, ...content }, block, links).actions, content.actions);
});

test("existing button labels are exposed before a block has custom actions", async () => {
  const { editableActions } = await import("../src/lib/blocks/presentation");
  assert.deepEqual(editableActions({ id: "home-introduction", type: "B01" }).map(a => a.label), ["Get a Free Quote", "Explore Our Services"]);
  assert.equal(editableActions({ id: "home-services", type: "B03" })[0].label, "View All Cleaning Services");
  assert.equal(editableActions({ id: "lease-introduction", type: "B01" })[0].label, "Get My End-of-Lease Quote");
  assert.deepEqual(editableActions({ id: "home-process", type: "B10" }), []);
});
