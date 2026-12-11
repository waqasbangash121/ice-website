import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { loadHandoffEvidence } from "../scripts/handoff-evidence.mjs";
import { projectSimpleSource, type ButtonJoin, type SentenceJoin } from "../scripts/h06-first-wave-blocks.mjs";
import { validateProjection } from "../src/lib/blocks/handoff-evidence";

const {evidence,sources} = await loadHandoffEvidence();
const buttons: ButtonJoin[] = JSON.parse(await readFile("docs/handoff-conflicts/button-link-joins.json","utf8"));
const sentences: SentenceJoin[] = JSON.parse(await readFile("docs/handoff-conflicts/sentence-link-joins.json","utf8"));

test("button emphasis is derived from the matching original field and verified label", () => {
  const op = projectSimpleSource("page-002","B17",evidence,sources,buttons,sentences);
  validateProjection(op,undefined,evidence,sources);
  const actions = op.content.actions as {secondary:boolean}[];
  assert.deepEqual(actions.map(a=>a.secondary),[false,true]);
  actions[0].secondary = true;
  assert.throws(()=>validateProjection(op,undefined,evidence,sources),/exact source field/);
  actions[0].secondary = false;
  const flag = op.projections.find(p => p.pointer === "/actions/1/secondary")!;
  flag.fieldId = "page-002:B17:Primary CTA";
  assert.throws(()=>validateProjection(op,undefined,evidence,sources),/original CTA label/);
});

test("a local CTA can only resolve to its own source route and original fragment", () => {
  const op = projectSimpleSource("page-038","B01",evidence,sources,buttons,sentences);
  validateProjection(op,undefined,evidence,sources);
  const actions = op.content.actions as {href:string}[];
  assert.equal(actions[0].href,"/locations/#block-b04");
  actions[0].href = "/services/#block-b04";
  assert.throws(()=>validateProjection(op,undefined,evidence,sources),/exact source field/);
});
