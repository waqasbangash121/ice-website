import assert from "node:assert/strict";
import { handoffBlogTemplateId } from "../src/lib/blocks/editorial";
import type { ImportEvidence } from "../src/lib/blocks/handoff-evidence";
import { importHash, planHandoffImport, type HandoffImport, type ImportServices } from "../src/lib/blocks/handoff-import";
import type { CompositionStore } from "../src/lib/blocks/schema";

export interface HandoffBlogReview {
  actor: string;
  beforeRevision: number;
  baseline: string;
  digest: string;
  diffHash: string;
  beforePayloadHash: string;
  afterPayloadHash: string;
}

/** Verify a reviewed candidate against the freshly supplied native workspace before persistence. */
export function verifyReviewedHandoffBlogBatch(
  current: { revision: number; payload: CompositionStore },
  batch: HandoffImport,
  proposed: CompositionStore,
  services: ImportServices,
  evidence: ImportEvidence,
  sources: ReadonlyMap<string, Uint8Array>,
  review: HandoffBlogReview,
) {
  assert.ok(Number.isSafeInteger(current.revision) && current.revision > 0);
  assert.equal(current.revision, review.beforeRevision, "The reviewed workspace revision changed.");
  assert.equal(importHash(current.payload), review.beforePayloadHash, "The reviewed workspace payload changed.");
  assert.equal(importHash(proposed), review.afterPayloadHash, "The proposed payload differs from its reviewed digest.");
  assert.equal(batch.baseline, review.baseline);
  const range = /^h07-blog-(\d{3})-(\d{3})$/.exec(batch.key);
  assert.ok(range, "Choose an original H07 archive range.");
  const start = Number(range[1]), end = Number(range[2]);
  assert.ok(start > 0 && start % 25 === 1 && end === start + 24 && end <= 200);
  const count = (kind: "blocks" | "pages" | "templates") => batch.operations.filter(op => op.kind === kind).length;
  const archive = `4-blogs/Posts_${range[1]}-${range[2]}.zip!/`;
  assert.ok(batch.operations.every(op => op.id.startsWith("handoff-blog-") && op.source.path.startsWith(archive) && op.version === null));
  assert.ok(batch.operations.filter(op => op.kind === "templates").every(op => op.id === handoffBlogTemplateId));
  assert.equal(count("pages"), 25);
  assert.equal(count("blocks"), 25);
  assert.equal(count("templates"), start === 1 ? 1 : 0);
  const items = (kind: "blocks" | "pages") => batch.operations.filter(op => op.kind === kind).map(op => op.itemId).sort();
  const articles = items("pages");
  assert.equal(new Set(articles).size, 25);
  assert.deepEqual(items("blocks"), articles);
  const plan = planHandoffImport(current.payload, batch, services, sources, review.actor, evidence);
  assert.ok(!plan.replayed && plan.diff.every(change => change.before === null));
  assert.equal(plan.digest, review.digest, "The reviewed batch digest changed.");
  assert.equal(importHash(plan.diff), review.diffHash, "The reviewed create-only diff changed.");
  const receipt = plan.next.handoffImports![batch.key];
  for (const output of receipt.outputs) {
    const expected = plan.next[output.kind][output.id];
    const candidate = proposed[output.kind]?.[output.id];
    assert.ok(candidate && candidate.publishedRevision === 0 && candidate.status === "draft");
    assert.equal(expected.history.length, candidate.history.length);
    // Native commands stamp the replay time. Keep the reviewed time while checking every other field.
    for (const [index, event] of expected.history.entries()) {
      const at = candidate.history[index].at;
      assert.equal(new Date(at).toISOString(), at);
      event.at = at;
    }
    output.hash = importHash(expected);
  }
  assert.deepEqual(proposed, plan.next, "The proposed writes extend beyond the exact native H07 plan.");
  return { digest: plan.digest, diff: plan.diff, receipt };
}
