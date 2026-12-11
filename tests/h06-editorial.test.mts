import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {EditorialBlock} from "../src/components/content/editorial-page";
import {StructuredBlock} from "../src/components/content/structured-block";
import {loadHandoffEvidence} from "../scripts/handoff-evidence.mjs";
import {projectArticleSource} from "../scripts/h06-editorial.mjs";
import {projectSimpleSource} from "../scripts/h06-first-wave-blocks.mjs";
import {validateBlock,type BlockContent} from "../src/lib/blocks/schema";
import {validateProjection} from "../src/lib/blocks/handoff-evidence";
import {matchesListingFilter} from "../src/lib/blocks/listing";

test("editorial workstream preserves original paragraph, list, contents and link ordering", async () => {
  const {evidence,sources} = await loadHandoffEvidence();
  const sentences = JSON.parse(await readFile("docs/handoff-conflicts/sentence-link-joins.json","utf8"));
  const buttons = JSON.parse(await readFile("docs/handoff-conflicts/button-link-joins.json","utf8"));
  const paths = Object.values(evidence.routes);
  for (const id of ["page-044","page-045","page-047","page-048"]) {
    const op = projectArticleSource(id,"B21",evidence,sources,sentences);
    validateProjection(op,undefined,evidence,sources);
    const block = op.content as unknown as BlockContent;
    const validated = validateBlock(block,block,paths,true);
    assert.deepEqual(validated,block);
    const markup = renderToStaticMarkup(createElement(EditorialBlock,{block:validated}));
    assert.equal((markup.match(/<h2>/g) || []).length,block.sections!.length);
    const section = block.sections!.find(s => s.list)!;
    const tail = markup.slice(markup.indexOf('id="' + section.id + '"'));
    assert.ok(tail.indexOf("<ul>") >= 0 && tail.indexOf("</ul>") < tail.lastIndexOf("<p>"), id);
    const falsified = structuredClone(op);
    const wrong = falsified.content as unknown as BlockContent;
    wrong.sections!.find(s => s.list)!.list!.afterParagraphs = 1;
    assert.throws(()=>validateProjection(falsified,undefined,evidence,sources),/source field/);
    const legacy = structuredClone(block);
    delete legacy.sections!.find(s=>s.list)!.list!.afterParagraphs;
    const legacyHtml = renderToStaticMarkup(createElement(EditorialBlock,{block:legacy}));
    const legacyTail = legacyHtml.slice(legacyHtml.indexOf('id="' + section.id + '"'));
    assert.ok(legacyTail.indexOf("<ul>") > legacyTail.lastIndexOf("<p>"));
  }
  for (const id of ["page-039","page-040","page-041","page-044","page-045"]) {
    const op = projectArticleSource(id,"B20",evidence,sources,sentences);
    validateProjection(op,undefined,evidence,sources);
    const wrong = structuredClone(op);
    (wrong.content as unknown as BlockContent).contents![0].targetId="unverified-id";
    assert.throws(()=>validateProjection(wrong,undefined,evidence,sources),/source field/);
  }
  const table = projectSimpleSource("page-044","B22",evidence,sources,buttons,sentences);
  const block = table.content as unknown as BlockContent;
  const markup = renderToStaticMarkup(createElement(StructuredBlock,{block,blocks:[block]}));
  assert.match(markup,/<a[^>]+href="\/services\/carpet-cleaning\/?"[^>]*>carpet steam cleaning<\/a>/);
  const filters = projectArticleSource("page-046","B25",evidence,sources,sentences);
  validateProjection(filters,undefined,evidence,sources);
  const listing = (filters.content as unknown as BlockContent).listing!;
  assert.equal(listing.filters!.length,7);
  assert.ok(matchesListingFilter({serviceId:"carpet-cleaning",title:"",description:""},listing.filters![2]));
  assert.ok(matchesListingFilter({serviceId:"",title:"Moving truck",description:""},listing.filters![6]));
  listing.filters![0].label = "Altered supplier wording";
  assert.throws(()=>validateProjection(filters,undefined,evidence,sources),/source field/);
});
