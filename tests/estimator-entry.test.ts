import test from "node:test";
import assert from "node:assert/strict";
import {estimatorSelection,estimatorToken,storedEstimatorSelection} from "../src/lib/quote/estimator-selection";
import {estimatorDetails,calculateEstimate,pricing} from "../src/lib/quote/estimator";
import {emptyDetails} from "../src/lib/quote/schema";
const selected={...emptyDetails,serviceId:"end-of-lease-cleaning",property:"apartment",bedrooms:"2",bathrooms:"1",kitchens:"2",livingAreas:"3",furnished:"partly-furnished",condition:"needs-attention",extras:["carpets","other"],extraQuantities:{carpets:30},otherDescription:"  Exact other service\nSecond line  "};
test("estimator entry retains every selected value and discards untrusted prices",()=>{
 const entry=estimatorSelection(JSON.stringify({...selected,min_cents:1,price:"free"}));assert.ok(entry);assert.equal(entry.otherDescription,selected.otherDescription);assert.deepEqual(entry.extraQuantities,{carpets:30});assert.equal(entry.kitchens,"2");assert.equal(entry.livingAreas,"3");assert.equal("min_cents" in entry,false);
 for(const raw of ["{","x".repeat(4001),JSON.stringify({...selected,serviceId:"other"}),JSON.stringify({...selected,extras:["invented"]}),JSON.stringify({...selected,extraQuantities:{carpets:31}}),JSON.stringify({...selected,otherDescription:"x".repeat(501)})])assert.equal(estimatorSelection(raw),undefined);
 assert.equal(estimatorToken(JSON.stringify(selected)),undefined);assert.equal(estimatorToken("a".repeat(64)),"a".repeat(64));
});
test("opaque selections reject expired, future, missing or inaccessible browser storage",t=>{
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,"sessionStorage"),items=new Map<string,string>();
 Object.defineProperty(globalThis,"sessionStorage",{configurable:true,value:{getItem:(key:string)=>items.get(key)||null}});
 t.after(()=>{if(descriptor)Object.defineProperty(globalThis,"sessionStorage",descriptor);else Reflect.deleteProperty(globalThis,"sessionStorage");});
 const token="b".repeat(64);assert.equal(storedEstimatorSelection(token),undefined);
 items.set("ice-estimator-"+token,JSON.stringify({createdAt:Date.now(),details:selected}));assert.equal(storedEstimatorSelection(token)?.otherDescription,selected.otherDescription);
 for(const createdAt of [Date.now()-86400001,Date.now()+86400000]){items.set("ice-estimator-"+token,JSON.stringify({createdAt,details:selected}));assert.equal(storedEstimatorSelection(token),undefined);}
 Object.defineProperty(globalThis,"sessionStorage",{configurable:true,get(){throw Error("blocked");}});assert.equal(storedEstimatorSelection(token),undefined);
});
test("estimator enforces supported choices, quantity bounds and Australian service dates before calculating",()=>{
 const standard={...selected,kitchens:"1",livingAreas:"1",furnished:"unfurnished",condition:"standard"},now=new Date("2026-12-08T14:30:00Z");
 assert.throws(()=>estimatorDetails({...standard,bedrooms:"8"},now),/bedroom count/);
 assert.throws(()=>estimatorDetails({...standard,preferredDate:"2026-12-08",location:"Sydney NSW"},now),/upcoming date/);
 assert.equal(estimatorDetails({...standard,preferredDate:"2026-12-08",location:"Perth WA"},now).preferredDate,"2026-12-08");
 assert.throws(()=>estimatorDetails({...standard,extraQuantities:{carpets:0}},now),/quantities/);
 assert.throws(()=>calculateEstimate(standard,now,{...pricing,complete:false}),/temporarily unavailable/);
});
