/** Offline H00.4 publication-target guard probes; no workspace or network calls. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateBlock, type BlockContent } from "../src/lib/blocks/schema";
const routes = JSON.parse(await readFile("docs/handoff-inventory/public-route-eligibility.json","utf8")) as {path:string}[];
const paths=routes.map(r=>r.path);
const block:BlockContent={id:"conflict-probe",type:"B16",title:"Source links",eyebrow:"",body:"",items:[],links:[{label:"Read the Privacy Policy",href:"/privacy-policy"}]};
const original=structuredClone(block);
assert.throws(()=>validateBlock(block,block,paths,true),/existing published page/);
assert.throws(()=>validateBlock({...block,links:[{label:"Read the Privacy Policy",href:"/privacy-policy/"}]},block,paths,true),/existing published page/);
assert.deepEqual(block,original);
const existing={...block,links:[{label:"Explore services",href:"/services"}]};
assert.equal(validateBlock(existing,existing,paths,true).links[0].href,"/services");
assert.throws(()=>validateBlock({...existing,links:[{label:"Explore services",href:"/services/"}]},existing,paths,true),/existing published page/);
console.log("PASS: incomplete draft still rejects future destinations and literal trailing-slash paths; existing published path passes; probe source unchanged.");
