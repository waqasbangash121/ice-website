import test from "node:test";import assert from "node:assert/strict";import {previewTargets,privatePreviewHref} from "../src/lib/blocks/private-preview";
test("authenticated preview target resolution retains query/hash and same-page state without changing public source URLs",()=>{
 const targets=previewTargets([{id:"locations-directory",path:"/locations"},{id:"quote",path:"/get-a-free-quote"},{id:"sydney",path:"/locations/nsw/suburbs/sydney"}]);
 assert.equal(privatePreviewHref("/locations/#block-b04","/locations/nsw/suburbs/sydney",targets,"http://localhost:4000"),"/admin/preview/locations-directory#block-b04");
 assert.equal(privatePreviewHref("/get-a-free-quote/?service=end-of-lease-cleaning&coverage=row#location","/locations",targets,"http://localhost:4000"),"/admin/preview/quote?service=end-of-lease-cleaning&coverage=row#location");
 assert.equal(privatePreviewHref("/locations/#block-b04","/locations",targets,"http://localhost:4000"),"#block-b04");
 for(const href of ["https://external.example/locations/","/api/private","/admin/private","/unowned"])assert.equal(privatePreviewHref(href,"/",targets,"http://localhost:4000"),null);
});
test("ambiguous canonical owners cannot route staff into an arbitrary draft",()=>{
 const targets=previewTargets([{id:"old",path:"/locations/nsw/suburbs/sydney"},{id:"new",path:"/locations/nsw/regions/sydney"}]);assert.deepEqual(targets,{});assert.equal(privatePreviewHref("/locations/nsw/regions/sydney/","/",targets,"http://localhost:4000"),null);
});
