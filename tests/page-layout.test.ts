import test from "node:test";import assert from "node:assert/strict";
import {seedCompositions} from "../src/lib/blocks/seeds";
import {applyCompositionCommand} from "../src/lib/blocks/commands";
import {slotsFor} from '../src/lib/blocks/schema';
import type {CompositionStore} from "../src/lib/blocks/schema";
const services=[{draft:{id:"end-of-lease-cleaning"},published:{id:"end-of-lease-cleaning"}}];
function run(store:CompositionStore,kind:"pages"|"templates",id:string,action:string,content?:unknown,template?:string,version?:number){const f=new FormData();f.set("action",action);f.set("newId",id);f.set("version",String(version??store[kind][id]?.version??0));f.set("owner","Private QA");f.set("source","Synthetic layout verification");if(content)f.set("content",JSON.stringify(content));if(template)f.set("template",template);return applyCompositionCommand(store,kind,action==="create"?"new":id,f,"Private QA",services);}
test("versioned layout conversion preserves identities/publication and matching refs; stale saves and workflow bypass fail",()=>{
 const s=seedCompositions(),before=structuredClone(s.pages["lease-national"]),blocks=structuredClone(s.blocks);
 const layout={id:"qa-source-layout",name:"Source layout",description:"Synthetic variant",referenceId:"A03",placements:slotsFor('A03').map((p,i)=>({...p,id:'source-'+i}))};
 run(s,"templates",layout.id,"create",layout);
 s.pages["lease-national"].status="approved";s.pages["lease-national"].approvedDependencies="old";
 run(s,"pages","lease-national","change-template",undefined,layout.id);
 const r=s.pages["lease-national"];assert.equal(r.draft.id,before.draft.id);assert.equal(r.draft.path,before.draft.path);assert.equal(r.draft.serviceId,before.draft.serviceId);assert.deepEqual(r.published,before.published);assert.equal(r.publishedRevision,before.publishedRevision);assert.deepEqual(s.blocks,blocks);assert.equal(r.status,"draft");assert.equal(r.approvedDependencies,undefined);assert.equal(r.draft.placements[0].ref,before.draft.placements.find(p=>p.type==="B01")?.ref);assert.equal(r.history.at(-1)?.action,"change-template");
 assert.throws(()=>run(s,"pages","lease-national","change-template",undefined,"A03",before.version),/another tab/);
 assert.throws(()=>run(s,"pages","lease-national","publish"),/workflow transition/);
 assert.throws(()=>run(s,"pages","lease-national","change-template",undefined,"A06"),/context/);
 assert.throws(()=>run(s,"pages","lease-national","change-template",undefined,"A12"),/article route/);
 assert.throws(()=>run(s,"pages","lease-national","change-template",undefined,"homepage-layout"),/reserved/);
});
test("source pricing and reserved quote drafts can be initialized without publishing their templates or URLs",()=>{
 const s=seedCompositions();
 for(const [id,template,path]of [["qa-prices","A07","/services/end-of-lease-cleaning/prices"],["qa-quote","A17","/get-a-free-quote"]]){
  const page={id,template,path,serviceId:template==="A07"?"end-of-lease-cleaning":"",title:"Synthetic source draft",description:"Synthetic draft initialization",intent:"Private only",placements:[]};
  run(s,"pages",id,"create",page);assert.equal(s.pages[id].publishedRevision,0);assert.ok(s.pages[id].draft.placements.some(p=>p.enabled&&!p.ref));assert.throws(()=>run(s,"pages",id,"approve"),/workflow transition/);
 }
 assert.throws(()=>run(s,"pages","qa-duplicate","create",{id:"qa-duplicate",template:"A17",path:"/get-a-free-quote",serviceId:"",title:"Duplicate",description:"Duplicate",intent:"Duplicate"}),/reserved by another/);
 assert.throws(()=>run(s,"pages","qa-forbidden","create",{id:"qa-forbidden",template:"A17",path:"/admin/unsafe",serviceId:"",title:"Unsafe",description:"Unsafe",intent:"Unsafe"}),/unused public URL/);
});
