import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadHandoffEvidence } from '../scripts/handoff-evidence.mjs';
import { finalSpecialOperations, type SentenceJoin } from '../scripts/h06-final-special.mjs';
import { sourceOmissionDraft, validateProjection, sourceValue } from '../src/lib/blocks/handoff-evidence';
import type { ImportOperation } from '../src/lib/blocks/handoff-import';
import { validatePresentation } from '../src/lib/blocks/presentation';

import { projectReviewCollection } from '../src/lib/blocks/handoff-review-source';
import { visibleEvidence } from '../src/lib/blocks/evidence';
import { seedCompositions } from '../src/lib/blocks/seeds';
import { richPageIssues } from '../src/lib/blocks/rich-publication';
import type { BlockContent } from '../src/lib/blocks/schema';

const { evidence, sources } = await loadHandoffEvidence();
const sentences: SentenceJoin[] = JSON.parse(await readFile('docs/handoff-conflicts/sentence-link-joins.json','utf8'));
const operations = await finalSpecialOperations(evidence, sources, sentences);
const privacy = operations.find(op=>op.itemId === 'page-058')!;
const terms = operations.find(op=>op.itemId === 'page-059')!;

test('each legal body is bound to its own primary instructions and exact companion bytes', () => {
  validateProjection(privacy, undefined, evidence, sources);
  validateProjection(terms, undefined, evidence, sources);
  const cross = structuredClone(privacy);
  const body = cross.projections.find(p => p.pointer === '/policy/sourceDocument')!;
  body.fieldId = 'page-059:B37:legal-page-text';
  assert.throws(() => validateProjection(cross, undefined, evidence, sources), /belongs elsewhere/);
  const truncated = structuredClone(privacy);
  truncated.source.end = evidence.fields.find(f=>f.id === 'page-058:B37:Policy text')!.source.start;
  assert.throws(() => validateProjection(truncated, undefined, evidence, sources), /outside its declared source/);
  const changed = structuredClone(privacy);
  const policy = changed.content.policy as {sourceDocument:{text:string}};
  policy.sourceDocument.text = policy.sourceDocument.text.trim();
  assert.throws(() => validateProjection(changed, undefined, evidence, sources), /differs from exact source/);
});

test('brand structure allows positional standard IDs and preserves original paragraph/link projections', () => {
  const brand = operations.find(op=>op.itemId === 'page-052' && op.content.type === 'B31')!;
  validateProjection(brand, undefined, evidence, sources);
  const wrongId = structuredClone(brand);
  (wrongId.content.brandStory as {standards:{id:string}[]}).standards[0].id = 'standard-2';
  assert.throws(() => validateProjection(wrongId, undefined, evidence,sources), /exact field projection/);
});

test('partner email buttons retain the supplied subject and reject recipient/header additions', () => {
  const href = 'mailto:team@instantcleaningexperts.com.au?subject=Partnership%20enquiry';
  const actions = [{ label:'Ask about partnership', href, secondary:false }];
  assert.deepEqual(validatePresentation({actions}, []),{actions});
  for (const suffix of ['&cc=another@example.com', '&subject=second']) {
    assert.throws(() => validatePresentation({actions:[{...actions[0], href:href + suffix}]}, []));
  }
});

test('all seven selective omissions retain only their exact source-backed draft fields', () => {
  const cases = [
    ...['page-058','page-059','page-060','page-061'].map(item=>[item,'B01']),
    ['page-058','B20'],['page-059','B20'],['page-052','B32'],
  ];
  for (const [item,type] of cases) {
    const draft = sourceOmissionDraft(item,type,evidence,sources);
    assert.ok(draft);
    validateProjection(draft, undefined, evidence, sources);
    const bad = structuredClone(draft);
    bad.content.note = 'Extra copy';
    assert.throws(()=>validateProjection(bad, undefined, evidence, sources),/exact source omission/);
    if (type === 'B01') assert.ok(!('media' in draft.content) && !('mediaSlots' in draft.content));
    if (type === 'B20') assert.ok(!('contents' in draft.content));
    if (type === 'B32') {
      const partner = draft.content.partner as {criteria:string[]};
      assert.equal(partner.criteria.length,2);
      const extraCriterion = structuredClone(draft);
      (extraCriterion.content.partner as {criteria:string[]}).criteria.push('Unapproved third criterion');
      assert.throws(()=>validateProjection(extraCriterion, undefined, evidence,sources),/exact source omission/);
    }
  }
  for (const [item,type] of [['page-060','B37'],['page-051','B14'],['page-050','B13'],['page-049','B26']]) {
    assert.equal(sourceOmissionDraft(item,type,evidence,sources),undefined);
  }
});

