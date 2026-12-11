import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { sourceLayout } from "../src/lib/blocks/handoff-layout";
import { validateProjection } from "../src/lib/blocks/handoff-evidence";
import { loadHandoffEvidence } from "../scripts/handoff-evidence.mjs";
import type { ImportOperation } from "../src/lib/blocks/handoff-import";

test("a new template is bound to its original page, bytes, slot order and rules", async () => {
  const { evidence, sources } = await loadHandoffEvidence();
  const [page] = JSON.parse(await readFile("docs/handoff-audit/pages.json", "utf8"));
  const bytes = sources.get(page.source)!;
  const itemId = page.item_id;
  const layout = sourceLayout(bytes, itemId, evidence.routes[itemId]);
  const op: ImportOperation = {id:layout.id, itemId, kind:"templates", version:null,
    content:{...layout}, projections:[], source:{path:page.source, sha256:page.sha256.toLowerCase(), start:0, end:bytes.length}};
  assert.doesNotThrow(() => validateProjection(op, undefined, evidence, sources));
  assert.throws(() => validateProjection({...op, itemId:"page-002"}, undefined, evidence, sources));
  assert.throws(() => validateProjection({...op, source:{...op.source, start:1}}, undefined, evidence, sources));
  assert.throws(() => validateProjection({...op, content:{...layout, placements:layout.placements.slice(1)}}, undefined, evidence, sources));
  assert.throws(() => validateProjection({...op, version:2}, layout, evidence, sources));
});
