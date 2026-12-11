import {validateLegalSource,type LegalSourceDocument}from "./legal-source";
import {validDate}from './editorial';
import {canonicalPath}from '../canonical-url';
import type{BlockContent,CompositionStore}from './schema';
export interface PolicyDocument {schema:1;sourceDocument?:LegalSourceDocument;owner:string;effectiveOn:string;reviewedOn:string;reviewedBy:string;version:string;contactHref:string;clauses:{id:string;heading:string;paragraphs:string[]}[]}
export interface Reassurance {schema:1;policyId:string;policyRevision:number;policyHref:string;eligibility:string;scope:string;window:string;exclusions:string;reporting:string}
export interface PolicyFields {policy?:PolicyDocument;reassurance?:Reassurance}
const text=(v:unknown,max:number,incomplete=false)=>{if(typeof v!=='string'||v.length>max||(!incomplete&&!v.trim()))throw new Error('Complete the policy fields without shortening source copy.');return v;};
export function validatePolicyFields(type:string,input:Record<string,unknown>,paths:string[],incomplete=false):PolicyFields{
 const out:PolicyFields={};
 if(input.policy!==undefined){if(type!=='B37'||!input.policy||typeof input.policy!=='object')throw new Error('Policy clauses belong in B37.');const p=input.policy as PolicyDocument;if(p.schema!==1||!Array.isArray(p.clauses)||p.clauses.length>80||(!incomplete&&!p.clauses.length&&!p.sourceDocument))throw new Error('Use a versioned policy with readable clauses.');
  if(p.sourceDocument&&p.clauses.length)throw new Error("Use a separate source document variant without duplicate clauses.");
  const ids=new Set<string>();const clauses=p.clauses.map(c=>{if(!c||typeof c.id!=='string'||!/^policy-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.id)||ids.has(c.id))throw new Error('Policy clause anchors must be unique and start with policy-.');ids.add(c.id);if(!Array.isArray(c.paragraphs)||!c.paragraphs.length||c.paragraphs.length>40)throw new Error('Every policy clause needs paragraphs.');return{id:c.id,heading:text(c.heading,250,incomplete),paragraphs:c.paragraphs.map(v=>text(v,15000,incomplete))};});
  for(const date of[p.effectiveOn,p.reviewedOn])if(!(incomplete&&date==='')&&!validDate(date))throw new Error('Enter evidenced policy dates; do not infer them.');
  const contactHref=text(p.contactHref,250,incomplete);if(contactHref&&!/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$|^tel:\+?[0-9]{6,16}$/.test(contactHref))throw new Error('Policy contact requires a mailto or telephone route.');
  out.policy={schema:1,...(p.sourceDocument?{sourceDocument:validateLegalSource(p.sourceDocument)}:{}),owner:text(p.owner,150,incomplete),effectiveOn:p.effectiveOn,reviewedOn:p.reviewedOn,reviewedBy:text(p.reviewedBy,150,incomplete),version:text(p.version,100,incomplete),contactHref,clauses};
 }
 if(input.reassurance!==undefined){if(type!=='B18'||!input.reassurance||typeof input.reassurance!=='object')throw new Error('Reassurance fields belong in B18.');const r=input.reassurance as Reassurance;if(r.schema!==1||!Number.isInteger(r.policyRevision)||r.policyRevision<0||(!incomplete&&!r.policyRevision))throw new Error('Pin an approved policy revision.');const policyId=text(r.policyId,80,incomplete);if(policyId&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(policyId))throw new Error('Choose a stable policy record ID.');const policyHref=text(r.policyHref,500,incomplete);if(policyHref&&(!canonicalPath(policyHref)||!paths.some(p=>canonicalPath(p)===canonicalPath(policyHref))))throw new Error('Full policy must have an eligible published destination.');out.reassurance={schema:1,policyId,policyRevision:r.policyRevision,policyHref,eligibility:text(r.eligibility,5000,incomplete),scope:text(r.scope,5000,incomplete),window:text(r.window,5000,incomplete),exclusions:text(r.exclusions,15000,incomplete),reporting:text(r.reporting,10000,incomplete)};
 }return out;
}
export function policyDependency(block: BlockContent, store: CompositionStore) {
  const reassurance = block.reassurance;
  if (!reassurance) return null;
  const record = Object.hasOwn(store.blocks, reassurance.policyId) ? store.blocks[reassurance.policyId] : undefined;
  const path = canonicalPath(reassurance.policyHref);
  const page = path ? Object.values(store.pages).find(candidate =>
    candidate.publishedRevision > 0 && canonicalPath(candidate.published.path) === path &&
    candidate.published.placements.some(slot => slot.enabled && slot.type === "B37" && slot.ref === reassurance.policyId)) : undefined;
  return [reassurance.policyId, record?.publishedRevision || 0, page?.publishedRevision || 0];
}

export function policyReferenceIssue(block: BlockContent, store: CompositionStore) {
  const reassurance = block.reassurance;
  if (!reassurance) return null;
  const record = Object.hasOwn(store.blocks, reassurance.policyId) ? store.blocks[reassurance.policyId] : undefined;
  const published = record?.published;
  if (!record || !published?.policy || published.type !== "B37" || published.id !== reassurance.policyId ||
      record.publishedRevision <= 0 || record.publishedRevision !== reassurance.policyRevision || !policyDependency(block, store)?.[2]) {
    return "Publish the exact referenced policy revision on its full policy page first.";
  }
  try {
    validatePolicyFields("B37", { policy: published.policy }, []);
  } catch {
    return "The exact referenced policy needs complete review metadata and legal content.";
  }
  return null;
}

export function policyContents(policy:PolicyDocument){return policy.sourceDocument?policy.sourceDocument.headings.map(h=>({id:h.id,heading:policy.sourceDocument!.text.slice(h.start,h.end)})):policy.clauses;}
