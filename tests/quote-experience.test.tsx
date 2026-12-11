import test from'node:test';import assert from'node:assert/strict';import{renderToStaticMarkup}from'react-dom/server';import{defaultQuoteForm,defaultQuoteSummary,defaultQuoteRecovery,validateQuoteExperience}from'../src/lib/blocks/quote-experience';import{QuoteForm}from'../src/components/quote/quote-form';import{QuoteCopyFieldsEditor}from'../src/components/admin/quote-copy-fields';import type{BlockContent}from'../src/lib/blocks/schema';
import { quoteCompositionCopy } from '../src/lib/blocks/quote-composition';
import { validateDetails } from '../src/lib/quote/validation';
import { emptyDetails } from '../src/lib/quote/schema';
import type { PageComposition } from '../src/lib/blocks/schema';
import { validatePage, supportsBlock, slotsFor, type CompositionStore } from '../src/lib/blocks/schema';
import { ComposedServicePage } from '../src/components/content/block-renderer';
import { emptyQuoteContact, QuoteContactFields } from '../src/components/quote/quote-contact-fields';
import { quotePolicyPaths } from '../src/lib/quote/schema';
import { canonicalPath } from '../src/lib/canonical-url';

test("quote consent remains local, separates optional marketing and links only eligible policies", () => {
  const render = (isEndOfLease: boolean, eligiblePolicyPaths: string[]) => renderToStaticMarkup(
    <QuoteContactFields contact={emptyQuoteContact} onChange={() => {}} copy={defaultQuoteForm}
      isEndOfLease={isEndOfLease} eligiblePolicyPaths={eligiblePolicyPaths} />,
  );
  const partial = render(true, [quotePolicyPaths.privacy]);
  const checkboxes = partial.match(/<input type="checkbox"[^>]*>/g) ?? [];
  assert.equal(checkboxes.length, 4);
  assert.equal(checkboxes.filter(input => /\brequired=""/.test(input)).length, 3);
  assert.equal(checkboxes.filter(input => /\bdisabled=""/.test(input)).length, 2);
  assert.doesNotMatch(checkboxes[3], /required|disabled|checked/);
  assert.deepEqual([...partial.matchAll(/href="([^"]+)"/g)].map(match => canonicalPath(match[1])), [quotePolicyPaths.privacy]);
  assert.doesNotMatch(partial, /<form\b|<input[^>]*\bname=/i);
  const house = render(false, Object.values(quotePolicyPaths));
  assert.doesNotMatch(house, /End-of-Lease Cleaning Conditions/);
  assert.equal(house.match(/type="checkbox" required=""/g)?.length, 2);
});

test('quote placements save privately while strict review/publication remains gated', () => {
  const form:BlockContent={id:'form',type:'B33',title:'Form',body:'',eyebrow:'',items:[],links:[],quoteForm:defaultQuoteForm};
  const intro:BlockContent={...form,id:'intro',type:'B01',quoteForm:undefined,title:'Exact introduction'};
  const page:PageComposition={id:'qa',path:'/get-a-free-quote',template:'A17',serviceId:'',title:'Quote',description:'Synthetic quote description',intent:'Synthetic private fixture',placements:slotsFor('A17').map(slot=>({slot:slot.id,type:slot.block,enabled:slot.rule==='R'||slot.block==='B34',ref:slot.block==='B01'?'intro':slot.block==='B33'?'form':''}))};
  const record=(draft:BlockContent)=>({draft,published:structuredClone(draft),publishedRevision:0,status:'draft' as const,version:0,owner:'QA',source:'Synthetic fixture',history:[]});
  const records:CompositionStore['blocks']={form:record(form),intro:record(intro)};
  assert.doesNotThrow(()=>validatePage(page,page,records,{},false,true));
  assert.throws(()=>validatePage(page,page,records),/supported content record/);
  assert.equal(supportsBlock('B33'),false);
  const html=renderToStaticMarkup(<ComposedServicePage draftPreview services={[]} page={page} blocks={[intro,form]}/>);
  assert.ok(html.includes('Exact introduction'));
  assert.equal((html.match(/class="quote-layout"/g)||[]).length,1);
});

test('composition selects only matching enabled placements and never unplaced or wrong-type copy', () => {
  const page: PageComposition = {id:'quote',path:'/get-a-free-quote',template:'A17',serviceId:'',title:'Quote',description:'',intent:'',placements:[{type:'B33',ref:'form',enabled:true},{type:'B34',ref:'summary',enabled:false},{type:'B35',ref:'wrong',enabled:true}]};
  const block = (id:string,type:BlockContent['type']):BlockContent => ({id,type,title:'Copy',body:'',eyebrow:'',items:[],links:[]});
  const blocks:BlockContent[] = [{...block('form','B33'),quoteForm:{...defaultQuoteForm,step1Heading:'  Selected copy  '}},{...block('summary','B34'),quoteSummary:defaultQuoteSummary},{...block('wrong','B33'),quoteRecovery:defaultQuoteRecovery},{...block('unplaced','B34'),quoteSummary:defaultQuoteSummary}];
  assert.deepEqual(quoteCompositionCopy(page,blocks),{quoteForm:blocks[0].quoteForm});
  assert.deepEqual(quoteCompositionCopy({...page,placements:[]},blocks),{});
});

test('frequency survives validation, old drafts remain compatible, lease is one-off', () => {
  const input={...emptyDetails,serviceId:'house-cleaning',frequency:'fortnightly'};
  assert.equal(validateDetails(input).details.frequency,'fortnightly');
  assert.equal(validateDetails({...input,serviceId:'end-of-lease-cleaning'}).details.frequency,'one-off');
  assert.ok(validateDetails({...input,frequency:'unsupported'}).errors.frequency);
  assert.deepEqual(validateDetails(emptyDetails).details,emptyDetails);
});

test('old copy gains optional helpers without rewriting existing text', () => {
  const quoteForm={...defaultQuoteForm}; delete quoteForm.frequencyHelp; delete quoteForm.detailsHelp;
  assert.deepEqual(validateQuoteExperience('B33',{quoteForm}).quoteForm,quoteForm);
  const html=renderToStaticMarkup(<QuoteCopyFieldsEditor block={{id:'old',type:'B33',title:'',body:'',eyebrow:'',items:[],links:[],quoteForm}} change={()=>{}}/>);
  assert.ok(html.includes('Frequency help')); assert.ok(html.includes('Details help'));
});
test('quote block contracts preserve copy exactly and reject wrong registered block',()=>{const quoteForm={...defaultQuoteForm,step1Introduction:'  Exact supplied copy.  '};assert.deepEqual(validateQuoteExperience('B33',{quoteForm}).quoteForm,quoteForm);assert.throws(()=>validateQuoteExperience('B34',{quoteForm}),/registered/);assert.throws(()=>validateQuoteExperience('B35',{quoteRecovery:{...defaultQuoteRecovery,retryLabel:3}}),/Quote copy/);});
test('same draft journey renders configurable labels/summary and keeps submission disabled without success',()=>{const html=renderToStaticMarkup(<QuoteForm services={[]} sourcePath="/get-a-free-quote" copy={{quoteForm:{...defaultQuoteForm,step1Heading:'Synthetic property step'},quoteSummary:{...defaultQuoteSummary,heading:'Synthetic request summary',editLabel:'Change these details'},quoteRecovery:{...defaultQuoteRecovery,successHeading:'DO NOT CLAIM ACCEPTANCE',successText:'DO NOT CLAIM BOOKING'}}}/>);for(const value of['Synthetic property step','Synthetic request summary','Change these details','Online submission is currently disabled'])assert.ok(html.includes(value));assert.ok(!html.includes('DO NOT CLAIM'));});
test('quote copy editor exposes recovery copy without activating lead delivery',()=>{const b:BlockContent={id:'qa-recovery',type:'B35',title:'Synthetic recovery',body:'',eyebrow:'',items:[],links:[],quoteRecovery:{...defaultQuoteRecovery}};const html=renderToStaticMarkup(<QuoteCopyFieldsEditor block={b} change={()=>{}}/>);assert.ok(html.includes('Retry label'));assert.ok(html.includes('Success heading'));assert.ok(html.includes('do not enable submission'));});
