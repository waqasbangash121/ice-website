import {validDate} from './editorial';
export interface MediaSlot {
  id:string;slot:'hero'|'section'|'card'|'checklist';targetId:string;
  src:string;alt:string;caption:string;title:string;width:number;height:number;
  sourceName:string;sourceReference:string;sourceSlot:string;originalUrl:string;notes:string;sourceSha256:string;
  permissionReference:string;jobReference:string;reviewedBy:string;reviewedOn:string;
  kind:'job'|'stock'|'illustrative';held:boolean;fit:'contain'|'cover';positionX:number;positionY:number;
  aspectRatio?:number;
}
export interface MediaSlotFields {mediaSlots?:{schema:1;entries:MediaSlot[]}}
export const managedImage=(src:string)=>/^\/api\/media\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.webp$/.test(src);
const text=(value:unknown,max:number)=>{if(typeof value!=='string'||value.length>max)throw new Error('Keep exact media text within its limits.');return value;};
export function validateMediaSlots(input:Record<string,unknown>):MediaSlotFields{
  if(input.mediaSlots===undefined)return{};
  const raw=input.mediaSlots as MediaSlotFields['mediaSlots'];
  if(!raw||raw.schema!==1||!Array.isArray(raw.entries)||raw.entries.length>40)throw new Error('Use at most forty versioned image placements.');
  const ids=new Set<string>();const entries=raw.entries.map(entry=>{
    if(!entry||!/^media-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id)||ids.has(entry.id)||!['hero','section','card','checklist'].includes(entry.slot)||!['job','stock','illustrative'].includes(entry.kind)||typeof entry.held!=='boolean'||!['contain','cover'].includes(entry.fit))throw new Error('Image placements need unique stable IDs, a slot, classification and hold.');ids.add(entry.id);
    if(entry.src&&!managedImage(entry.src))throw new Error('Mapped images use the existing managed WebP store.');
    if(![entry.width,entry.height].every(n=>Number.isInteger(n)&&n>=0&&n<=12000)||![entry.positionX,entry.positionY].every(n=>Number.isFinite(n)&&n>=0&&n<=100))throw new Error('Use measured dimensions and a valid image crop.');
    const result:MediaSlot={id:entry.id,slot:entry.slot,kind:entry.kind,held:entry.held,fit:entry.fit,width:entry.width,height:entry.height,positionX:entry.positionX,positionY:entry.positionY,src:text(entry.src,300),targetId:text(entry.targetId,120),alt:text(entry.alt,1000),caption:text(entry.caption,3000),title:text(entry.title,500),sourceName:text(entry.sourceName,500),sourceReference:text(entry.sourceReference,2000),sourceSlot:text(entry.sourceSlot,500),originalUrl:text(entry.originalUrl,2000),permissionReference:text(entry.permissionReference,2000),jobReference:text(entry.jobReference,2000),reviewedBy:text(entry.reviewedBy,150),reviewedOn:text(entry.reviewedOn,10),notes:text(entry.notes,3000),sourceSha256:text(entry.sourceSha256,64)};
    if(entry.aspectRatio!==undefined){if(!Number.isFinite(entry.aspectRatio)||entry.aspectRatio<0.25||entry.aspectRatio>4)throw new Error('Image frame ratio must be between 0.25 and 4.');result.aspectRatio=entry.aspectRatio;}
    if(result.sourceSha256&&!/^[a-f0-9]{64}$/.test(result.sourceSha256))throw new Error('Use the original source file SHA-256.');
    if(result.reviewedOn&&!validDate(result.reviewedOn))throw new Error('Use a genuine image review date.');
    if(result.originalUrl){const url=new URL(result.originalUrl);if(url.protocol!=='https:'||url.username||url.password)throw new Error('Original image URLs must be public HTTPS.');}
    return result;
  });return{mediaSlots:{schema:1,entries}};
}
export function mediaSlotPermitted(entry:MediaSlot){return !entry.held&&managedImage(entry.src)&&entry.width>0&&entry.height>0&&[entry.alt,entry.sourceName,entry.sourceReference,entry.permissionReference,entry.reviewedBy].every(v=>v.trim())&&validDate(entry.reviewedOn)&&(entry.kind==='job'?!!entry.jobReference.trim():!!entry.caption.trim());}
export function visibleMediaSlots(type:string,fields:MediaSlotFields,preview=false){
  // Proof must use its existing evidence/media/context authority. Ordinary slots
  // cannot turn a held review/case image into public job evidence.
  if(!preview&&['B11','B12','B13','B14','B28','B29','B30'].includes(type))return[];
  return(fields.mediaSlots?.entries||[]).filter(entry=>preview?managedImage(entry.src)&&entry.width>0&&entry.height>0:mediaSlotPermitted(entry));
}
export function invalidateMediaReview(before:MediaSlotFields['mediaSlots'],after:MediaSlotFields['mediaSlots']){
  for(const entry of after?.entries||[]){const previous=before?.entries.find(item=>item.id===entry.id);const payload=(value:MediaSlot)=>{const {reviewedBy,reviewedOn,...rest}=value;void reviewedBy;void reviewedOn;return JSON.stringify(Object.entries(rest).sort(([a],[b])=>a.localeCompare(b)));};if(!previous||payload(previous)!==payload(entry)){entry.reviewedBy='';entry.reviewedOn='';}}
}
