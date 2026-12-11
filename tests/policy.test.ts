import test from 'node:test';import assert from 'node:assert/strict';import{validatePolicyFields,policyReferenceIssue,policyDependency}from'../src/lib/blocks/policy';import{seedCompositions}from'../src/lib/blocks/seeds';import { slotsFor, templatePublicationIssues, type BlockContent, type ManagedTemplate, type PageComposition } from '../src/lib/blocks/schema';
import { projectLegalSource } from '../src/lib/blocks/legal-source';
import { baseBlock, publishScopeRecord } from './scope-fixtures';
const policy={schema:1 as const,owner:'Synthetic owner',effectiveOn:'2026-12-06',reviewedOn:'2026-12-06',reviewedBy:'Synthetic reviewer',version:'qa-1',contactHref:'mailto:qa@example.org',clauses:[{id:'policy-eligibility',heading:'Exact heading',paragraphs:['  Exact original clause.  ']}]};
test('policy clauses retain exact copy and reject missing dates/duplicate anchors',()=>{assert.equal(validatePolicyFields('B37',{policy},[]).policy!.clauses[0].paragraphs[0],policy.clauses[0].paragraphs[0]);assert.throws(()=>validatePolicyFields('B18',{policy},[]),/B37/);assert.throws(()=>validatePolicyFields('B37',{policy:{...policy,effectiveOn:''}},[]),/dates/);assert.throws(()=>validatePolicyFields('B37',{policy:{...policy,clauses:[...policy.clauses,...policy.clauses]}},[]),/unique/);});
test('reassurance requires every qualification, eligible route and published policy dependency',()=>{const reassurance={schema:1,policyId:'qa-policy',policyRevision:4,policyHref:'/policy',eligibility:'Eligible cases',scope:'Limited scope',window:'Source time window',exclusions:'Source exclusions',reporting:'Source reporting steps'};assert.ok(validatePolicyFields('B18',{reassurance},['/policy']).reassurance);assert.throws(()=>validatePolicyFields('B18',{reassurance:{...reassurance,exclusions:''}},['/policy']),/Complete/);assert.throws(()=>validatePolicyFields('B18',{reassurance},[]),/published/);const b={id:'qa',type:'B18',title:'QA',eyebrow:'',body:'',items:[],links:[],reassurance}as BlockContent;assert.match(policyReferenceIssue(b,seedCompositions())!,/exact referenced/);});

import{scopeCommand}from './scope-fixtures';import{syntheticBatch}from './handoff-fixtures';import{applyHandoffImportIsolated}from '../src/lib/blocks/handoff-import';import{planHandoffRollback}from '../src/lib/blocks/handoff-storage';
test('source-backed policies keep exact bytes and need complete metadata before review', () => {
  const store = seedCompositions();
  const sourceDocument = projectLegalSource('PURPOSE\r\n\r\n  Synthetic source clause.  \r\n', 'page-058');
  const block = { ...baseBlock('qa-policy', 'B37'), body: '', policy: { ...policy, clauses: [], sourceDocument, effectiveOn: '', reviewedOn: '', reviewedBy: '', version: '', contactHref: '' } };
  scopeCommand(store, 'blocks', block.id, 'create', block);
  assert.deepEqual(store.blocks[block.id].draft.policy, block.policy);
  assert.throws(() => scopeCommand(store, 'blocks', block.id, 'review'), /evidenced policy dates/);
  assert.throws(() => scopeCommand(store, 'blocks', block.id, 'save', { ...block, policy: { ...block.policy, sourceDocument: { ...sourceDocument, text: sourceDocument.text + 'Changed.' } } }), /exact source-backed legal/);

  const completed = { ...block, policy: { ...policy, clauses: [], sourceDocument } };
  scopeCommand(store, 'blocks', block.id, 'save', { ...completed, policy: { ...completed.policy, reviewedBy: '' } });
  assert.throws(() => scopeCommand(store, 'blocks', block.id, 'review'), /Complete the policy fields/);
  scopeCommand(store, 'blocks', block.id, 'save', completed);
  assert.throws(() => scopeCommand(store, 'blocks', block.id, 'publish'), /Invalid workflow transition/);
  publishScopeRecord(store, 'blocks', block.id);
  assert.deepEqual(store.blocks[block.id].published.policy, completed.policy);
});

