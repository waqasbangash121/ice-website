import test from 'node:test';
import assert from 'node:assert/strict';
import {renderToStaticMarkup}from 'react-dom/server';
import {seedCompositions}from '../src/lib/blocks/seeds';
import {validateBlock}from '../src/lib/blocks/schema';
import {pageDependencies,usageOf,applyCompositionCommand}from '../src/lib/blocks/commands';
import {publishedScopeSources,previewScopeSources,resolveChecklist,scopeStatusesFromText}from '../src/lib/blocks/scope';
import {ScopeChecklist}from '../src/components/content/scope-checklist';
import {ScopeFieldsEditor}from '../src/components/admin/scope-fields';
import {ComposedServicePage}from '../src/components/content/block-renderer';
import {baseBlock,scopeFixture,scopeCommand,publishScopeRecord,installScopeFixture}from './scope-fixtures';
import {ScopeBlock} from '../src/components/content/scope-block';

test('staff can print-preview an unapproved source checklist without exposing or approving its scope',()=>{
 const store=seedCompositions();const block={...baseBlock('private-source-scope','B06'),items:[],scope:{...scopeFixture(),effectiveOn:''}};scopeCommand(store,'blocks',block.id,'create',block);const checklist={...baseBlock('private-source-checklist','B19'),checklist:{scopeId:block.id,scopeRevision:0,printLabel:'Print this source checklist',resetLabel:'',selectionNote:''}};scopeCommand(store,'blocks',checklist.id,'create',checklist);
 assert.equal(publishedScopeSources(store)[block.id],undefined);const sources=previewScopeSources(store);assert.equal(sources[block.id].publishedRevision,0);const html=renderToStaticMarkup(<ScopeBlock block={checklist} sources={sources} serviceId={block.scope.serviceId} preview/>);assert.ok(html.includes('Print this source checklist'));assert.ok(html.includes('Clear ticks'));assert.ok(html.includes('not approved for publication'));assert.ok(!html.includes('<time'));
 assert.throws(()=>scopeCommand(store,'blocks',checklist.id,'review'),/approved scope revision/);
});

test('unlabelled source scopes retain exact tasks without invented inclusion badges or checklist reuse',()=>{
 const scope={...scopeFixture(),statusMode:'unlabelled' as const};for(const g of scope.groups)for(const t of g.tasks)t.statuses=[];
 const block={...baseBlock('source-unlabelled','B06'),items:[],scope};assert.deepEqual(validateBlock(block,block).scope,scope);const html=renderToStaticMarkup(<ScopeChecklist scope={scope}/>);assert.ok(html.includes(scope.groups[0].tasks[0].text));assert.ok(!html.includes('scope-status-included'));
 const checklist={...baseBlock('source-checklist','B19'),checklist:{scopeId:block.id,scopeRevision:1,printLabel:'Print',resetLabel:'Clear',selectionNote:'Personal notes'}};assert.equal(resolveChecklist(checklist,{[block.id]:{content:block,publishedRevision:1}},scope.serviceId),null);
});
test('source statuses preserve every-visit, rotation and request distinctions without guessing',()=>{
 assert.deepEqual(scopeStatusesFromText('Every visit: exact task. On rotation: exact second task. Extra: paid task.'),['every-visit','on-rotation','extra']);assert.deepEqual(scopeStatusesFromText('On request: exact optional task.'),['on-request']);assert.deepEqual(scopeStatusesFromText('Plain source task without a label.'),[]);
 const scope=scopeFixture();scope.groups[0].tasks[0].statuses=['every-visit','on-rotation'];const block={...baseBlock('source-statuses','B06'),items:[],scope};validateBlock(block,block);const html=renderToStaticMarkup(<ScopeChecklist scope={scope}/>);assert.ok(html.includes('Every visit'));assert.ok(html.includes('On rotation'));
});

test('structured scope validates stable IDs/statuses/dates without trimming exact task copy; legacy B06 stays unchanged',()=>{
 const legacy=seedCompositions().blocks['lease-scope'].draft;assert.deepEqual(validateBlock(legacy,legacy),legacy);
 const b={...baseBlock('scope','B06'),items:[],scope:scopeFixture()};b.scope.groups[0].tasks[0].text='  Exact source spacing\nSecond line  ';
 assert.equal(validateBlock(b,b).scope!.groups[0].tasks[0].text,b.scope.groups[0].tasks[0].text);
 for(const change of [(s:typeof b.scope)=>s.groups[1].tasks[0].id='bench',(s:typeof b.scope)=>s.effectiveOn='2026-02-30',(s:typeof b.scope)=>s.groups[0].tasks[0].statuses=[]]){const bad=structuredClone(b);change(bad.scope);assert.throws(()=>validateBlock(bad,b));}
 assert.throws(()=>validateBlock({...b,scope:{...b.scope,effectiveOn:''}},b),/scope field/);
 assert.throws(()=>validateBlock({...b,type:'B19'}, {...b,type:'B19'}),/belongs on B06/);
});
test('complete structured B06 review accepts no generic description without relaxing scope requirements', () => {
  const store = seedCompositions();
  const scope = scopeFixture();
  scope.groups[0].tasks[0].text = '  Exact task text\nSecond line  ';
  const complete = { ...baseBlock('structured-scope', 'B06'), body: '', items: [], scope };
  scopeCommand(store, 'blocks', complete.id, 'create', complete);
  const reviewed = scopeCommand(store, 'blocks', complete.id, 'review');
  assert.equal(reviewed.status, 'review');
  assert.equal(reviewed.publishedRevision, 0);
  assert.equal(store.blocks[complete.id].draft.body, '');
  assert.deepEqual(store.blocks[complete.id].draft.scope, scope);

  const plain = { ...baseBlock('plain-scope', 'B06'), body: '' };
  scopeCommand(store, 'blocks', plain.id, 'create', plain);
  assert.throws(() => scopeCommand(store, 'blocks', plain.id, 'review'), /Description: enter text/);

  const undated = { ...complete, id: 'undated-scope', scope: { ...scope, effectiveOn: '' } };
  scopeCommand(store, 'blocks', undated.id, 'create', undated);
  assert.throws(() => scopeCommand(store, 'blocks', undated.id, 'review'), /scope field within 10 characters/);
  assert.equal(store.blocks[undated.id].status, 'draft');
});

