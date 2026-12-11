import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { loadHandoffEvidence } from "../scripts/handoff-evidence.mjs";
import { applySydneyHelperDecision } from "../scripts/h06-city-helpers.mjs";
import { sourceValue, validateProjection } from "../src/lib/blocks/handoff-evidence";
import type { ImportOperation } from "../src/lib/blocks/handoff-import";

test("only the four exact Sydney helper sentences can use the approved Locations target", async () => {
  const { evidence, sources } = await loadHandoffEvidence();
  const decision = JSON.parse(await readFile("docs/h03/source-link-resolution.json","utf8"));
  const prefix = "page-020:B05:";
  const helpers = evidence.fields.filter(f => f.id.startsWith(prefix) && /Group [1-4] link helper$/.test(f.id));
  assert.equal(helpers.length,4);
  const groups = helpers.map(f => ({items:[{helper: sourceValue(f,sources) as string}]}));
  const inlineLinks = groups.map((group,index) => ({
    field:`/authored/groups/${index}/items/0/helper`,start:0,end:group.items[0].helper.length,quote:group.items[0].helper,href:"#block-b04",
  }));
  const op:ImportOperation = {
    kind:"blocks",id:"source-page-020-b05",itemId:"page-020",version:null,
    source:{...helpers[0].source,start:0,end:sources.get(helpers[0].source.path)!.length},
    content:{id:"source-page-020-b05",type:"B05",authored:{groups},inlineLinks},projections:[],
  };
  helpers.forEach((helper,index) => {
    const link = inlineLinks[index];
    op.projections.push({pointer:link.field,fieldId:helper.id});
    op.projections.push({
      pointer:"/inlineLinks/" + index,fieldId:helper.id,
      transform:{kind:"source-inline-v1",field:link.field,start:0,end:link.end,hrefFieldId:prefix + "button-" + (196 + index) + ":destination",index:0},
    });
  });
  const corrected = applySydneyHelperDecision(op,decision,evidence,sources);
  const links = corrected.content.inlineLinks as typeof inlineLinks;
  assert.deepEqual(links.map(l => l.quote),decision.originalLinks.map((l: {label:string}) => l.label));
  assert.ok(links.every(l => l.href === "/locations/#block-b04"));
  assert.ok(inlineLinks.every(l => l.href === "#block-b04"));

  const retargeted = structuredClone(corrected);
  (retargeted.content.inlineLinks as typeof inlineLinks)[0].href = "/get-a-free-quote/#location";
  assert.throws(() => validateProjection(retargeted,undefined,evidence,sources),/exact source/);
  const partial = structuredClone(corrected);
  const transform = partial.projections[1].transform;
  assert.ok(transform?.kind === "sydney-coverage-helper-v1");
  transform.end--;
  assert.throws(() => validateProjection(partial,undefined,evidence,sources),/Invalid Sydney coverage helper/);
  const swapped = structuredClone(corrected);
  const other = swapped.projections[1].transform;
  assert.ok(other?.kind === "sydney-coverage-helper-v1");
  other.hrefFieldId = prefix + "button-197:destination";
  assert.throws(() => validateProjection(swapped,undefined,evidence,sources),/original source helper/);
});