test('A19 policy pages need a real published B37 and mixed-purpose layouts remain held', () => {
  const store = seedCompositions();
  const layout: ManagedTemplate = { id: 'qa-policy-layout', referenceId: 'A19', name: 'Policy layout', description: 'Synthetic policy verification', placements: slotsFor('A19').filter(slot => slot.block !== 'B38').map(slot => ({ ...slot, id: slot.id.toLowerCase() })) };
  assert.deepEqual(templatePublicationIssues(layout), []);
  assert.match(templatePublicationIssues({ ...layout, placements: slotsFor('A19') }).join(' '), /not connected/);
  scopeCommand(store, 'templates', layout.id, 'create', layout);
  publishScopeRecord(store, 'templates', layout.id);

  const page: PageComposition = { id: 'qa-policy-page', path: '/qa-policy', template: layout.id, serviceId: '', title: 'Synthetic policy', description: 'Synthetic policy verification', intent: 'Verify policy publication', placements: [] };
  for (const slot of layout.placements) {
    const type = slot.block as BlockContent['type'];
    if (type === 'B24') {
      page.placements.push({ slot: slot.id, type, enabled: false, ref: '' });
      continue;
    }
    const block = baseBlock('qa-policy-' + type.toLowerCase(), type);
    if (type === 'B36') block.links = [{ label: 'Contact', href: '/services' }];
    if (type === 'B37') block.body = 'Plain body cannot stand in for the policy';
    scopeCommand(store, 'blocks', block.id, 'create', block);
    if (type === 'B37') assert.throws(() => scopeCommand(store, 'blocks', block.id, 'review'), /versioned policy document/);
    else publishScopeRecord(store, 'blocks', block.id);
    page.placements.push({ slot: slot.id, type, enabled: type !== 'B37', ref: type === 'B37' ? '' : block.id });
  }
  scopeCommand(store, 'pages', page.id, 'create', page);
  scopeCommand(store, 'pages', page.id, 'save', page);
  scopeCommand(store, 'pages', page.id, 'review');
  assert.throws(() => scopeCommand(store, 'pages', page.id, 'approve'), /one policy document/);

  const policyRecord = store.blocks['qa-policy-b37'];
  scopeCommand(store, 'blocks', policyRecord.draft.id, 'save', { ...policyRecord.draft, body: '', policy });
  page.placements.find(slot => slot.type === 'B37')!.enabled = true;
  page.placements.find(slot => slot.type === 'B37')!.ref = policyRecord.draft.id;
  scopeCommand(store, 'pages', page.id, 'save', page);
  scopeCommand(store, 'pages', page.id, 'review');
  assert.throws(() => scopeCommand(store, 'pages', page.id, 'approve'), /publish the shared record/i);
  publishScopeRecord(store, 'blocks', policyRecord.draft.id);
  scopeCommand(store, 'pages', page.id, 'approve');
  scopeCommand(store, 'pages', page.id, 'publish');
  assert.ok(store.pages[page.id].publishedRevision > 0);
});

