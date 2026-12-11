import assert from "node:assert/strict";
import test from "node:test";
import { policyDependency, policyReferenceIssue, type PolicyDocument } from "../src/lib/blocks/policy";
import type { BlockContent, CompositionStore, PageComposition, Revision } from "../src/lib/blocks/schema";

function published<T>(content: T, revision: number): Revision<T> {
  return {
    draft: structuredClone(content), published: structuredClone(content), publishedRevision: revision,
    status: "published", version: revision, owner: "Synthetic owner", source: "Policy pin fixture", history: [],
  };
}

function fixture() {
  const policy: PolicyDocument = {
    schema: 1, owner: "Synthetic owner", effectiveOn: "2026-12-06", reviewedOn: "2026-12-06",
    reviewedBy: "Synthetic reviewer", version: "qa-1", contactHref: "mailto:qa@example.org",
    clauses: [{ id: "policy-eligibility", heading: "Synthetic policy clause", paragraphs: ["Exact synthetic qualification."] }],
  };
  const document: BlockContent = {
    id: "qa-policy", type: "B37", title: "Policy fixture", body: "", eyebrow: "", items: [], links: [], policy,
  };
  const reassurance: BlockContent = {
    id: "qa-reassurance", type: "B18", title: "Reassurance fixture", body: "", eyebrow: "", items: [], links: [],
    reassurance: {
      schema: 1, policyId: document.id, policyRevision: 4, policyHref: "/qa-policy/",
      eligibility: "Synthetic eligibility", scope: "Synthetic scope", window: "Synthetic window",
      exclusions: "Synthetic exclusions", reporting: "Synthetic reporting",
    },
  };
  const policyPage: PageComposition = {
    id: "qa-policy-page", template: "A19", path: "/qa-policy", serviceId: "", title: "Policy page",
    description: "Synthetic policy page", intent: "Policy pin fixture",
    placements: [{ ref: document.id, enabled: true, type: "B37" }],
  };
  const record = published(document, 4);
  const page = published(policyPage, 5);
  const store: CompositionStore = { schemaVersion: 2, blocks: { [document.id]: record }, pages: { [policyPage.id]: page }, templates: {} };
  return { reassurance, store, record, page };
}

test("a reassurance pin requires the exact positive published B37 revision and its enabled B37 placement", () => {
  const { reassurance, store, record, page } = fixture();
  const placement = page.published.placements[0];
  assert.equal(policyReferenceIssue(reassurance, store), null);
  assert.deepEqual(policyDependency(reassurance, store), ["qa-policy", 4, 5]);

  placement.type = "B18";
  assert.match(policyReferenceIssue(reassurance, store)!, /exact referenced/);
  assert.deepEqual(policyDependency(reassurance, store), ["qa-policy", 4, 0]);
  placement.type = "B37";
  placement.enabled = false;
  assert.match(policyReferenceIssue(reassurance, store)!, /exact referenced/);
  placement.enabled = true;
  record.published.type = "B18";
  assert.match(policyReferenceIssue(reassurance, store)!, /exact referenced/);
  record.published.type = "B37";
  record.publishedRevision = 0;
  reassurance.reassurance!.policyRevision = 0;
  assert.match(policyReferenceIssue(reassurance, store)!, /exact referenced/);
});

test("published policy flags do not substitute for complete legal text and review metadata", () => {
  const { reassurance, store, record } = fixture();
  const original = record.published.policy!;
  for (const incomplete of [
    { effectiveOn: "" }, { reviewedOn: "" }, { reviewedBy: "" }, { version: "" }, { clauses: [] },
  ]) {
    record.published.policy = { ...original, ...incomplete };
    assert.match(policyReferenceIssue(reassurance, store)!, /complete review metadata and legal content/);
  }
  record.published.policy = original;
  assert.equal(policyReferenceIssue(reassurance, store), null);
});
