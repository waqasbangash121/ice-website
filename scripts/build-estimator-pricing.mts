/** Export only complete, source-bound base packages and explicit service line prices. */
import assert from "node:assert/strict";
import {readFile,writeFile,readdir} from "node:fs/promises";
import {createHash} from "node:crypto";
import {calculateEstimate,wireExtras,type PricingData,type Estimate,type PriceLine} from "../src/lib/quote/estimator";
import {emptyDetails,extraOptions,type QuoteDetails} from "../src/lib/quote/schema";
import {serviceDate} from "../src/lib/quote/service-date";
const partial=process.argv.includes("--check-cache"),directory=".data/h03/reference-pricing";
type Row={kind:string;key:string;referenceToday?:string;input:Record<string,string|string[]>;response:{success:boolean;httpStatus?:number;data:Record<string,unknown>}};
let capture:{complete:boolean;leadRequests:number;version:string;referenceToday:string;reference:string;observedUTC:string;cases:Row[];counts:Record<string,number>},bytes:Buffer;
if(partial){
 const today=serviceDate(),rows:Row[]=[];
 for(const name of await readdir(directory)){if(!/^[a-f0-9]{64}\.json$/.test(name))continue;const row=JSON.parse(await readFile(directory+"/"+name,"utf8")) as Row;if(row.input.preferred_date&&row.referenceToday!==today)continue;if(!row.response.success&&!["date","edge"].includes(row.kind))continue;rows.push({...row,key:name.slice(0,-5)});}
 const versions=new Set(rows.filter(r=>r.response.success).map(r=>r.response.data.pricing_version as string));assert.equal(versions.size,1);
 capture={complete:false,leadRequests:0,version:[...versions][0],referenceToday:today,reference:"https://www.instantcleaningexperts.com.au/property-handover-cleaning/",observedUTC:new Date().toISOString(),cases:rows,counts:{}};bytes=Buffer.from(JSON.stringify(capture));
}else{bytes=await readFile(directory+"/capture.json");capture=JSON.parse(bytes.toString());assert.equal(capture.complete,true);}
assert.equal(capture.leadRequests,0);assert.ok(capture.version);
const rows=capture.cases,valid=rows.filter(r=>r.response.success),priced=["carpet_steam","external_windows","blinds","full_wall_washing","balcony_veranda","dishwasher","fridge"];
function output(row:Row):Omit<Estimate,"version">{
 assert.equal(row.response.success,true);const d=row.response.data;assert.equal(d.pricing_version,capture.version);assert.equal(d.currency,"AUD");assert.equal(d.tax_basis,"excluding GST");assert.equal(typeof d.tailored,"boolean");assert.ok(Array.isArray(d.lines));assert.ok(Array.isArray(d.separately_quoted));
 const returned=d.input as Record<string,unknown>;for(const field of ["bedrooms","bathrooms","kitchens","lounges","property_type","furnished","condition"])assert.equal(String(returned[field]),String(row.input[field]),row.key+":"+field);
 if(!d.tailored){assert.ok(Number.isSafeInteger(d.min_cents));assert.ok(Number.isSafeInteger(d.max_cents));assert.ok((d.min_cents as number)<=(d.max_cents as number));}else{assert.equal(d.min_cents,null);assert.equal(d.max_cents,null);}
 return{tailored:d.tailored as boolean,min_cents:d.min_cents as number|null,max_cents:d.max_cents as number|null,lines:d.lines as PriceLine[],separately_quoted:d.separately_quoted as string[],priority:d.priority as boolean};
}
const data=new Map(valid.map(row=>[row.key,output(row)])),rules:PricingData={schema:1,complete:true,version:capture.version,matrix:{},extras:{},separate:{},branches:{},priority:null};
const baseEvidence:Record<string,{observation:string;line:number|null}>={},quantityEvidence:Record<string,{observation:string;line:number}>={},labels:Record<string,string>={};
for(const r of valid){
 const selected=(r.input["extras[]"]||[]) as string[],d=data.get(r.key)!;
 if(selected.length===1&&priced.includes(selected[0])){const units=d.lines.filter(l=>l.unit);assert.equal(units.length,1);const wire=selected[0];if(labels[wire])assert.equal(labels[wire],units[0].label);labels[wire]=units[0].label;}
}
assert.equal(Object.keys(labels).length,7);assert.equal(new Set(Object.values(labels)).size,7);
for(const r of valid){
 const i=r.input,d=data.get(r.key)!,studio=i.property_type==="studio",selected=(i["extras[]"]||[]) as string[];
 const eligible=["apartment","house","townhouse","other","studio"].includes(i.property_type as string)&&["well_maintained","standard"].includes(i.condition as string)&&i.furnished==="no"&&i.kitchens==="1"&&i.lounges===(studio?"0":"1")&&(studio?i.bedrooms==="0":/^[1-7]$/.test(i.bedrooms as string))&&/^[1-5]$/.test(i.bathrooms as string);
 const index=d.lines.findIndex(line=>line.label.endsWith("standard end-of-lease clean"));
 if(eligible&&(index>=0||d.tailored&&selected.every(wire=>priced.includes(wire)))){
  const line=index>=0?d.lines[index]:null,key=[i.bedrooms,i.bathrooms,i.property_type,i.condition].join("|"),base={tailored:!line,min_cents:line?.min_cents??null,max_cents:line?.max_cents??null,lines:line?[line]:[],separately_quoted:[],priority:false};
  if(rules.matrix[key])assert.deepEqual(rules.matrix[key],base,"Inconsistent base observation "+key);else{rules.matrix[key]=base;baseEvidence[key]={observation:r.key,line:line?index:null};}
 }
 for(const [wire,label]of Object.entries(labels)){
  const index=d.lines.findIndex(line=>line.label===label);if(index<0)continue;const line=d.lines[index],q=line.quantity;assert.ok(Number.isInteger(q)&&q>=1&&q<=30);assert.equal(Number(i["quantity["+wire+"]"]),q);assert.ok(Number.isSafeInteger(line.min_cents)&&Number.isSafeInteger(line.max_cents));
  const value={min_cents:line.min_cents,max_cents:line.max_cents,lines:[line],separately_quoted:[]};rules.extras[wire]||={};
  if(rules.extras[wire][String(q)])assert.deepEqual(rules.extras[wire][String(q)],value,"Inconsistent service contribution "+wire+":"+q);else{rules.extras[wire][String(q)]=value;quantityEvidence[wire+"|"+q]={observation:r.key,line:index};}
 }
}
const quantityPairs=Object.keys(quantityEvidence).length,matrixContexts=Object.keys(rules.matrix).length;
if(!partial){assert.equal(matrixContexts,290);assert.equal(quantityPairs,210);for(const wire of priced)assert.equal(Object.keys(rules.extras[wire]).length,30);}
for(const r of valid.filter(r=>r.kind==="separate")){const wire=(r.input["extras[]"] as string[])[0],d=data.get(r.key)!;assert.ok(d.separately_quoted.length);rules.separate[wire]=d.separately_quoted;}
assert.equal(Object.keys(rules.separate).length,5);
for(const r of valid.filter(r=>r.kind==="tailored")){const i=r.input,field=i.furnished!=="no"?"furnished":i.condition!=="standard"?"condition":i.kitchens!=="1"?"kitchens":"lounges",d=data.get(r.key)!;rules.branches[[i.property_type,field,i[field]].join("|")]=d;if(field!=="lounges"||i.property_type!=="studio")assert.equal(d.tailored,true);}
const today=capture.referenceToday,dateRow=valid.find(r=>r.kind==="date"&&r.input.preferred_date===today)!;assert.ok(dateRow);const priority=data.get(dateRow.key)!.lines.filter(l=>l.label.startsWith("Priority request:"));assert.equal(priority.length,1);rules.priority={min_cents:priority[0].min_cents,max_cents:priority[0].max_cents,lines:priority};
const inverse=Object.fromEntries(Object.entries(wireExtras).map(([local,wire])=>[wire,local]));
function detailsOf(r:Row):QuoteDetails{const i=r.input,extras=((i["extras[]"]||[]) as string[]).map(e=>inverse[e]);return{...emptyDetails,frequency:"one-off",serviceId:"end-of-lease-cleaning",location:"Sydney, 2000, NSW",property:i.property_type as string,bedrooms:i.bedrooms as string,bathrooms:i.bathrooms as string,kitchens:i.kitchens as string,livingAreas:i.lounges as string,furnished:({no:"unfurnished",yes:"furnished",partial:"partly-furnished"} as Record<string,string>)[i.furnished as string],condition:({well_maintained:"mostly-clean",standard:"standard",heavily_soiled:"needs-attention",unsure:"unsure"} as Record<string,string>)[i.condition as string],preferredDate:i.preferred_date as string,extras,extraQuantities:Object.fromEntries(extras.filter(e=>extraOptions.some(o=>o.value===e&&o.quantity)).map(e=>[e,Number(i["quantity["+wireExtras[e]+"]"])])),otherDescription:i.other_services as string||"",requirements:""};}
let compared=0,validationEdges=0;
const canonicalLines=(lines:PriceLine[])=>[...lines].sort((a,b)=>a.label.localeCompare(b.label)||a.quantity-b.quantity);
for(const r of rows){
 if(!r.response.success){assert.ok(["date","edge"].includes(r.kind));assert.throws(()=>calculateEstimate(detailsOf(r),new Date(today+"T02:00:00Z"),rules));validationEdges++;continue;}
 const expected=data.get(r.key)!,actual=calculateEstimate(detailsOf(r),new Date(today+"T02:00:00Z"),rules);
 for(const field of ["tailored","min_cents","max_cents","priority"] as const)assert.equal(actual[field],expected[field],r.key+":"+field);
 assert.deepEqual(canonicalLines(actual.lines),canonicalLines(expected.lines),r.key+":line items");assert.deepEqual([...actual.separately_quoted].sort(),[...expected.separately_quoted].sort(),r.key+":unpriced services");compared++;
}
const expectedPage015:Record<string,[number,number]>={"0|1|studio|standard":[36500,42500],"1|1|apartment|standard":[39500,44500],"2|1|apartment|standard":[43500,49500],"2|2|apartment|standard":[47500,51500],"3|1|apartment|standard":[49500,57500],"3|2|house|standard":[56500,62500],"4|2|house|standard":[72500,79500]};
for(const [key,range]of Object.entries(expectedPage015)){const base=rules.matrix[key];assert.ok(base,key);assert.deepEqual([base.min_cents,base.max_cents],range,"Page 015 mismatch: "+key);}
const report={reference:capture.reference,version:capture.version,observedUTC:capture.observedUTC,captureSha256:createHash("sha256").update(bytes).digest("hex"),matrixContexts,quantityPairs,successfulComparisons:compared,validationEdges,page015RangesMatch:true,fourBedroomExampleBathroomCount:2,method:"Explicit base classifications and per-service price lines; no missing monetary values inferred",serviceTimezone:"Australian state service timezone; Sydney by default",leadRequests:0,complete:!partial};
if(partial){await writeFile("docs/h03/pricing-partial-verification.json",JSON.stringify({...report,publicationEnabled:false},null,2)+"\n");console.log(JSON.stringify(report));}
else{assert.ok(!JSON.stringify(rules).includes("Reference verification only"));await writeFile("src/data/estimator-pricing.json",JSON.stringify({...rules,provenance:report},null,2)+"\n");await writeFile("docs/h03/pricing-verification.json",JSON.stringify({...report,baseEvidence,quantityEvidence},null,2)+"\n");console.log(JSON.stringify(report));}
