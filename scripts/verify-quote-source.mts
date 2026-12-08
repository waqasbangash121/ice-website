import { loadHandoffEvidence } from './handoff-evidence.mjs';
import { sourceValue, validateProjection } from '../src/lib/blocks/handoff-evidence';
import { validateQuoteExperience } from '../src/lib/blocks/quote-experience';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const mapping = {
  B33: {quoteForm: {
    step1Heading:'Step 1 heading',step1Introduction:'Step 1 introduction',serviceHelp:'Field helper: service type',locationHelp:'Field helper: suburb or postcode',frequencyHelp:'Field helper: frequency',detailsHelp:'Field helper: details',continueLabel:'Step 1 action label',step2Heading:'Step 2 heading',step2Introduction:'Step 2 introduction',phoneHelp:'Field helper: contact number',emailHelp:'Field helper: email address',submitLabel:'Step 2 action label',
  }},
  B34: {quoteSummary: {heading:'Heading',editLabel:'Edit action label',helper:'Summary helper'}},
  B35: {quoteRecovery: {successHeading:'Success state heading',successText:'Success explanation',errorHeading:'Error state heading',errorText:'Error explanation',retryLabel:'Retry label'}},
};
const {evidence,sources}=await loadHandoffEvidence();
const checks=[];
for (const [type,groups] of Object.entries(mapping)) {
  const content:Record<string,unknown>={type};
  const projections=[];
  for (const [group,fields] of Object.entries(groups)) {
    const copy:Record<string,string>={}; content[group]=copy;
    for (const [key,label] of Object.entries(fields)) {
      const field=evidence.fields.find(f=>f.id===`page-053:${type}:${label}`); assert.ok(field);
      copy[key]=sourceValue(field,sources) as string;
      projections.push({pointer:`/${group}/${key}`,fieldId:field.id});
    }
  }
  assert.deepEqual(validateQuoteExperience(type,content),groups && Object.fromEntries(Object.keys(groups).map(key=>[key,content[key]])));
  const field=evidence.fields.find(f=>f.itemId==='page-053'&&f.block===type)!;
  const source={...field.source,start:0,end:sources.get(field.source.path)!.length};
  validateProjection({kind:'blocks',id:`quote-source-${type}`,itemId:'page-053',version:null,source,content,projections},{type},evidence,sources);
  checks.push({type,sourceSha256:source.sha256,projections,exactCopy:true});
}
await mkdir('docs/h02-quote',{recursive:true});
await writeFile('docs/h02-quote/source-verification.json',JSON.stringify({schema:1,checks,activeApply:false,pricingStillGated:true,submissionAndSuccessStillGated:true},null,2)+'\n');
console.log('20 supplied quote fields verified against original source receipts; no CMS apply.');
