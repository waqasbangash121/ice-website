import {policyContents}from "./policy";
import type {BlockContent,CompositionStore,PageComposition}from './schema';
import {blockSectionId}from './structured';
import {canonicalPath}from '../canonical-url';
import {internalRichTarget,markdownAnchorIds,richDestinations,validateRichFields}from './rich-content';
function pageBlocks(page:PageComposition,store:CompositionStore){return page.placements.filter(p=>p.enabled).map(p=>store.blocks[p.ref]?.published).filter((b):b is BlockContent=>!!b);}
export function richPageAnchors(blocks:BlockContent[]){return blocks.flatMap((b,i)=>[...(b.type==='B01'?[]:[blockSectionId(blocks,i)]),...(b.sections||[]).map(s=>s.id),...(b.policy?policyContents(b.policy):[]).map(c=>c.id),...(b.richBody?markdownAnchorIds(b.richBody):[])]).filter(Boolean);}
export function richPageIssues(page:PageComposition,blocks:BlockContent[],store:CompositionStore,paths:string[]){
 const issues:string[]=[];const anchors=richPageAnchors(blocks);
 if(blocks.some(b=>b.richBody||b.inlineLinks?.length)&&new Set(anchors).size!==anchors.length)issues.push('Rich page anchors must be unique across the composition.');
 for(const block of blocks){
  try{validateRichFields(block.type,block as unknown as Record<string,unknown>,paths);}catch(e){issues.push(e instanceof Error?e.message:'Invalid rich content.');}
  // These existing specialised layouts do not render the generic section/item contract.
  if(block.inlineLinks?.some(l=>l.field.startsWith('/items/')||l.field.startsWith('/sections/'))&&(['services-directory','guides-index','blog-index'].includes(page.id)||page.id.startsWith('guides-index-')))issues.push('This specialised layout does not support section/item sentence links.');
  if(page.id==='homepage'&&block.inlineLinks?.some(l=>l.field.startsWith('/sections/')))issues.push('Homepage sections need a supported variant before sentence links can publish.');
  if(page.id.startsWith('locations-')&&block.inlineLinks?.some(l=>l.field.includes('/list/')))issues.push('Location section lists need a supported variant before sentence links can publish.');
  for(const href of richDestinations(block)){
   const target=internalRichTarget(href);if(!target?.hash)continue;
   const local=!target.path||canonicalPath(target.path)===canonicalPath(page.path);
   const destination=local?null:Object.values(store.pages).find(r=>r.publishedRevision>0&&canonicalPath(r.published.path)===canonicalPath(target.path));
   const ids=local?anchors:destination?richPageAnchors(pageBlocks(destination.published,store)):[];
   if(!ids.includes(decodeURIComponent(target.hash)))issues.push(`Rich link fragment is unavailable: ${href}`);
  }
 }
 return [...new Set(issues)];
}
export function richLinkDependencies(page:PageComposition,store:CompositionStore){const targets=new Set<string>();for(const b of pageBlocks(page,store))for(const href of richDestinations(b)){const t=internalRichTarget(href);if(t?.path&&canonicalPath(t.path)!==canonicalPath(page.path))targets.add(canonicalPath(t.path)||t.path);}return Object.entries(store.pages).filter(([,r])=>r.publishedRevision>0&&targets.has(canonicalPath(r.published.path)||r.published.path)).map(([id,r])=>[id,r.publishedRevision,r.published.placements.filter(p=>p.enabled).map(p=>[p.ref,store.blocks[p.ref]?.publishedRevision])]);}
