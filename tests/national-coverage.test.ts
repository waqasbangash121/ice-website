import test from "node:test";import assert from "node:assert/strict";
import data from "../src/data/national-coverage.json";
import {coverageMatches,coverageSelection,coverageSelectionByLabel,coverageProvenance} from "../src/lib/geography/national-coverage";
import {coverageLabel,coverageText,validateCoverageCopy,defaultCoverageCopy} from "../src/lib/geography/coverage-model";
import {quoteHref} from "../src/components/quote/quote-link";
test("all original national coverage rows remain searchable without geographic identity creation",()=>{
 assert.deepEqual({...coverageProvenance,sourceSha256:"",csvSha256:""},{sourceSha256:"",csvSha256:"",rows:15648,yes:4017,ask:11631});
 for(const r of data.rows){const row=coverageSelection(r[8]);assert.ok(row);assert.equal(row.suburb,r[0]);assert.equal(row.postcode,r[1]);assert.equal(row.result,r[6]);assert.equal(row.cityPage,r[7]);assert.equal(row.localityId,r[9]);}
 const s=coverageMatches("Sydney 2000 NSW").find(r=>r.suburb==="Sydney");assert.equal(s?.localityId,"planning-sydney-nsw");assert.equal(coverageSelectionByLabel("Sydney, 2000, NSW")?.localityId,"planning-sydney-nsw");assert.equal(coverageSelectionByLabel("Parramatta, 2150, NSW")?.localityId,"");
 assert.ok(coverageMatches("0800").every(r=>r.postcode==="0800"));assert.ok(coverageMatches("0800").length);
 assert.equal(data.rows.filter(r=>r[9]).length,1);
});
test("suggestions normalize case and whitespace, distinguish states and reject short or invalid input",()=>{
 assert.deepEqual(coverageMatches("  parramatta, 2150 nsw "),coverageMatches("PARRAMATTA 2150 NSW"));
 assert.equal(coverageMatches("Parramatta 2150 NSW")[0]?.suburb,"Parramatta");
 assert.ok(new Set(coverageMatches("Richmond").map(r=>r.state)).size>1);
 for(const q of ["","a","2","215","21500","x".repeat(121),"ab\u0000cd"])assert.deepEqual(coverageMatches(q),[]);
 assert.ok(coverageMatches("zzzzzz").length===0);assert.equal(coverageSelection("2000"),null);
});
test("checker copy and quote handoff retain source wording and exact selected postcode/state",()=>{
 const copy={...defaultCoverageCopy,coveredHeading:"  [Suburb], [Postcode], [State]  "};assert.equal(validateCoverageCopy(copy).coveredHeading,copy.coveredHeading);
 const row=coverageMatches("Parramatta 2150 NSW")[0];assert.ok(row);assert.equal(coverageLabel(row),"Parramatta, 2150, NSW");assert.equal(coverageText(copy.coveredHeading,row,""),"  Parramatta, 2150, NSW  ");
 const url=new URL(quoteHref({coverageId:row.id,serviceId:"end-of-lease-cleaning",sourcePath:"/services/end-of-lease-cleaning"}),"http://example.test");assert.equal(url.searchParams.get("coverage"),row.id);assert.equal(url.searchParams.get("service"),"end-of-lease-cleaning");
 assert.throws(()=>validateCoverageCopy({...copy,schema:2}));assert.throws(()=>validateCoverageCopy({...copy,askText:""}));
});