test('B19 saves incomplete private drafts but review/approval reject missing or unpublished scopes',()=>{
 const store=seedCompositions();const b=baseBlock('checklist','B19');scopeCommand(store,'blocks',b.id,'create',b);assert.equal(store.blocks[b.id].publishedRevision,0);assert.throws(()=>scopeCommand(store,'blocks',b.id,'review'),/approved shared/);
 const scope={...baseBlock('scope','B06'),items:[],scope:scopeFixture()};scopeCommand(store,'blocks',scope.id,'create',scope);
 const c={...b,checklist:{scopeId:'scope',scopeRevision:4,printLabel:'Print',resetLabel:'Clear',selectionNote:'Personal test notes'}};scopeCommand(store,'blocks',b.id,'save',c);scopeCommand(store,'blocks',b.id,'review');assert.throws(()=>scopeCommand(store,'blocks',b.id,'approve'),/exact referenced/);
 publishScopeRecord(store,'blocks',scope.id);scopeCommand(store,'blocks',b.id,'approve');scopeCommand(store,'blocks',b.id,'publish');assert.equal(store.blocks[b.id].published.checklist!.scopeRevision,4);
});
test('A08 workflow resolves only the pinned published scope and rejects cross-service page approval',()=>{
 const store=seedCompositions();const f=installScopeFixture(store);assert.ok(usageOf(f.scopeId,store).some(p=>p.draft.id===f.pageId));const page=store.pages[f.pageId];const pool=publishedScopeSources(store);
 assert.equal(resolveChecklist(store.blocks[f.checklistId].published,pool,page.published.serviceId)!.version,'qa-v1');assert.equal(resolveChecklist(store.blocks[f.checklistId].published,pool,'house-cleaning'),null);
 const wrong={...page.draft,id:'wrong-context',path:'/qa-wrong-scope',serviceId:'house-cleaning'};scopeCommand(store,'pages',wrong.id,'create',wrong);scopeCommand(store,'pages',wrong.id,'save',wrong);scopeCommand(store,'pages',wrong.id,'review');assert.throws(()=>scopeCommand(store,'pages',wrong.id,'approve'),/service context/);
 const markup=renderToStaticMarkup(<ComposedServicePage page={page.published} blocks={page.published.placements.filter(p=>p.enabled).map(p=>store.blocks[p.ref].published)} scopeSources={pool}/>);for(const text of ['Synthetic included bench task','Not included','Assessed','Print this checklist','Synthetic exclusions stay visible'])assert.ok(markup.includes(text));assert.match(markup,/type="checkbox"/);assert.ok(!markup.includes('Renderer pending'));
});
test('published checklists freeze their scope; new scope variants require page reapproval',()=>{
 const store=seedCompositions();const f=installScopeFixture(store);const original=structuredClone(store.blocks[f.scopeId].published);
 const changed={...store.blocks[f.scopeId].draft,scope:{...scopeFixture(),version:'qa-v2'}};scopeCommand(store,'blocks',f.scopeId,'save',changed);scopeCommand(store,'blocks',f.scopeId,'review');scopeCommand(store,'blocks',f.scopeId,'approve');assert.throws(()=>scopeCommand(store,'blocks',f.scopeId,'publish'),/new B06 scope variant/);assert.deepEqual(store.blocks[f.scopeId].published,original);
 const variant={...changed,id:'qa-scope-v2'};scopeCommand(store,'blocks',variant.id,'create',variant);publishScopeRecord(store,'blocks',variant.id);
 const c={...store.blocks[f.checklistId].draft,checklist:{...store.blocks[f.checklistId].draft.checklist!,scopeId:variant.id,scopeRevision:store.blocks[variant.id].publishedRevision}};scopeCommand(store,'blocks',f.checklistId,'save',c);scopeCommand(store,'blocks',f.checklistId,'review');scopeCommand(store,'blocks',f.checklistId,'approve');assert.throws(()=>scopeCommand(store,'blocks',f.checklistId,'publish'),/new B19 variant/);
 const deps=pageDependencies(store.pages[f.pageId].published,store);store.blocks[f.scopeId].publishedRevision++;assert.notEqual(pageDependencies(store.pages[f.pageId].published,store),deps);assert.equal(resolveChecklist(store.blocks[f.checklistId].published,publishedScopeSources(store),'end-of-lease-cleaning'),null);
});
test('scope drift between checklist approval and publication is fenced',()=>{
 const store=seedCompositions();const scope={...baseBlock('scope','B06'),items:[],scope:scopeFixture()};scopeCommand(store,'blocks',scope.id,'create',scope);publishScopeRecord(store,'blocks',scope.id);
 const c={...baseBlock('checklist','B19'),checklist:{scopeId:scope.id,scopeRevision:4,printLabel:'Print',resetLabel:'Clear',selectionNote:'Personal notes'}};scopeCommand(store,'blocks',c.id,'create',c);scopeCommand(store,'blocks',c.id,'review');scopeCommand(store,'blocks',c.id,'approve');scopeCommand(store,'blocks',scope.id,'save',{...scope,scope:{...scope.scope,version:'qa-v2'}});publishScopeRecord(store,'blocks',scope.id);assert.throws(()=>scopeCommand(store,'blocks',c.id,'publish'),/exact referenced|changed after/);assert.equal(store.blocks[c.id].publishedRevision,0);
});
test('screen/print share all uncollapsed statuses and conditions; editors retain the shared-reference contract',()=>{
 const store=seedCompositions();const f=installScopeFixture(store);const scope=scopeFixture();const html=renderToStaticMarkup(<ScopeChecklist scope={scope} interactive/>);
 for(const text of ['Included','Extra','Not included','Assessed',scope.conditions[0],scope.groups[1].tasks[1].condition])assert.ok(html.includes(text));assert.ok(!html.includes('<details'));assert.equal((html.match(/type="checkbox"/g)||[]).length,4);
 const editor=renderToStaticMarkup(<ScopeFieldsEditor block={store.blocks[f.checklistId].draft} sources={publishedScopeSources(store)} change={()=>{}}/>);assert.ok(editor.includes('qa-scope-v1'));assert.ok(editor.includes('revision 4'));assert.ok(editor.includes('Print button label'));
 const body=renderToStaticMarkup(<ScopeFieldsEditor block={store.blocks[f.scopeId].draft} change={()=>{}}/>);assert.ok(body.includes('Exact task text'));assert.ok(body.includes('Genuine effective date'));
});


