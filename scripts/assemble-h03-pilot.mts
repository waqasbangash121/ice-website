import {pricing} from "../src/lib/quote/estimator";
import {projectEstimatorSource} from "../src/lib/blocks/estimator-source";
/** H03 source assemblies only: never reads credentials or writes active CMS storage. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {loadHandoffEvidence} from './handoff-evidence.mjs';
import {sourceValue,sourceHref,pointerValue,validateProjection} from '../src/lib/blocks/handoff-evidence';
import {validateBlock,validatePage,type BlockContent,type PageComposition,type CompositionStore,type Revision} from '../src/lib/blocks/schema';
import {applyCompositionCommand} from '../src/lib/blocks/commands';
import {projectCoverageSource} from '../src/lib/blocks/coverage-source';
import {importHash,importBaseline,planHandoffImport,type HandoffImport} from '../src/lib/blocks/handoff-import';
import {installSpecialSource} from '../tests/h02-special-source';
export const pilotItems=['page-001','page-015','page-018','page-020','page-039','page-053'];
const sha=(v:Uint8Array|string)=>createHash('sha256').update(v).digest('hex');
const {evidence,sources}=await loadHandoffEvidence();
const capture=JSON.parse(await readFile('docs/handoff-inventory/capture.json','utf8'));
const captured=await readFile(capture.private_snapshot_path);assert.equal(sha(captured),capture.private_snapshot_file_sha256);
const snapshot=JSON.parse(captured.toString());
const baseline:CompositionStore=snapshot.workspace.payload,store:CompositionStore=structuredClone(baseline);
const pagesIndex=JSON.parse(await readFile('docs/handoff-audit/pages.json','utf8'));
for(const name of ['authored','scope']){
 const fixture=JSON.parse(await readFile('.data/h02-source/'+name+'-variants.json','utf8'));
 assert.equal(fixture.batch.evidenceHash,importHash(evidence),'H02 source policy drift');
 for(const op of fixture.batch.operations){validateProjection(op,undefined,evidence,sources);assert.deepEqual(fixture.workspace.blocks[op.id].draft,op.content);store.blocks[op.id]=fixture.workspace.blocks[op.id];}
 for(const r of Object.values(fixture.workspace.handoffImports||{}) as {futureTargets?:{itemId:string;path:string}[]}[])for(const target of r.futureTargets||[])assert.equal(evidence.routes[target.itemId],target.path);
 store.handoffImports={...store.handoffImports,...fixture.workspace.handoffImports};
}
await installSpecialSource(store,false);
const paths=[...new Set([...Object.values(evidence.routes),...Object.values(store.pages).flatMap(r=>[r.draft.path,r.published.path]),'/services','/locations','/locations/nsw','/'])];
for(const path of [...paths])if(path!=='/'){paths.push(path.replace(/\/$/,''));paths.push(path.replace(/\/$/,'')+'/');}
const buttons=JSON.parse(await readFile('docs/handoff-conflicts/button-link-joins.json','utf8'));
const sentenceLinks=JSON.parse(await readFile('docs/handoff-conflicts/sentence-link-joins.json','utf8'));
const media=JSON.parse(await readFile('docs/h02-media/selection-http.json','utf8')).selections;
const record=<T,>(draft:T):Revision<T>=>({draft,published:structuredClone(draft),publishedRevision:0,status:'draft',version:1,owner:'Private H03 source assembler',source:'Original preserved ZIP; disposable candidate only',history:[]});
function copy(item:string,type:string,label:string){const field=evidence.fields.find(f=>f.id===item+':'+type+':'+label);assert.ok(field,item+':'+type+':'+label);return sourceValue(field,sources) as string;}
function leaves(v:unknown,p=''): {pointer:string;value:unknown}[]{return v&&typeof v==='object'?Object.entries(v).flatMap(([k,c])=>leaves(c,p+'/'+k)):[{pointer:p,value:v}];}
const pageReceipts=[];const ledger=[];const allHolds=structuredClone(evidence.holds);
const pendingTypes=new Set([...(pricing.complete?[]:['B09']),'B11','B13']);
const services=snapshot.services.map((s:{payload:{draft:{id:string;slug:string};published:{id:string;slug:string}}})=>({draft:s.payload.draft,published:s.payload.published}));
const checkerItems=[...new Set(evidence.fields.filter(f=>f.block==='B04').map(f=>f.itemId))];assert.equal(checkerItems.length,15);
const checkerBatch:HandoffImport={schema:1,key:'h03-national-checker-source',sourceVersion:'2026-12-05',baseline:importBaseline(store,services),evidenceHash:importHash(evidence),futureTargets:Object.entries(evidence.routes).map(([itemId,path])=>({itemId,path})),operations:checkerItems.map(item=>projectCoverageSource(item,evidence,sources))};
const checkerPlan=planHandoffImport(store,checkerBatch,services,sources,'Private H03 source assembler',evidence);Object.assign(store,checkerPlan.next);
assert.ok(planHandoffImport(store,checkerBatch,services,sources,'Private H03 source assembler',evidence).replayed);
const estimatorItems=[...new Set(evidence.fields.filter(f=>f.block==="B09"&&f.id.endsWith(":Heading")).map(f=>f.itemId))];assert.equal(estimatorItems.length,15);
const estimatorBatch:HandoffImport={schema:1,key:"h03-estimator-source",sourceVersion:"2026-12-05",baseline:importBaseline(store,services),evidenceHash:importHash(evidence),futureTargets:Object.entries(evidence.routes).map(([itemId,path])=>({itemId,path})),operations:estimatorItems.map(item=>projectEstimatorSource(item,evidence,sources))};
Object.assign(store,planHandoffImport(store,estimatorBatch,services,sources,"Private H03 source assembler",evidence).next);
assert.ok(planHandoffImport(store,estimatorBatch,services,sources,"Private H03 source assembler",evidence).replayed);
function command(kind:'templates'|'pages'|'blocks',id:string,action:string,content?:unknown,target?:string,sourceReference?:string){const form=new FormData();form.set('action',action);form.set('newId',id);form.set('version',String(store[kind][id]?.version||0));form.set('owner','Private H03 source assembler');form.set('source',sourceReference||'Original preserved ZIP; disposable source-layout assembly');if(content)form.set('content',JSON.stringify(content));if(target)form.set('template',target);return applyCompositionCommand(store,kind,action==='create'?'new':id,form,'Private H03 source assembler',services,paths);}
const routing=JSON.parse(await readFile('docs/h03/source-link-resolution.json','utf8'));assert.equal(routing.selectedTarget,'/locations/#block-b04');
for(const item of [...pilotItems,'page-038']){
 const sourcePage=pagesIndex.find((p:{item_id:string})=>p.item_id===item);assert.ok(sourcePage);
 const binding=evidence.bindings[item];
 const id=binding?.startsWith('page:')?binding.slice(5):'h03-'+item;
 const old=baseline.pages[id];
 const sourceTypes=sourcePage.source_blocks.filter((t:string)=>t!=='META');
 const refs:Record<string,string>={};
 for(const type of sourceTypes){
  const candidates=Object.keys(store.blocks).filter(id=>id.startsWith('source-'+item+'-')&&store.blocks[id].draft.type===type&&!id.endsWith('-b19-scope'));
  let ref=candidates.find(id=>id.endsWith('-special'))||candidates.find(id=>id.endsWith('-scope'))||candidates[0];
  const fields=evidence.fields.filter(f=>f.itemId===item&&f.block===type&&!/:button-|:sentence-/.test(f.id));
  if(!ref&&!pendingTypes.has(type)&&!evidence.holds.some(h=>h.itemId===item&&h.block===type)){
   const block:BlockContent={id:'source-'+item+'-'+type.toLowerCase(),type,title:'',eyebrow:'',body:'',items:[],links:[],actions:[]};
   const get=(label:string)=>copy(item,type,label);
   if(type==='B01'){block.title=get('H1');block.eyebrow=get('Eyebrow');block.body=get('Lead paragraph');}
   else if(type==='B02'){block.title=get('Heading');block.body=get('Short answer');for(let n=1;fields.some(f=>f.id.endsWith(':Fact '+n+' label'));n++)block.items.push({title:get('Fact '+n+' label'),text:get('Fact '+n+' explanation')});}
   else if(type==='B10'){block.title=get('Heading');for(let n=1;fields.some(f=>f.id.endsWith(':Step '+n+' title'));n++)block.items.push({title:get('Step '+n+' title'),text:get('Step '+n+' body')});}
   else if(type==='B17'){block.title=get('Heading');block.body=get('Handoff helper');}
   else if(type==='B22'){block.title=get('Heading');block.note=get('Assumption note');block.comparison={columns:[get('Column heading 1'),get('Column heading 2')],rows:[]};for(let n=1;fields.some(f=>f.id.endsWith(':Row '+n+' label'));n++)block.comparison.rows.push({label:get('Row '+n+' label'),cells:[get('Row '+n+' cell 1'),get('Row '+n+' cell 2')]});}
   else throw Error('Missing shared source projection '+item+':'+type);
   for(const button of buttons.filter((b:{item_id:string;block:string})=>b.item_id===item&&b.block===type)){
    if(!['CTA label','Primary CTA','Secondary CTA'].includes(button.field))continue;
    assert.equal(button.destinations.length,1);
    const href=sourceHref(button.destinations[0],0);
    block.actions!.push({label:button.label,href:href.startsWith('#')?evidence.routes[item]+href:href,secondary:button.field==='Secondary CTA'});
   }
   for(const sentence of sentenceLinks.filter((s:{item_id:string;block:string})=>s.item_id===item&&s.block===type)){
    const text=get(sentence.field);const matches=leaves(block).filter(v=>v.value===text);
    assert.equal(matches.length,1,'Unambiguous source text required '+sentence.row_id);const field=matches[0].pointer;
    const start=text.indexOf(sentence.anchor);assert.ok(start>=0);block.inlineLinks||=[];block.inlineLinks.push({field,start,end:start+sentence.anchor.length,quote:sentence.anchor,href:sourceHref(sentence.destination,0)});
   }
   ref=block.id;store.blocks[ref]=record(validateBlock(block,block,paths,true));
  }
  if(ref)refs[type]=ref;
 }
 if(item==='page-020'){
 const original=store.blocks[refs.B05].draft,changed=structuredClone(original);
 const affected=changed.inlineLinks!.filter(l=>l.href==='#block-b04');assert.equal(affected.length,4);
 const rows=buttons.filter((b:{item_id:string;block:string;label:string;destinations:string[]})=>b.item_id===item&&b.block==='B05'&&affected.some(l=>l.quote===b.label)&&b.destinations.some(v=>v.startsWith('#B04')));
 assert.equal(rows.length,4);for(const l of affected)l.href=routing.selectedTarget;
 command('blocks',refs.B05,'save',changed,undefined,'Original ZIP B05 helpers; user routing decision 9 December 2026: /locations/#block-b04');
 }
 const serviceId=old?.draft.serviceId??(item==='page-020'||item==='page-053'?'':'end-of-lease-cleaning');
 const proposedTemplate='h03-layout-'+item;
 const placements=sourceTypes.map((type:string,n:number)=>({slot:'source-'+n,type,ref:pendingTypes.has(type)?'':refs[type]||'',enabled:(!!refs[type]&&!pendingTypes.has(type)&&!evidence.holds.some(h=>h.itemId===item&&h.block===type))||(!refs[type]&&/required/.test(sourcePage.variant_names[type]||''))}));
 const template={id:proposedTemplate,name:'Private source layout '+item,description:'Candidate only; active layout migration requires normal commands',referenceId:sourcePage.template,placements:placements.map((p:{slot:string;type:string})=>({id:p.slot,block:p.type,rule:/required/.test(sourcePage.variant_names[p.type]||'')?'R':'C',contract:'Exact original source order'}))};
 command('templates',proposedTemplate,'create',template);
 const crumbParents=item==='page-018'?[{label:'Locations',href:'/locations/'},{label:'New South Wales',href:'/locations/nsw/'},{label:'Sydney',href:evidence.routes['page-020']}]:item==='page-020'?[{label:'Locations',href:'/locations/'},{label:'New South Wales',href:'/locations/nsw/'}]:['page-015','page-039'].includes(item)?[{label:'Services',href:'/services/'},{label:copy('page-001','B01','H1'),href:evidence.routes['page-001']}]:item==='page-001'?[{label:'Services',href:'/services/'}]:[];
 const page:PageComposition={id,template:proposedTemplate,path:old?.draft.path||evidence.routes[item].replace(/\/$/,''),serviceId,...(old?.draft.localityId?{localityId:old.draft.localityId}:{}),title:copy(item,'META','SEO title'),description:copy(item,'META','Meta description'),intent:'Exact supplied '+item+' private pilot candidate',breadcrumbLabel:copy(item,'B01','H1'),breadcrumbParents:crumbParents,placements};
 assert.deepEqual(validatePage(page,page,store.blocks,store.templates,false,true,paths),page);
 if(old)command('pages',id,'change-template',undefined,proposedTemplate);else command('pages',id,'create',page);
 command('pages',id,'save',page);assert.deepEqual(store.pages[id].draft,page);
 const scopeBlocks=placements.flatMap((p:{ref:string})=>store.blocks[p.ref]?.draft.checklist?[store.blocks[store.blocks[p.ref].draft.checklist!.scopeId].draft]:[]);
 for(const b of scopeBlocks){for(const link of sentenceLinks.filter((s:{item_id:string;block:string})=>s.item_id===item&&s.block==='B19')){const text=copy(item,'B19',link.field);const match=leaves(b).find(v=>v.value===text);assert.ok(match);const start=text.indexOf(link.anchor);assert.ok(start>=0);b.inlineLinks||=[];b.inlineLinks.push({field:match.pointer,start,end:start+link.anchor.length,quote:link.anchor,href:sourceHref(link.destination,0)});}}
 const data=leaves({page,scopeBlocks,blocks:placements.filter((p:{enabled:boolean;ref:string})=>p.enabled&&p.ref).map((p:{ref:string})=>store.blocks[p.ref].draft)});
 const fieldReceipts=[];
 for(const field of evidence.fields.filter(f=>f.itemId===item)){
  const value=sourceValue(field,sources);
  const holds=evidence.holds.filter(h=>h.itemId===item&&(h.block===field.block||h.fieldId===field.id));
  const match=data.find(v=>v.value===value);
  const isDestination=!!field.labelFieldId||/:sentence-.*:href$/.test(field.id);
  const caption=field.id.endsWith(':Photo caption');
  const disposition=holds.length?'held-source':pendingTypes.has(field.block)?'dependency-held':match?'cms-exact':isDestination?'link-receipt':caption?'media-receipt':'retained-only';
  const receipt={fieldId:field.id,block:field.block,source:field.source,disposition,pointer:match?.pointer||null,holdIds:holds.map(h=>h.id)};
  fieldReceipts.push(receipt);ledger.push({...receipt,value});
  if(match)assert.equal(pointerValue({page,scopeBlocks,blocks:placements.filter((p:{enabled:boolean;ref:string})=>p.enabled&&p.ref).map((p:{ref:string})=>store.blocks[p.ref].draft)},match.pointer),value);
 }
 const retainedOnly=fieldReceipts.filter(f=>f.disposition==='retained-only');
 assert.equal(retainedOnly.length,0,item+': unprojected source copy');
 // A retained scalar is explicit unfinished work, never a rendered-copy success.
 pageReceipts.push({itemId:item,pilot:pilotItems.includes(item),dependency:item==='page-038',id,path:page.path,canonicalPath:evidence.routes[item],sourceTemplate:sourcePage.template,candidateTemplate:proposedTemplate,existingTemplate:old?.draft.template||null,unresolvedRequired:placements.filter((p:{enabled:boolean;ref:string})=>p.enabled&&!p.ref).map((p:{type:string})=>p.type),activeLayoutConversionRequired:!!old&&old.draft.template!==proposedTemplate,sourceFields:fieldReceipts.length,fields:fieldReceipts,sourceOrder:sourceTypes,placements,media:media.filter((r:{itemId:string})=>r.itemId===item),retainedOnly:retainedOnly.map(f=>f.fieldId),dependencies:{scopeIds:placements.flatMap((p:{ref:string})=>store.blocks[p.ref]?.draft.checklist?[store.blocks[p.ref].draft.checklist!.scopeId]:[]),policyPaths:['/privacy-policy/','/terms-and-conditions/'],checker:sourceTypes.includes('B04')?'H04 required':null,estimator:sourceTypes.includes('B09')?'H05 required':null},normalDraftCommandsVerified:true,stagingReady:false});
}
assert.deepEqual(evidence.holds,allHolds);
for(const [id,r]of Object.entries(baseline.pages)){assert.deepEqual(store.pages[id].published,r.published,id);assert.equal(store.pages[id].publishedRevision,r.publishedRevision,id);}
for(const [id,r]of Object.entries(baseline.blocks))assert.deepEqual(store.blocks[id],r,id);
assert.equal(sha(await readFile(capture.private_snapshot_path)),capture.private_snapshot_file_sha256);
await mkdir('.data/h03',{recursive:true,mode:0o700});await mkdir('docs/h03',{recursive:true});
const artifact={schema:1,sourceSha256:evidence.originalSha256,captureSha256:capture.private_snapshot_file_sha256,workspace:store,services:snapshot.services,pages:pageReceipts,ledger};
await writeFile('.data/h03/estimator-batch.json',JSON.stringify(estimatorBatch,null,2)+'\n',{mode:0o600});
await writeFile('docs/h03/estimator-source.json',JSON.stringify({sourceItems:estimatorItems,blocks:15,copyFields:150,projectionEntries:estimatorBatch.operations.reduce((n,o)=>n+o.projections.length,0),sentenceLinks:estimatorBatch.operations.reduce((n,o)=>n+((o.content as unknown as BlockContent).inlineLinks?.length||0),0),replayVerified:true,pricingEnabled:pricing.complete,activeApply:false},null,2)+'\n');
await writeFile('.data/h03/coverage-batch.json',JSON.stringify(checkerBatch,null,2)+'\n',{mode:0o600});
await writeFile('docs/h03/coverage-source.json',JSON.stringify({schema:1,sourceItems:checkerItems,blocks:checkerBatch.operations.length,fields:checkerBatch.operations.reduce((n,o)=>n+o.projections.length,0),replayVerified:true,activeApply:false},null,2)+'\n');
await writeFile('.data/h03/pilot-candidates.json',JSON.stringify(artifact,null,2)+'\n',{mode:0o600});
await writeFile('docs/h03/assembly.json',JSON.stringify({schema:1,kind:'Disposable source-layout candidates; not an active import batch',pages:pageReceipts,sourceFields:ledger.length,holds:evidence.holds.length,bindings:Object.keys(evidence.bindings).length,sourceSha256:evidence.originalSha256,captureSha256:capture.private_snapshot_file_sha256,workspaceHash:importHash(store),unchangedOriginalBlocks:true,unchangedPublishedSnapshots:true,activeApply:false,publication:false,acceptanceScope:'Assembly evidence; final H03 acceptance is docs/h03/acceptance.json',activeApplyPrerequisites:['H06 fresh backend revision and scoped backup']},null,2)+'\n');
console.log(JSON.stringify({pilotCandidates:pageReceipts.filter(p=>p.pilot).length,dependencyDrafts:pageReceipts.filter(p=>p.dependency).length,fields:ledger.length,retainedOnly:pageReceipts.flatMap(p=>p.retainedOnly),activeApply:false,assemblyVerified:true}));