test('the A19 HTML sitemap requires its enabled B38 at the public sitemap route', () => {
  const store = seedCompositions();
  const layout: ManagedTemplate = {
    id: 'qa-sitemap-layout', referenceId: 'A19', name: 'HTML sitemap layout', description: 'Sitemap verification',
    placements: slotsFor('A19').filter(slot => ['B01', 'B36', 'B38'].includes(slot.block)).map(slot => ({ ...slot, id: slot.id.toLowerCase() })),
  };
  scopeCommand(store, 'templates', layout.id, 'create', layout);
  publishScopeRecord(store, 'templates', layout.id);
  const placements = layout.placements.map(slot => {
    const block = baseBlock('qa-sitemap-' + slot.id, slot.block as BlockContent['type']);
    if (block.type === 'B36') block.links = [{ label: 'Services', href: '/services' }];
    scopeCommand(store, 'blocks', block.id, 'create', block);
    publishScopeRecord(store, 'blocks', block.id);
    return { slot: slot.id, type: slot.block, enabled: true, ref: block.id };
  });
  const page: PageComposition = {
    id: 'qa-sitemap', path: '/sitemap', template: layout.id, serviceId: '', title: 'HTML sitemap',
    description: 'Public sitemap verification', intent: 'Find published pages', placements,
  };
  function review(candidate: PageComposition) {
    scopeCommand(store, 'pages', candidate.id, 'create', candidate);
    scopeCommand(store, 'pages', candidate.id, 'save', candidate);
    scopeCommand(store, 'pages', candidate.id, 'review');
  }
  const wrongRoute = { ...page, id: 'qa-other-sitemap', path: '/qa-other-sitemap' };
  review(wrongRoute);
  assert.throws(() => scopeCommand(store, 'pages', wrongRoute.id, 'approve'), /sitemap block enabled at \/sitemap\//);
  review({ ...page, placements: placements.map(slot => slot.type === 'B38' ? { ...slot, enabled: false } : slot) });
  assert.throws(() => scopeCommand(store, 'pages', page.id, 'approve'), /sitemap block enabled at \/sitemap\//);
  scopeCommand(store, 'pages', page.id, 'save', page);
  publishScopeRecord(store, 'pages', page.id);
  assert.deepEqual(store.pages[page.id].published, page);
});
test('scoped rollback refuses a new indirect reassurance pin outside import ownership',()=>{const store=seedCompositions(),before=structuredClone(store),services=[{draft:{id:'end-of-lease-cleaning'}}];const content={id:'qa-policy',type:'B37' as const,title:'Synthetic policy',body:'',eyebrow:'',items:[],links:[],policy};const f=syntheticBatch(store,services,[{kind:'blocks',id:content.id,itemId:'qa-policy-source',version:null,content}]);applyHandoffImportIsolated(store,f.batch,services,f.sources,'QA',f.evidence);const unrelated=Object.values(store.blocks).find(r=>r.draft.id!==content.id)!;unrelated.draft.reassurance={schema:1,policyId:content.id,policyRevision:4,policyHref:'/qa-policy',eligibility:'QA',scope:'QA',window:'QA',exclusions:'QA',reporting:'QA'};assert.throws(()=>planHandoffRollback(store,before,f.batch.key),/policy dependency/);});

import{applyCompositionCommand,pageDependencies,usageOf}from '../src/lib/blocks/commands';
test('policy edits enforce stale-version CAS without replacing saved or public copy',()=>{const store=seedCompositions();const content={id:'qa-policy',type:'B37' as const,title:'Synthetic policy',body:'',eyebrow:'',items:[],links:[],policy};scopeCommand(store,'blocks',content.id,'create',content);const before=structuredClone(store.blocks[content.id]);const form=new FormData();for(const[k,v]of Object.entries({action:'save',version:'0',owner:'QA',source:'Synthetic',content:JSON.stringify({...content,title:'Stale overwrite'})}))form.set(k,v);assert.throws(()=>applyCompositionCommand(store,'blocks',content.id,form,'QA',[]),/another tab/);assert.deepEqual(store.blocks[content.id],before);});
test('policy pins require public page membership and revision; indirect revisions invalidate page approval stamps',()=>{const store=seedCompositions();const existing=Object.values(store.blocks)[0];const document={...existing.draft,id:'qa-policy',type:'B37' as const,policy};store.blocks[document.id]={...structuredClone(existing),draft:document,published:document,publishedRevision:4};const page=structuredClone(Object.values(store.pages)[0]);page.published={...page.published,id:'qa-policy-page',path:'/qa-policy',placements:[{type:'B37',ref:document.id,enabled:true}]};page.publishedRevision=5;store.pages['qa-policy-page']=page;const b={...existing.draft,id:'qa-reassurance',type:'B18' as const,reassurance:{schema:1 as const,policyId:document.id,policyRevision:4,policyHref:'/qa-policy',eligibility:'QA eligible',scope:'QA scope',window:'QA time',exclusions:'QA exclusions',reporting:'QA reporting'}};assert.equal(policyReferenceIssue(b,store),null);store.blocks[b.id]={...structuredClone(existing),draft:b,published:b,publishedRevision:6};const consumer={...page.published,id:'qa-consumer',path:'/qa-consumer',placements:[{type:'B18',ref:b.id,enabled:true}]};store.pages['qa-consumer']={...structuredClone(page),draft:consumer,published:consumer,publishedRevision:6};assert.ok(usageOf(document.id,store).some(p=>p.published.id==='qa-consumer'));const reassuranceRecord=store.blocks[b.id];reassuranceRecord.published=structuredClone(b);reassuranceRecord.published.reassurance!.policyHref='/old-policy';reassuranceRecord.status='approved';reassuranceRecord.approvedDependencies=JSON.stringify(policyDependency(b,store));assert.throws(()=>scopeCommand(store,'blocks',b.id,'publish'),/new reassurance variant/);reassuranceRecord.published=structuredClone(b);const stamp=pageDependencies(consumer,store);store.pages['qa-policy-page'].publishedRevision++;assert.notEqual(pageDependencies(consumer,store),stamp);store.blocks[document.id].publishedRevision++;assert.match(policyReferenceIssue(b,store)!,/exact referenced/);store.blocks[document.id].publishedRevision=4;store.pages['qa-policy-page'].published.placements=[];assert.match(policyReferenceIssue(b,store)!,/exact referenced/);});
