import test from 'node:test';
import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {defaultRecovery,publishedRecovery,validateRecovery} from '../src/lib/blocks/recovery';
import {publishedSearchIndex,searchPublished} from '../src/lib/site-search';
import {recoveryDocument} from '../src/lib/recovery-html';
import {seedCompositions} from '../src/lib/blocks/seeds';
import {RecoveryFieldsEditor} from '../src/components/admin/recovery-fields';
import {services} from '../src/data/services';
import type {BlockContent,PageComposition} from '../src/lib/blocks/schema';

const revision=<T,>(value:T,publishedRevision=4)=>({draft:structuredClone(value),published:structuredClone(value),version:4,publishedRevision,status:'draft' as const,owner:'QA',source:'Synthetic fixture',history:[]});
test('B39 retains exact text and destinations, rejects unsafe links and wrong block ownership',()=>{
  const recovery={...defaultRecovery,introduction:'  Exact source copy.\nSecond line.  '};
  assert.deepEqual(validateRecovery('B39',{recovery}).recovery,recovery);
  for(const href of ['javascript:alert(1)','//example.org/','/admin/','/search/','/404/'])assert.throws(()=>validateRecovery('B39',{recovery:{...recovery,links:[{label:'Unsafe',href}]}}),/safe internal/);
  assert.throws(()=>validateRecovery('B33',{recovery}),/B39/);
  assert.throws(()=>validateRecovery('B39',{recovery:{...recovery,links:new Array(13).fill(recovery.links[0])}}),/12/);
});
test('B39 selects only the uniquely published system composition and enabled published block',()=>{
  const store=seedCompositions();
  const block:BlockContent={id:'qa-recovery',type:'B39',title:'Recovery',body:'',eyebrow:'',items:[],links:[],recovery:{...defaultRecovery,heading:'Published recovery'}};
  const page:PageComposition={id:'qa-system',path:'/404',template:'A18',serviceId:'',title:'Recovery',description:'Synthetic fixture',intent:'Synthetic fixture',placements:[{type:'B39',ref:block.id,enabled:true}]};
  store.blocks[block.id]=revision(block);store.blocks[block.id].draft.recovery!.heading='PRIVATE DRAFT';
  assert.equal(publishedRecovery(store),defaultRecovery);
  store.pages[page.id]=revision(page);assert.equal(publishedRecovery(store).heading,'Published recovery');
  store.pages[page.id].published.placements[0].enabled=false;assert.equal(publishedRecovery(store),defaultRecovery);
  store.pages[page.id].published.placements[0].enabled=true;store.blocks[block.id].publishedRevision=0;assert.equal(publishedRecovery(store),defaultRecovery);
  store.blocks[block.id].publishedRevision=4;store.pages['duplicate-system']=revision({...page,id:'duplicate-system'});assert.equal(publishedRecovery(store),defaultRecovery);
});
test('site search contains published metadata only, canonical aliases and no proof/draft body',()=>{
  const store=seedCompositions();
  const page:PageComposition={id:'qa-blog',path:'/blog/qa-cleaning',template:'A12',serviceId:'',title:'Published carpet advice',description:'Published metadata only',intent:'Synthetic',placements:[]};
  store.pages[page.id]=revision(page);store.pages[page.id].draft.title='PRIVATE PHRASE';
  store.pages['qa-private']=revision({...page,id:'qa-private',path:'/blog/private',title:'PRIVATE PHRASE'},0);
  store.pages['qa-alias']=revision({...page,id:'qa-alias',path:'/locations/nsw/suburbs/sydney',title:'Sydney advice'});
  const index=publishedSearchIndex(store,services);
  assert.ok(searchPublished(index,'carpet').some(result=>result.path===page.path+'/'));
  assert.deepEqual(searchPublished(index,'PRIVATE PHRASE'),[]);
  assert.ok(index.some(result=>result.path==='/locations/nsw/regions/sydney/'));
  assert.ok(searchPublished(index,'bond').some(result=>result.path==='/services/end-of-lease-cleaning/'));
  assert.equal(index.filter(result=>result.path==='/services/end-of-lease-cleaning/').length,1);
  assert.ok(!JSON.stringify(index).includes('PRIVATE PHRASE'));
  store.pages['qa-alias-collision']=revision({...page,id:'qa-alias-collision',path:'/locations/nsw/regions/sydney',title:'Conflicting Sydney owner'});
  assert.ok(!publishedSearchIndex(store,services).some(result=>result.path==='/locations/nsw/regions/sydney/'),'ambiguous canonical ownership is excluded just as it is in the public proxy');
});
test('recovery HTML escapes query/copy, emits noindex follow and hides unpublished recommendations',()=>{
  const index=[{path:'/services/carpet-cleaning/',title:'Carpet cleaning',description:'Published carpet metadata'}];
  const html=recoveryDocument({...defaultRecovery,heading:'<script>bad</script>'},index);
  assert.ok(html.includes('&lt;script&gt;bad&lt;/script&gt;'));assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('noindex,follow'));assert.ok(html.includes('action="/search/"'));assert.ok(html.includes('href="/services/carpet-cleaning/"'));assert.ok(!html.includes('href="/pricing/"'));
  const result=recoveryDocument(defaultRecovery,index,'"><script>bad</script>');assert.ok(!result.includes('<script>'));assert.ok(result.includes('&lt;script&gt;'));
  assert.ok(recoveryDocument(defaultRecovery,index,'carpet').includes('Published carpet metadata'));
});
test('B39 editor exposes exact fields without a second store or publication control',()=>{
  const block:BlockContent={id:'qa-recovery',type:'B39',title:'Recovery',body:'',eyebrow:'',items:[],links:[],recovery:defaultRecovery};
  const html=renderToStaticMarkup(<RecoveryFieldsEditor block={block} change={()=>{}}/>);
  assert.ok(html.includes('Not-found recovery copy'));assert.ok(html.includes('Recovery link 6 destination'));assert.ok(html.includes('Approval and publication remain gated'));
});