test('a scope cannot be approved for an unpublished service',()=>{
 const store=seedCompositions();const scope={...baseBlock('scope','B06'),items:[],scope:scopeFixture()};scopeCommand(store,'blocks',scope.id,'create',scope);scopeCommand(store,'blocks',scope.id,'review');
 const form=new FormData();form.set('action','approve');form.set('version',String(store.blocks[scope.id].version));
 assert.throws(()=>applyCompositionCommand(store,'blocks',scope.id,form,'QA',[{draft:{id:'end-of-lease-cleaning'}}]),/Publish the scope's service/);
});

test('scope sentence links follow the pinned scope source in both scope and checklist rendering',()=>{
 const scope=scopeFixture();scope.conditions=['Exact condition: read the policy before booking.'];
 const source={...baseBlock('linked-scope','B06'),scope,inlineLinks:[{field:'/scope/conditions/0',start:26,end:32,quote:'policy',href:'/guides'}]};
 validateBlock(source,source,['/guides',scope.policyHref]);
 const sources={'linked-scope':{content:source,publishedRevision:4}};
 const checklist={...baseBlock('linked-checklist','B19'),checklist:{scopeId:'linked-scope',scopeRevision:4,printLabel:'Print',resetLabel:'Reset',selectionNote:'Personal notes'}};
 for(const block of [source,checklist]){
  const html=renderToStaticMarkup(<ScopeBlock block={block} sources={sources} serviceId={scope.serviceId}/>);
  assert.match(html,/href="\/guides\/?"[^>]*>policy<\/a>/);
  assert.ok(html.includes('Exact condition: read the '));
 }
 const wrong={...sources,'linked-scope':{content:{...source,scope:{...scope,serviceId:'house-cleaning'}},publishedRevision:4}};
 assert.equal(renderToStaticMarkup(<ScopeBlock block={checklist} sources={wrong} serviceId={scope.serviceId}/>),'');
});

test('composed source layouts use saved breadcrumb labels and parents',()=>{
 const store=seedCompositions(),page=structuredClone(store.pages['lease-national'].draft);
 page.breadcrumbLabel='Source service';page.breadcrumbParents=[{label:'Source directory',href:'/services'}];
 const block=structuredClone(store.blocks['lease-introduction'].draft);
 const html=renderToStaticMarkup(<ComposedServicePage page={page} blocks={[block]}/>);
 assert.ok(html.includes('Source directory'));assert.ok(html.includes('Source service'));
 assert.match(html,/href="\/services\/?"/);
});
