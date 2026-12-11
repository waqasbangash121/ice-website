import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LocationPage } from "../src/components/content/location-page";
import { defaultFinder,findLocalities,validateFinder } from "../src/lib/geography/model";
import { ensureLocationPages } from "../src/lib/blocks/location-seed";
import { ensureServicesDirectory } from "../src/lib/blocks/services-directory-seed";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { validateBlock,validatePage } from "../src/lib/blocks/schema";
const entries=[{id:"stable-a",name:"Sydney",state:"NSW",postcodes:["2000"],path:"/locations/nsw/suburbs/sydney",label:"Sydney NSW 2000"},{id:"stable-b",name:"Sydney East",state:"NSW",postcodes:["2000"],path:"/locations/nsw/suburbs/sydney-east",label:"Sydney East NSW 2000"}];
test("finder matches locality attributes and preserves IDs sharing a postcode",()=>{
  for(const query of ["Sydney NSW 2000","sydney 2000","SYDNEY, NSW","Sydney"])assert.ok(findLocalities(entries,query).some(entry=>entry.id==="stable-a"));
  assert.equal(findLocalities(entries,"2000").length,2);assert.equal(findLocalities(entries,"200").length,0);
  assert.deepEqual(findLocalities(entries,"unknown"),[]);assert.deepEqual(findLocalities(entries," "),[]);assert.deepEqual(findLocalities(entries,"x".repeat(121)),[]);
  assert.deepEqual(validateFinder(defaultFinder),defaultFinder);assert.throws(()=>validateFinder({...defaultFinder,button:""}));
});
test("location initialization is additive, validated and replay-safe",()=>{
  const store=ensureServicesDirectory(seedCompositions());const before=structuredClone(store);ensureLocationPages(store);
  for(const kind of ["blocks","pages","templates"] as const)for(const [id,value]of Object.entries(before[kind]))assert.deepEqual(store[kind][id],value);
  const snapshot=JSON.stringify(store);ensureLocationPages(store);assert.equal(JSON.stringify(store),snapshot);
  for(const id of ["locations-directory","locations-nsw","locations-sydney"]){const page=store.pages[id].draft;assert.deepEqual(validatePage(page,page,store.blocks,store.templates),page);for(const slot of page.placements){const block=store.blocks[slot.ref].draft;assert.deepEqual(validateBlock(block,block),block);}}
  assert.equal(store.pages["locations-sydney"].draft.localityId,"planning-sydney-nsw");
});

test("the public Locations finder renders the Sydney helper link target on its section", () => {
  const store = ensureLocationPages(ensureServicesDirectory(seedCompositions()));
  const page = store.pages["locations-directory"].published;
  const blocks = page.placements.filter(slot => slot.enabled).map(slot => store.blocks[slot.ref].published);
  const html = renderToStaticMarkup(createElement(LocationPage, { page, blocks, services: [], publicSeo: true }));

  assert.equal((html.match(/\bid="block-b04"/g) ?? []).length, 1);
  assert.match(html, /<section[^>]+id="block-b04"[^>]*>(?:(?!<\/section>)[\s\S])*<form\b/);
});
