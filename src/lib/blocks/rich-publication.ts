import { isEvidenceType, visibleEvidence } from "./evidence";
import {policyContents}from "./policy";
import {resolveChecklist,publishedScopeSources} from './scope';
import type {BlockContent,CompositionStore,PageComposition}from './schema';
import {blockSectionId}from './structured';
import {canonicalPath}from '../canonical-url';
import {internalRichTarget,markdownAnchorIds,richDestinations,validateRichFields}from './rich-content';
function pageBlocks(page:PageComposition,store:CompositionStore){return page.placements.filter(p=>p.enabled).map(p=>store.blocks[p.ref]?.published).filter((b):b is BlockContent=>!!b);}
export function richPageAnchors(blocks:BlockContent[],store?:CompositionStore){return blocks.flatMap((b,i)=>{const referenced=b.checklist&&store?store.blocks[b.checklist.scopeId]?.published.scope:undefined;const scope=b.scope||(referenced&&store?resolveChecklist(b,publishedScopeSources(store),referenced.serviceId):null);return [...(b.type==='B01'?[]:[blockSectionId(blocks,i)]),...(b.sections||[]).map(s=>s.id),...(b.policy?policyContents(b.policy):[]).map(c=>c.id),...(b.richBody?markdownAnchorIds(b.richBody):[]),...(scope?.groups||[]).map(g=>`scope-${b.id}-${g.id}`),...(b.authored?.groups||[]).map(g=>`authored-${b.id}-${g.id}`)];}).filter(Boolean);}
function pageDestinations(page:PageComposition, block:BlockContent) {
 const links = richDestinations(block);
 if (page.template.startsWith('handoff-layout-')) {
   for (const action of block.actions ?? []) {
     if (action.href.includes('#')) links.push(action.href);
   }
 }
 return links;
}

function renderedAnchors(page:PageComposition, blocks:BlockContent[], store:CompositionStore) {
 if (!page.template.startsWith('handoff-layout-')) return richPageAnchors(blocks,store);
 const visible = blocks.filter(b => !isEvidenceType(b.type) || visibleEvidence(b.type,b.evidence,page).length > 0);
 return richPageAnchors(visible,store);
}

export function richPageIssues(page:PageComposition,blocks:BlockContent[],store:CompositionStore,paths:string[]){
 const fullLayout=blocks.some(b=>b.authored||b.mediaSlots||b.contents||(b.type==="B25"&&b.listing));const issues:string[]=[];const anchors=renderedAnchors(page,blocks,store);
 if(new Set(anchors).size!==anchors.length)issues.push('Rich page anchors must be unique across the composition.');
 for(const block of blocks){
  for(const entry of block.contents||[]) {const target=blocks.filter(b=>b.type===entry.targetType)[entry.occurrence];if(!target || ["B01","B20"].includes(entry.targetType) || (entry.targetId&&!richPageAnchors([target],store).includes(entry.targetId))) issues.push('Contents must target an enabled content section.');}
  try{validateRichFields(block.type,block as unknown as Record<string,unknown>,paths);}catch(e){issues.push(e instanceof Error?e.message:'Invalid rich content.');}
  // These existing specialised layouts do not render the generic section/item contract.
  if(!fullLayout&&block.inlineLinks?.some(l=>l.field.startsWith('/items/')||l.field.startsWith('/sections/'))&&(['services-directory','guides-index','blog-index'].includes(page.id)||page.id.startsWith('guides-index-')))issues.push('This specialised layout does not support section/item sentence links.');
  if(!fullLayout&&page.id==='homepage'&&block.inlineLinks?.some(l=>l.field.startsWith('/sections/')))issues.push('Homepage sections need a supported variant before sentence links can publish.');
  if(!fullLayout&&page.id.startsWith('locations-')&&block.inlineLinks?.some(l=>l.field.includes('/list/')))issues.push('Location section lists need a supported variant before sentence links can publish.');
  for(const href of pageDestinations(page,block)){
   const target=internalRichTarget(href);if(!target?.hash)continue;
   const local=!target.path||canonicalPath(target.path)===canonicalPath(page.path);
   const destination=local?null:Object.values(store.pages).find(r=>r.publishedRevision>0&&canonicalPath(r.published.path)===canonicalPath(target.path));
   const ids=local?anchors:destination?renderedAnchors(destination.published,pageBlocks(destination.published,store),store):[];
   if(!ids.includes(decodeURIComponent(target.hash)))issues.push(`Rich link fragment is unavailable: ${href}`);
  }
 }
 return [...new Set(issues)];
}
export function richLinkDependencies(page:PageComposition,store:CompositionStore){const targets=new Set<string>();for(const b of pageBlocks(page,store))for(const href of pageDestinations(page,b)){const t=internalRichTarget(href);if(t?.path&&canonicalPath(t.path)!==canonicalPath(page.path))targets.add(canonicalPath(t.path)||t.path);}return Object.entries(store.pages).filter(([,r])=>r.publishedRevision>0&&targets.has(canonicalPath(r.published.path)||r.published.path)).map(([id,r])=>[id,r.publishedRevision,r.published.placements.filter(p=>p.enabled).map(p=>[p.ref,store.blocks[p.ref]?.publishedRevision])]);}
