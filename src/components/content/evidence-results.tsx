import {blockSectionId} from "@/lib/blocks/structured";
import {LinkedParagraphs} from "./rich-content";
import type {BlockContent} from '@/lib/blocks/schema';
import {visibleEvidence,type EvidenceContext} from '@/lib/blocks/evidence';
import {defaultListing} from '@/lib/blocks/listing';
import {FilteredEvidence} from './filtered-evidence';
import {EvidenceBlock} from './evidence-block';
export function EvidenceResults({blocks,filters,context}:{blocks:BlockContent[];filters:BlockContent;context:EvidenceContext}){
 const items=blocks.flatMap((block,index)=>['B11','B13','B14'].includes(block.type)?visibleEvidence(block.type,block.evidence,context).map(entry=>({id:block.id+':'+entry.id,groupId:block.id,anchor:blockSectionId(blocks,index),introduction:<LinkedParagraphs block={block}/>,heading:block.title,title:entry.title,description:entry.text,serviceId:entry.serviceId,content:<EvidenceBlock block={{...block,evidence:{...block.evidence!,entries:[entry]}}} context={context}/>})):[]);
 return items.length?<FilteredEvidence copy={filters.listing||defaultListing('blog')} items={items}/>:null;
}
