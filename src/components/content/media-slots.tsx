import Image from 'next/image';
import type {BlockContent} from '@/lib/blocks/schema';
import {visibleMediaSlots,type MediaSlot} from '@/lib/blocks/media-slots';
export function MediaSlots({block,slot='section',targetId='',preview=false}:{block:BlockContent;slot?:MediaSlot['slot'];targetId?:string;preview?:boolean}){
  const entries=visibleMediaSlots(block.type,block,preview).filter(entry=>entry.slot===slot&&entry.targetId===targetId);
  return <>{entries.map(entry=><figure className="mapped-media" key={entry.id} style={{maxWidth:entry.width}}><div className="mapped-media-frame" style={entry.aspectRatio?{aspectRatio:entry.aspectRatio,overflow:'hidden'}:undefined}><Image unoptimized src={entry.src} alt={entry.alt} title={entry.title||undefined} width={entry.width} height={entry.height} sizes={slot==='card'?'(max-width: 700px) 100vw, 33vw':'(max-width: 900px) 100vw, 70vw'} style={{width:'100%',height:entry.aspectRatio?'100%':'auto',objectFit:entry.fit,objectPosition:`${entry.positionX}% ${entry.positionY}%`}}/></div>{entry.caption&&<figcaption className="block-copy">{entry.caption}</figcaption>}{preview&&<small>{entry.held?'Private image hold':entry.reviewedBy?'Image review recorded':'Image review required'}</small>}</figure>)}</>;
}
