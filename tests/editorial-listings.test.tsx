import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { ensureEditorialListings } from "../src/lib/blocks/editorial-listing-seed";
import { defaultListing,validateListing } from "../src/lib/blocks/listing";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { knownLinks,validateBlock,validatePage } from "../src/lib/blocks/schema";
import { ArticleResults } from "../src/components/content/article-results";
test("listing initialization preserves originals and handles new service listings",()=>{
 const store=seedCompositions();const before=structuredClone(store);const services=[{id:"house-cleaning",slug:"house-cleaning"}];ensureEditorialListings(store,services);
 for(const key of ["blocks","pages","templates"]as const)for(const[id,value]of Object.entries(before[key]))assert.deepEqual(store[key][id],value);
 const snapshot=JSON.stringify(store);ensureEditorialListings(store,services);assert.equal(JSON.stringify(store),snapshot);
 for(const id of ["guides-index","blog-index","guides-index-house-cleaning"]){const page=store.pages[id].draft;assert.deepEqual(validatePage(page,page,store.blocks,store.templates),page);for(const slot of page.placements){const block=store.blocks[slot.ref].draft;assert.deepEqual(validateBlock(block,block,[...knownLinks,"/guides","/blog"]),block);}}
 assert.equal(store.pages["guides-index-house-cleaning"].draft.serviceId,"");
 assert.equal(store.pages["guides-index-house-cleaning"].draft.listingServiceId,"house-cleaning");
 assert.throws(()=>validateListing({...defaultListing("guide"),clearLabel:""}));
});
test("results render authored copy, service names and fixed service scope",()=>{
 const articles=[{id:"one",path:"/guides/house-cleaning/one",title:"House article",description:"House details",serviceId:"house-cleaning",kind:"guide"as const,publishedOn:"2026-12-05"},{id:"two",path:"/guides/carpet-cleaning/two",title:"Carpet article",description:"Carpet details",serviceId:"carpet-cleaning",kind:"guide"as const,publishedOn:"2026-12-05"}];
 const copy={...defaultListing("guide"),searchLabel:"Find reading",emptyText:"No approved reading",clearLabel:"Reset reading"};
 const html=renderToStaticMarkup(<ArticleResults articles={articles} kind="guide" serviceId="house-cleaning" copy={copy} serviceNames={{"house-cleaning":"Home cleaning"}}/>);
 assert.match(html,/Find reading/);assert.match(html,/Reset reading/);assert.match(html,/Home cleaning/);assert.ok(!html.includes("Carpet article"));
 assert.match(renderToStaticMarkup(<ArticleResults articles={[]} kind="guide" copy={copy}/>),/No approved reading/);
});
