import test from "node:test";import assert from "node:assert/strict";
import {emptyDetails,extraOptions,editableQuoteDetails} from "../src/lib/quote/schema";import {validateDetails} from "../src/lib/quote/validation";import {serviceDate,serviceTimezone} from "../src/lib/quote/service-date";
test("new quantity selections round-trip without changing the shape of older quote drafts",()=>{
 const old={...emptyDetails,serviceId:"end-of-lease-cleaning",location:"Parramatta, 2150, NSW",property:"apartment",bedrooms:"2",bathrooms:"1",furnished:"unfurnished",condition:"standard",extras:["carpets"]};assert.deepEqual(validateDetails(old).details,old);
 const next={...old,kitchens:"2",livingAreas:"3",extraQuantities:{carpets:4,windows:3,blinds:2,walls:5,balcony:1,dishwasher:2,fridge:1},extras:extraOptions.map(e=>e.value),otherDescription:"  Exact other-service details\nSecond line  ",requirements:"  Notes\nLine two  ",condition:"mostly-clean"};
 const valid=validateDetails(next,true);assert.deepEqual(valid.errors,{});assert.deepEqual(valid.details,next);assert.equal(JSON.stringify(valid.details).includes("min_cents"),false);
 for(const q of [0,31,1.5,"2",NaN])assert.ok(validateDetails({...next,extraQuantities:{carpets:q}}).errors.extraQuantities);
 assert.ok(validateDetails({...next,extraQuantities:{injected:2}}).errors.extraQuantities);
 assert.ok(validateDetails({...next,kitchens:"4"}).errors.kitchens);
 assert.ok(validateDetails({...next,otherDescription:"x".repeat(501)}).errors.otherDescription);
});
test("studio normalization and service switching preserve existing semantics and clear irrelevant new fields",()=>{
 const x={...emptyDetails,serviceId:"end-of-lease-cleaning",property:"studio",bedrooms:"3",livingAreas:"1",kitchens:"1",extraQuantities:{carpets:2},extras:["carpets"]};
 const studio=validateDetails(x).details;assert.equal(studio.bedrooms,"0");assert.equal(studio.livingAreas,"0");
 const other=validateDetails({...x,serviceId:"house-cleaning"}).details;assert.equal(other.kitchens,undefined);assert.equal(other.livingAreas,undefined);assert.equal(other.extraQuantities,undefined);
});
test("service dates use Australian state zones rather than the host clock zone",()=>{
 const now=new Date("2026-12-08T14:30:00Z");assert.equal(serviceDate(now,"Sydney NSW 2000"),"2026-12-09");assert.equal(serviceDate(now,"Perth, 6000, WA"),"2026-12-08");assert.equal(serviceTimezone("Adelaide SA 5000"),"Australia/Adelaide");assert.equal(serviceTimezone(),"Australia/Sydney");
});

test("older editable drafts gain defaults without mutating their saved payload",()=>{
 const old={...emptyDetails,serviceId:"end-of-lease-cleaning",extras:["carpets"]},before=structuredClone(old),next=editableQuoteDetails(old);
 assert.deepEqual(old,before);assert.equal(next.kitchens,"1");assert.equal(next.livingAreas,"1");assert.deepEqual(next.extraQuantities,{carpets:1});assert.notEqual(next.extras,old.extras);
 assert.equal(editableQuoteDetails({...old,property:"studio",bedrooms:"0"}).livingAreas,"0");assert.equal(editableQuoteDetails({...old,property:"studio",bedrooms:"3"}).bedrooms,"0");
});
