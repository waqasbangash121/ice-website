import {visibleMediaSlots} from "../blocks/media-slots";
import type{CompositionStore}from'../blocks/schema';
import{isEvidenceType,visibleEvidence}from'../blocks/evidence';
import{publishedSiteSettings}from'../site-settings/schema';
export function publishedImageVisible(store:CompositionStore,src:string){
 if(publishedSiteSettings(store).logo===src)return true;
 return Object.values(store.pages).some(page=>page.publishedRevision>0&&page.published.placements.some(slot=>{const record=store.blocks[slot.ref];if(!slot.enabled||!record?.publishedRevision)return false;const block=record.published;if(isEvidenceType(block.type))return visibleEvidence(block.type,block.evidence,page.published).some(e=>e.media?.some(m=>m.src===src));return block.media?.src===src||visibleMediaSlots(block.type,block).some(entry=>entry.src===src);}));
}