test('page placements require the exact omitted-field draft and correct source policy companion', () => {
  const itemId = 'page-058';
  const hero = sourceOmissionDraft(itemId,'B01',evidence,sources)!;
  const toc = sourceOmissionDraft(itemId,'B20',evidence,sources)!;
  const records = [hero,toc,privacy];
  const page: ImportOperation = {kind:'pages',itemId,id:'h06-page-058',version:null,source:hero.source,projections:[],
    content:{id:'h06-page-058',path:evidence.routes[itemId],
      placements:records.map(r => ({type:r.content.type,ref:r.id,enabled:true}))}};
  const get = (id:string) => records.find(record=>record.id===id)?.content;
  validateProjection(page, undefined, evidence,sources,get);
  assert.throws(()=>validateProjection(page, undefined, evidence,sources),/must remain hidden/);
  assert.throws(()=>validateProjection(page, undefined, evidence,sources,id=>id===hero.id?{...get(id),note:'Unapproved'}:get(id)),/must remain hidden/);
  assert.throws(()=>validateProjection(page, undefined, evidence,sources,id=>id===privacy.id?terms.content:get(id)),/exact companion/);
  const noPolicy = structuredClone(page);
  noPolicy.content.placements = (noPolicy.content.placements as {type:string}[]).filter(p=>p.type!=='B37');
  assert.throws(()=>validateProjection(noPolicy,undefined,evidence,sources,get),/exact companion/);
});

test('private review collections preserve original names/text and cannot claim permission, ratings or dates', () => {
  for (const [item,type,count] of [['page-050','B13',10],['page-053','B13',2],['page-050','B30',0]] as const) {
    const draft = projectReviewCollection(item,type,evidence,sources,sourceValue);
    assert.ok(draft);
    validateProjection(draft.operation,undefined,evidence,sources);
    const b = draft.operation.content as unknown as BlockContent;
    assert.equal(b.evidence!.entries.length,count);
    assert.deepEqual(visibleEvidence(type,b.evidence,{serviceId:''}),[]);
    for (const entry of b.evidence!.entries) {
      assert.ok(entry.held && entry.sourceReference.includes('sha256='));
      assert.equal(entry.permissionReference + entry.observedOn + entry.reviewedBy + entry.reviewedOn,'');
      assert.equal(entry.rating,undefined);
    }
    if (count) {
      const changed = structuredClone(draft.operation);
      (changed.content as unknown as BlockContent).evidence!.entries[0].held=false;
      assert.throws(()=>validateProjection(changed,undefined,evidence,sources),/exact held source/);
    }
  }
});

test('strict source-layout release checks reject CTAs targeting missing forms or hidden evidence', () => {
  const store = seedCompositions();
  const page = {...Object.values(store.pages)[0].draft,template:'handoff-layout-a19-private-proof',path:'/reviews',serviceId:''};
  const held = projectReviewCollection('page-050','B13',evidence,sources,sourceValue)!.operation.content as unknown as BlockContent;
  const hero = {id:'h06-hero',type:'B01',title:'Reviews',eyebrow:'',body:'',items:[],links:[],
    actions:[{label:'Read feedback',href:'/reviews/#block-b13',secondary:false}]} as BlockContent;
  assert.match(richPageIssues(page,[hero,held],store,['/reviews']).join(' '),/fragment is unavailable/);
  hero.actions![0].href='/reviews/#report-form';
  assert.match(richPageIssues(page,[hero],store,['/reviews']).join(' '),/fragment is unavailable/);
  hero.actions![0].href='/reviews/#block-b36';
  const help:BlockContent = {id:'h06-help',type:'B36',title:'Help',body:'',eyebrow:'',items:[],links:[]};
  assert.deepEqual(richPageIssues(page,[hero,help],store,['/reviews']),[]);
});
