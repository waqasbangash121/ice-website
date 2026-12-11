import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadHandoffEvidence } from "../scripts/handoff-evidence.mjs";
import { rehearseHandoffBlog } from "../scripts/h07-rehearse.mjs";
import { verifyReviewedHandoffBlogBatch } from "../scripts/h07-reviewed-plan.mjs";
import { EditorialPage } from "../src/components/content/editorial-page";
import { services as catalog } from "../src/data/services";
import { applyCompositionCommand } from "../src/lib/blocks/commands";
import { editorialPublicationIssues, handoffBlogBodyMatches, handoffBlogTemplateId } from "../src/lib/blocks/editorial";
import { sourceValue } from "../src/lib/blocks/handoff-evidence";
import { importBaseline, importHash, planHandoffImport } from "../src/lib/blocks/handoff-import";
import type { ArticleMetadata } from "../src/lib/blocks/editorial";
import type { RichBody } from "../src/lib/blocks/rich-content";
import { seedCompositions } from "../src/lib/blocks/seeds";

test("H07 verifies 200 exact draft articles and refuses stale, changed or unrelated writes", async () => {
  const { evidence, sources } = await loadHandoffEvidence();
  const initial = seedCompositions();
  const initialHash = importHash(initial);
  const services = catalog.map(service => ({ draft: service, published: service }));
  const actor = "H07 regression rehearsal";
  const { plans, workspace, articles } = rehearseHandoffBlog(initial, services, evidence, sources, actor);
  assert.equal(articles.length, 200);
  assert.equal(new Set(articles.map(article => article.path)).size, 200);
  assert.deepEqual(plans.map(plan => plan.operations), [51, 50, 50, 50, 50, 50, 50, 50]);
  assert.equal(workspace.templates[handoffBlogTemplateId].draft.placements.length, 1);
  const bodyFields = new Map(evidence.fields.filter(field => field.id.endsWith(":B21:body")).map(field => [field.itemId, field]));
  for (const article of articles) {
    const page = workspace.pages[article.pageId].draft;
    const block = workspace.blocks[article.body].draft;
    assert.equal(block.richBody?.markdown, sourceValue(bodyFields.get(article.itemId)!, sources));
    assert.ok(handoffBlogBodyMatches(block.richBody!.markdown, page.article!.handoff!.title));
    assert.deepEqual(block.authorReview, { author: "April Soriano", authorRole: "Operations Manager", reviewer: "", reviewerRole: "", reviewedOn: "" });
    assert.equal(block.sources, undefined);
    assert.deepEqual(editorialPublicationIssues(page, [block]), [
      "Enter genuine publication/update dates in chronological order.",
      "A real author and reviewer must review the current article and record their experience/date.",
      "Verify every source, its retrieval date, applicability and supported claims before publication.",
    ]);
  }

  const first = plans[0];
  const review = { ...first, actor, beforeRevision: 9, baseline: first.batch.baseline };
  const { diff } = verifyReviewedHandoffBlogBatch({ revision: 9, payload: initial }, first.batch, first.next, services, evidence, sources, review);
  assert.equal(diff.length, 51);
  assert.throws(() => verifyReviewedHandoffBlogBatch({ revision: 10, payload: initial }, first.batch, first.next, services, evidence, sources, review), /revision changed/);
  const unrelated = structuredClone(first.next);
  Object.values(unrelated.pages).find(record => record.publishedRevision > 0)!.published.title += " Invalid";
  assert.throws(() => verifyReviewedHandoffBlogBatch({ revision: 9, payload: initial }, first.batch, unrelated, services, evidence, sources, {
    ...review, afterPayloadHash: importHash(unrelated),
  }), /writes extend beyond/);
  const wrongBody = structuredClone(first.batch);
  (wrongBody.operations.find(operation => operation.kind === "blocks")!.content.richBody as RichBody).markdown += "\n\nUnexpected copy.";
  assert.throws(() => planHandoffImport(initial, wrongBody, services, sources, actor, evidence), /differs from its exact source article/);
  const wrongAuthor = structuredClone(first.batch);
  (wrongAuthor.operations.find(operation => operation.kind === "pages")!.content.article as ArticleMetadata).handoff!.author = "Incorrect author";
  assert.throws(() => planHandoffImport(initial, wrongAuthor, services, sources, actor, evidence), /differs from its exact source article/);
  const wrongService = structuredClone(first.batch);
  const pageOperation = wrongService.operations.find(operation => operation.kind === "pages")!;
  pageOperation.content.serviceId = services.find(service => service.draft.id !== pageOperation.content.serviceId)!.draft.id;
  assert.throws(() => planHandoffImport(initial, wrongService, services, sources, actor, evidence), /exact handoff identity and main service destination/);
  const drift = structuredClone(initial);
  Object.values(drift.pages)[0].version += 1;
  assert.notEqual(importBaseline(drift, services), first.batch.baseline);
  assert.throws(() => planHandoffImport(drift, first.batch, services, sources, actor, evidence), /dependency drift/);
  assert.equal(importHash(initial), initialHash);

  const sample = articles.find(article => article.itemId === "blog-A1")!;
  const page = workspace.pages[sample.pageId].draft;
  const block = workspace.blocks[sample.body].draft;
  const html = renderToStaticMarkup(createElement(EditorialPage, { page, blocks: [block], draftPreview: true, publicSeo: true }));
  assert.equal((html.match(/<h1(?:\s|>)/g) ?? []).length, 1);
  assert.match(html, /Written by April Soriano — Operations Manager/);
  assert.doesNotMatch(html, /application\/ld\+json|<time\b/);

  const local = structuredClone(workspace);
  const sourcePaths = Object.values(evidence.routes);
  const save = (draft: typeof block) => {
    const stored = local.blocks[sample.body];
    const form = new FormData();
    form.set("action", "save");
    form.set("version", String(stored.version));
    form.set("owner", stored.owner);
    form.set("source", stored.source);
    form.set("content", JSON.stringify(draft));
    applyCompositionCommand(local, "blocks", sample.body, form, actor, services, sourcePaths);
  };
  const checked = structuredClone(block);
  Object.assign(checked.authorReview!, { reviewer: "Test reviewer", reviewerRole: "Test role", reviewedOn: "2026-12-01" });
  checked.sources = [{ id: "test-reference", title: "Test reference", publisher: "Test publisher", url: "https://example.org/",
    retrievedOn: "2026-11-30", applicability: "Fixture", claims: ["Fixture claim"], reviewed: true }];
  save(checked);
  assert.equal(local.blocks[sample.body].draft.authorReview?.reviewer, "Test reviewer");
  assert.ok(local.blocks[sample.body].draft.sources?.[0].reviewed);
  const changed = structuredClone(checked);
  changed.richBody!.markdown += "\n\nEdited test copy.";
  save(changed);
  assert.equal(local.blocks[sample.body].draft.authorReview?.reviewer, "");
  assert.equal(local.blocks[sample.body].draft.sources?.[0].reviewed, false);
  changed.authorReview!.author = "Conflicting author";
  assert.throws(() => save(changed), /original article headline and byline/);
});
