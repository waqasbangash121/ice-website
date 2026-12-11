import assert from "node:assert/strict";
import type { ImportEvidence } from "../src/lib/blocks/handoff-evidence";
import { pointerValue, validateProjection } from "../src/lib/blocks/handoff-evidence";
import type { ImportOperation } from "../src/lib/blocks/handoff-import";

interface HelperDecision {
  selectedTarget: string;
  originalLinks: { itemId: string; label: string; href: string }[];
}

/** Rebind the four source links on a copy. The H02 raw projection remains replayable. */
export function applySydneyHelperDecision(
  original: ImportOperation,
  decision: HelperDecision,
  evidence: ImportEvidence,
  sources: ReadonlyMap<string, Uint8Array>,
): ImportOperation {
  assert.equal(original.itemId, "page-020");
  assert.equal(original.content.type, "B05");
  assert.equal(decision.selectedTarget, "/locations/#block-b04");
  assert.equal(decision.originalLinks.length, 4);
  validateProjection(original, undefined, evidence, sources);
  const op = structuredClone(original);
  const routed = new Set<string>();
  for (const projection of op.projections) {
    const transform = projection.transform;
    if (transform?.kind !== "source-inline-v1") continue;
    const link = pointerValue(op.content, projection.pointer) as { href: string; quote: string };
    const approval = decision.originalLinks.find(row => row.itemId === op.itemId && row.label === link.quote && row.href === link.href);
    if (!approval) continue;
    link.href = decision.selectedTarget;
    projection.transform = { ...transform, kind: "sydney-coverage-helper-v1" };
    routed.add(transform.hrefFieldId);
  }
  assert.equal(routed.size, 4, "All four approved helper sentences must bind once.");
  validateProjection(op, undefined, evidence, sources);
  return op;
}
