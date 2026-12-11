import test from 'node:test';import assert from 'node:assert/strict';import{renderToStaticMarkup}from'react-dom/server';
import{PolicyBlock}from'../src/components/content/policy-block';import{PolicyFieldsEditor}from'../src/components/admin/policy-fields';import{StructuredBlock}from'../src/components/content/structured-block';import{validateBlock,type BlockContent}from'../src/lib/blocks/schema';
const block:BlockContent={id:'qa-policy',type:'B37',title:'Synthetic policy',body:'',eyebrow:'',items:[],links:[],policy:{schema:1,owner:'Synthetic owner',effectiveOn:'2026-12-06',reviewedOn:'2026-12-06',reviewedBy:'Synthetic reviewer',version:'qa-1',contactHref:'mailto:qa@example.org',clauses:[{id:'policy-second',heading:'Second supplied heading',paragraphs:['  Exact source\nsecond line.  ']},{id:'policy-first',heading:'First supplied heading',paragraphs:['Exclusions <remain> visible.']}]}};
test('policy editor and validator retain exact paragraphs, dates and ordered clauses',()=>{assert.deepEqual(validateBlock(block,block).policy,block.policy);const html=renderToStaticMarkup(<PolicyFieldsEditor block={block} change={()=>{}}/>);for(const value of['Policy owner','Clause anchor','Exact source','second line.','2026-12-06'])assert.ok(html.includes(value));});
test('policy renderer escapes source text and generated contents follows actual clause order/anchors',()=>{const html=renderToStaticMarkup(<PolicyBlock block={block}/>);assert.ok(html.includes('id="policy-second"'));assert.ok(html.includes('Exclusions &lt;remain&gt; visible.'));assert.ok(html.indexOf('Second supplied heading')<html.indexOf('First supplied heading'));const toc={...block,id:'qa-toc',type:'B20' as const,policy:undefined};const contents=renderToStaticMarkup(<StructuredBlock block={toc} blocks={[toc,block]}/>);assert.ok(contents.includes('href="#policy-second"'));assert.ok(contents.indexOf('#policy-second')<contents.indexOf('#policy-first'));assert.ok(!contents.includes('#block-b37'));});
test('reassurance renderer retains all limitations and full terms destination',()=>{const b:BlockContent={...block,type:'B18',policy:undefined,reassurance:{schema:1,policyId:'qa-policy',policyRevision:4,policyHref:'/qa-policy/',eligibility:'Eligible source cases',scope:'Limited scope',window:'Source time window',exclusions:'Exact exclusions',reporting:'Exact reporting steps'}};const html=renderToStaticMarkup(<PolicyBlock block={b}/>);for(const value of ['Eligible source cases','Limited scope','Source time window','Exact exclusions','Exact reporting steps','Read the full policy'])assert.ok(html.includes(value));assert.ok(renderToStaticMarkup(<PolicyFieldsEditor block={b} change={()=>{}}/>).includes('Approved policy revision'));});

import{projectLegalSource,validateLegalSource}from '../src/lib/blocks/legal-source';
import { ComposedServicePage } from '../src/components/content/block-renderer';
test('source-backed legal rendering retains exact text and nested heading levels without duplicate clauses',()=>{const sourceDocument=projectLegalSource('PURPOSE\r\n\r\nExact source.\r\n\r\nRESPONSIBILITY\r\n\r\n1. Privacy Act\r\n\r\n3.1 Collection\r\n\r\nOriginal numbered wording.\r\n','page-058');validateLegalSource(sourceDocument);const b={...block,policy:{...block.policy!,clauses:[],sourceDocument}};assert.deepEqual(validateBlock(b,b).policy!.sourceDocument,sourceDocument);const html=renderToStaticMarkup(<PolicyBlock block={b}/>);assert.match(html,/<h3 id="policy-058-1">PURPOSE/);assert.match(html,/<h5 id="policy-058-4">3.1 Collection/);assert.ok(html.includes('Original numbered wording.'));assert.throws(()=>validateBlock({...b,policy:{...b.policy,clauses:block.policy!.clauses}},b),/duplicate/);const bad=structuredClone(sourceDocument);bad.headings[1].start=0;assert.throws(()=>validateLegalSource(bad),/range/);});

test('the public A19 composer renders the source heading text and matching generated links', () => {
  const sourceDocument = projectLegalSource('PURPOSE\n\n  Exact supplied clause.  \n\nRESPONSIBILITY\n\nOriginal numbered wording.\n', 'page-058');
  const document: BlockContent = { ...block, policy: { ...block.policy!, clauses: [], sourceDocument } };
  const intro: BlockContent = { ...block, id: 'intro', type: 'B01', title: 'Privacy policy fixture', policy: undefined };
  const contents: BlockContent = { ...block, id: 'contents', type: 'B20', title: 'Contents', policy: undefined };
  const page = { id: 'qa-legal-page', template: 'qa-policy-layout', path: '/qa-legal', title: intro.title, description: '', intent: '', serviceId: '', placements: [] };
  const html = renderToStaticMarkup(<ComposedServicePage family="A19" page={page} blocks={[intro, contents, document]} />);
  assert.match(html, /href="#policy-058-1">PURPOSE/);
  assert.match(html, /id="policy-058-1">PURPOSE/);
  assert.match(html, /href="#policy-058-2">RESPONSIBILITY/);
  assert.match(html, /id="policy-058-2">RESPONSIBILITY/);
  assert.ok(html.includes('  Exact supplied clause.  '));
  assert.ok(html.includes('Original numbered wording.'));
  assert.doesNotMatch(html, /Private policy preview/);
});
