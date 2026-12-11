import {createHash} from "node:crypto";
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {loadHandoffEvidence} from './handoff-evidence.mjs';
import {sourceValue,pointerValue} from '../src/lib/blocks/handoff-evidence';
import {validateBlock,type BlockContent} from '../src/lib/blocks/schema';
import {type AuthoredGroup} from '../src/lib/blocks/authored';
import {planHandoffImport,importBaseline,importHash,type ImportOperation,type HandoffImport} from '../src/lib/blocks/handoff-import';
import {sourceHref} from '../src/lib/blocks/handoff-evidence';
import {seedCompositions} from '../src/lib/blocks/seeds';
import {renderToStaticMarkup} from 'react-dom/server';import {createElement} from 'react';import {AuthoredBlock} from '../src/components/content/authored-block';
import type { ImportEvidence } from '../src/lib/blocks/handoff-evidence';
import { pathToFileURL } from 'node:url';

export async function projectAuthoredBlocks(evidence: ImportEvidence, sources: ReadonlyMap<string, Uint8Array>, items?: ReadonlySet<string>) {
const operations:ImportOperation[]=[];
const buttons=JSON.parse(await readFile('docs/handoff-conflicts/button-link-joins.json','utf8')) as {item_id:string;block:string;field:string;label:string;destinations:string[]}[];
const sentences=JSON.parse(await readFile('docs/handoff-conflicts/sentence-link-joins.json','utf8')) as {row_id:string;item_id:string;block:string;field:string;anchor:string;destination:string}[];
const checks=[];const held=[];const keys=[...new Set(evidence.fields.filter(f=>["B03","B05","B07","B08","B15","B16","B18","B24","B26","B36","B38","B40"].includes(f.block)&&!/:sentence-|:button-/.test(f.id)).map(f=>`${f.itemId}:${f.block}`))];
const destination=(raw:string)=>{const block=raw.match(/^#(B\d{2})(?: \([^\r\n]*\))?$/);if(block)return '#block-'+block[1].toLowerCase();const fragment=raw.match(/^(#[a-z][a-z0-9-]*)(?: \([^\r\n]*\))?$/);return fragment?fragment[1]:raw;};
for(const key of keys){
 if(items && !items.has(key.split(":")[0])) continue;
 const [itemId,type]=key.split(':');const fields=evidence.fields.filter(f=>`${f.itemId}:${f.block}`===key&&!/:sentence-|:button-/.test(f.id)).sort((a,b)=>a.source.start-b.source.start);
 const holds=evidence.holds.filter(h=>h.itemId===itemId&&h.block===type);if(holds.length){held.push({itemId,type,holdIds:holds.map(h=>h.id),disposition:'retain exact source privately; whole block disabled by existing importer'});continue;}
 const block:BlockContent={id:`source-${itemId}-${type.toLowerCase()}`,type:type as BlockContent['type'],title:'',eyebrow:'',body:'',items:[],links:[],authored:{schema:1,groups:[]}};
 const mappings:{fieldId:string;pointer:string}[]=[];let active:AuthoredGroup|undefined;
 const group=(id:string)=>{let g=block.authored!.groups.find(g=>g.id===id);if(!g){g={id,title:'',introduction:'',items:[]};block.authored!.groups.push(g);}return g;};
 const item=(g:AuthoredGroup,id:string)=>{let it=g.items.find(i=>i.id===id);if(!it){it={id,title:'',text:'',serviceId:'',links:[]};g.items.push(it);}return it;};
 for(const field of fields){const label=field.id.slice(key.length+1),value=sourceValue(field,sources);assert.equal(typeof value,'string');let pointer='';const copy=value as string;
  if(label==='Heading'){block.title=copy;pointer='/title';}
  else if(['Introduction','Introductory line','Pricing summary','Reassurance summary','Method paragraph'].includes(label)){block.body=copy;pointer='/body';}
  else if(label==='Policy link label'){const g=group('policy-links'),it=item(g,'policy-helper');it.helper=copy;pointer=`/authored/groups/${block.authored!.groups.indexOf(g)}/items/0/helper`;}
  else if(/^Step \d+ explanation$/.test(label)){const g=group('steps'),it=item(g,'step-'+label.match(/\d+/)![0]);it.text=copy;pointer=`/authored/groups/${block.authored!.groups.indexOf(g)}/items/${g.items.indexOf(it)}/text`;}
  else if(/^Source(?: \d+)? annotation$/.test(label)){const g=group('annotations'),it=item(g,'source-'+(label.match(/\d+/)?.[0]||'one'));it.text=copy;pointer=`/authored/groups/${block.authored!.groups.indexOf(g)}/items/${g.items.indexOf(it)}/text`;}
  else if(label==='Qualifier'){block.note=copy;pointer='/note';}
  else if(/^Group \d+ label$/.test(label)){active=group('group-'+label.match(/\d+/)![0]);active.title=copy;pointer=`/authored/groups/${block.authored!.groups.indexOf(active)}/title`;}
  else if(/^Section \d+ (heading|introductory line)$/.test(label)){const g=group('section-'+label.match(/\d+/)![0]);const property=label.endsWith('heading')?'title':'introduction';g[property]=copy;pointer=`/authored/groups/${block.authored!.groups.indexOf(g)}/${property}`;}
  else if(/^Group \d+ (name|description|link helper)$/.test(label)){const g=group('group-'+label.match(/\d+/)![0]),it=item(g,'item-'+g.id);const base=`/authored/groups/${block.authored!.groups.indexOf(g)}`;
   if(label.endsWith('name')){g.title=copy;pointer=base+'/title';}else{const property=label.endsWith('description')?'text':'helper';it[property]=copy;pointer=base+`/items/0/${property}`;}
  }else{
   const match=label.match(/^(Card|Extra|Suitability|Cost factor|Link|Pathway|Context|Result) (\d+) (title|summary|link label|label|description|explanation|anchor label|helper)$/)||label.match(/^(Question|Answer) (\d+)$/);assert.ok(match,`${key}: unsupported source field ${label}`);
   const family=['Question','Answer'].includes(match[1])?'faq':match[1].toLowerCase().replaceAll(' ','-');const g=family==='faq'?(active||group('questions')):group(family+'s');const it=item(g,`${family}-${match[2]}`);const base=`/authored/groups/${block.authored!.groups.indexOf(g)}/items/${g.items.indexOf(it)}`;const part=match[3]|| (match[1]==='Question'?'title':'text');
   if(['link label','anchor label'].includes(part)||family==='pathway'&&part==='label'){it.links[0]||={label:'',href:'',summary:''};it.links[0].label=copy;pointer=base+'/links/0/label';}
   else{const property=['title','label'].includes(part)?'title':'text';it[property]=copy;pointer=base+'/'+property;}
  }
  mappings.push({fieldId:field.id,pointer});
 }
 for(const g of block.authored!.groups)for(const it of g.items)for(const link of it.links){const mapping=mappings.find(m=>pointerValue(block,m.pointer)===link.label&&m.pointer.endsWith('/links/0/label'));assert.ok(mapping);const button=buttons.find(b=>b.item_id===itemId&&b.block===type&&b.field===mapping.fieldId.slice(key.length+1)&&b.label===link.label);assert.ok(button&&button.destinations.length===1,`${key}: exact destination required for ${link.label}`);link.href=destination(button.destinations[0]);}
 for(const mapping of mappings.filter(m=>m.pointer.endsWith('/helper'))){const copy=pointerValue(block,mapping.pointer) as string;const button=buttons.find(b=>b.item_id===itemId&&b.block===type&&b.field===mapping.fieldId.slice(key.length+1));if(!button)continue;
  const spans=button.destinations.length===1?[copy]:itemId==='page-038'&&button.field==='Group 2 link helper'?['Brisbane','Gold Coast','Sunshine Coast']:itemId==='page-038'&&button.field==='Group 3 link helper'?['Melbourne','Geelong']:itemId==='page-053'&&button.field==='Policy link label'?['Privacy Policy','full Terms']:[];assert.equal(spans.length,button.destinations.length,'Every multi-destination helper needs exact source spans.');
  block.inlineLinks||=[];spans.forEach((quote,i)=>{const start=copy.indexOf(quote);assert.ok(start>=0);block.inlineLinks!.push({field:mapping.pointer,start,end:start+quote.length,quote,href:destination(button.destinations[i])});});
 }
 const helperLinks=block.inlineLinks?.length||0;const sourceSpans:{index:number;fieldId:string;rowId:string;pointer:string;start:number}[]=[];
 for(const sentence of sentences.filter(s=>s.item_id===itemId&&s.block===type)){const mapping=mappings.find(m=>m.fieldId===`${key}:${sentence.field}`);if(!mapping)continue;const text=pointerValue(block,mapping.pointer) as string;const start=text.indexOf(sentence.anchor);assert.ok(start>=0,`${key}: exact source anchor is unavailable`);const end=start+sentence.anchor.length;if(mapping.pointer.endsWith("/links/0/label")){assert.equal(text,sentence.anchor);assert.equal(pointerValue(block,mapping.pointer.replace(/label$/,"href")),sentence.destination);continue;}block.inlineLinks||=[];if(block.inlineLinks.some(l=>l.field===mapping.pointer&&l.start===start&&l.end===end&&l.href===sentence.destination))continue;sourceSpans.push({index:block.inlineLinks.length,fieldId:mapping.fieldId,rowId:sentence.row_id,pointer:mapping.pointer,start});block.inlineLinks.push({field:mapping.pointer,start,end,quote:sentence.anchor,href:sentence.destination});}
 // Validate with declared future destinations only for this offline private projection.
 const paths=[...new Set([...Object.values(evidence.routes),...buttons.flatMap(b=>b.destinations).filter(h=>h.startsWith('/')&&!h.includes(' '))])];
 let valid:BlockContent;try{valid=validateBlock(block,block,paths,true);}catch(e){throw new Error(key+": "+String(e));}assert.deepEqual(valid,block);
 for(const mapping of mappings)assert.equal(pointerValue(valid,mapping.pointer),sourceValue(evidence.fields.find(f=>f.id===mapping.fieldId)!,sources));
 const projections:ImportOperation['projections']=[...mappings];
 for(const mapping of mappings.filter(m=>m.pointer.endsWith('/links/0/label'))){const field=evidence.fields.find(f=>f.labelFieldId===mapping.fieldId);assert.ok(field);projections.push({pointer:mapping.pointer.replace(/label$/,'href'),fieldId:field.id,transform:{kind:'source-href-v1',index:0}});}
 for(const [index,link] of (block.inlineLinks||[]).entries()){if(index>=helperLinks)continue;const mapping=mappings.find(m=>m.pointer===link.field)!;const field=evidence.fields.find(f=>f.labelFieldId===mapping.fieldId);assert.ok(field);const raw=sourceValue(field,sources) as string;const selected=raw.split(/\s*;\s*/).findIndex((_,n)=>sourceHref(raw,n)===link.href);assert.ok(selected>=0);projections.push({pointer:`/inlineLinks/${index}`,fieldId:mapping.fieldId,transform:{kind:'source-inline-v1',field:link.field,start:link.start,end:link.end,hrefFieldId:field.id,index:selected}});}
 for(const span of sourceSpans)projections.push({pointer:`/inlineLinks/${span.index}`,fieldId:span.fieldId,transform:{kind:'inline-link-v1',field:span.pointer,start:span.start,anchorFieldId:`${key}:${span.rowId}:anchor`,hrefFieldId:`${key}:${span.rowId}:href`}});
 operations.push({kind:'blocks',id:block.id,itemId,version:null,source:{...fields[0].source,start:0,end:sources.get(fields[0].source.path)!.length},content:valid as unknown as Record<string,unknown>,projections});
 const rendered=renderToStaticMarkup(createElement(AuthoredBlock,{block:valid,preview:true}));assert.ok(rendered.length>0);
 checks.push({itemId,type,sourceSha256:fields[0].source.sha256,exactFields:mappings.length,mappings,helperSentenceLinks:helperLinks,sourceSentenceLinks:sourceSpans.length,privateVariantValidated:true,activeApply:false});
}
return {operations, checks, held};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
const {evidence,sources}=await loadHandoffEvidence();
const {operations, checks, held}=await projectAuthoredBlocks(evidence,sources);
const capture=JSON.parse(await readFile('docs/handoff-inventory/capture.json','utf8'));const captured=await readFile(capture.private_snapshot_path);assert.equal(createHash('sha256').update(captured).digest('hex'),capture.private_snapshot_file_sha256);const snapshot=JSON.parse(captured.toString());const services=snapshot.services.map((s:{payload:{draft:{id:string;slug:string};published:{id:string;slug:string}}})=>({draft:s.payload.draft,published:s.payload.published}));const store=seedCompositions();
const batch:HandoffImport={schema:1,key:'h02-authored-source-verification',sourceVersion:'2026-12-05',futureTargets:Object.entries(evidence.routes).map(([itemId,path])=>({itemId,path})),baseline:importBaseline(store,services),evidenceHash:importHash(evidence),operations};const before=importHash(store);const plan=planHandoffImport(store,batch,services,sources,'Isolated source verifier',evidence);assert.equal(importHash(store),before);assert.equal(plan.diff.length,operations.length);
for(const op of operations){assert.equal(plan.next.blocks[op.id].publishedRevision,0);assert.deepEqual(plan.next.blocks[op.id].draft,op.content);}assert.ok(planHandoffImport(plan.next,batch,services,sources,'Isolated source verifier',evidence).replayed);
const tampered=structuredClone(batch);tampered.operations[0].content.title+=' changed';assert.throws(()=>planHandoffImport(store,tampered,services,sources,'Isolated source verifier',evidence),/exact source/);
await mkdir('.data/h02-source',{recursive:true,mode:0o700});await writeFile('.data/h02-source/authored-variants.json',JSON.stringify({schema:1,batch,workspace:plan.next},null,2)+'\n',{mode:0o600});
await mkdir('docs/h02-authored',{recursive:true});await writeFile('docs/h02-authored/source-verification.json',JSON.stringify({schema:1,checks,held,exactFields:checks.reduce((n,c)=>n+c.exactFields,0),guardedImportChecks:operations.length,privateRoundTrips:operations.length,replayVerified:true,tamperRejected:true,activeApply:false,renderedSourceAcceptance:'individual authored blocks rendered privately; full-page/browser remains separate'},null,2)+'\n');
console.log(JSON.stringify({variants:checks.length,exactFields:checks.reduce((n,c)=>n+c.exactFields,0),heldBlocks:held.length,activeApply:false}));
}
