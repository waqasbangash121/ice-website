import{validDate}from'./editorial';
export interface EvidenceMedia {src:string;alt:string;caption:string;sourceName:string;sourceReference:string;permissionReference:string;kind:"job"|"stock"|"illustrative";held:boolean;width:number;height:number}
export interface EvidenceEntry {media?:EvidenceMedia[];id:string;title:string;text:string;sourceReference:string;sourceUrl:string;serviceId:string;localityId:string;observedOn:string;permissionReference:string;reviewedBy:string;reviewedOn:string;jobReference:string;rating?:{value:number;scale:number};held:boolean}
export interface EvidenceFields {evidence?:{schema:1;entries:EvidenceEntry[];collectionMethod:string;moderation:string}}
const types=['B11','B13','B14','B30'];
const text=(v:unknown,max:number)=>{if(typeof v!=='string'||v.length>max)throw new Error('Evidence fields must retain text within their limits.');return v;};
export function validateEvidenceFields(type:string,input:Record<string,unknown>,incomplete=false):EvidenceFields{
 if(input.evidence===undefined)return{};if(!types.includes(type)||!input.evidence||typeof input.evidence!=='object')throw new Error('Evidence records belong in B11/B13/B14/B30.');
 const e=input.evidence as NonNullable<EvidenceFields['evidence']>;if(e.schema!==1||!Array.isArray(e.entries)||e.entries.length>30)throw new Error('Use a versioned evidence collection with at most 30 entries.');const ids=new Set<string>(),sources=new Set<string>();
 const entries=e.entries.map(raw=>{if(!raw||typeof raw.id!=='string'||!/^evidence-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(raw.id)||ids.has(raw.id)||typeof raw.held!=='boolean')throw new Error('Evidence entries need unique stable IDs and an explicit hold.');ids.add(raw.id);const entry:EvidenceEntry={id:raw.id,held:raw.held,title:text(raw.title,250),text:text(raw.text,15000),sourceReference:text(raw.sourceReference,1000),sourceUrl:text(raw.sourceUrl,1500),serviceId:text(raw.serviceId,80),localityId:text(raw.localityId,100),observedOn:text(raw.observedOn,10),permissionReference:text(raw.permissionReference,1000),reviewedBy:text(raw.reviewedBy,150),reviewedOn:text(raw.reviewedOn,10),jobReference:text(raw.jobReference,1000)};
  for(const date of[entry.observedOn,entry.reviewedOn])if(date&&!validDate(date))throw new Error('Use evidenced real dates for proof.');
  if(entry.sourceUrl){let u:URL;try{u=new URL(entry.sourceUrl);}catch{throw new Error('Invalid evidence source URL.');}if(u.protocol!=='https:'||u.username||u.password||!u.hostname.includes('.')||/^(localhost|.*\.local|.*\.internal)$/i.test(u.hostname))throw new Error('Evidence source URLs require public HTTPS.');}
  if(entry.sourceReference){const key=entry.sourceReference.trim();if(sources.has(key))throw new Error('Deduplicate evidence source records.');sources.add(key);}
  if(raw.media!==undefined){if(!Array.isArray(raw.media)||raw.media.length>8)throw new Error('Use at most eight evidence images.');entry.media=raw.media.map(m=>{if(!m||!/^\/api\/media\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.webp$/.test(m.src)||!['job','stock','illustrative'].includes(m.kind)||typeof m.held!=='boolean'||![m.width,m.height].every(n=>Number.isInteger(n)&&n>0&&n<=12000))throw new Error('Evidence images require managed WebP paths, measured dimensions and provenance type.');const media:EvidenceMedia={src:m.src,alt:text(m.alt,300),caption:text(m.caption,1000),sourceName:text(m.sourceName,300),sourceReference:text(m.sourceReference,1000),permissionReference:text(m.permissionReference,1000),kind:m.kind,held:m.held,width:m.width,height:m.height};if(!incomplete&&(media.held||media.kind!=='job'||![media.alt,media.sourceName,media.sourceReference,media.permissionReference].every(v=>v.trim())))throw new Error('Only permitted actual-job images may accompany public proof; stock and illustrative assets are not job evidence.');return media;});}
  if(raw.rating!==undefined){if(type!=='B13'||!raw.rating||!Number.isFinite(raw.rating.value)||!Number.isFinite(raw.rating.scale)||raw.rating.scale<1||raw.rating.scale>10||raw.rating.value<0||raw.rating.value>raw.rating.scale)throw new Error('Only sourced reviews may carry a supported rating.');entry.rating={value:raw.rating.value,scale:raw.rating.scale};}
  if(!incomplete){if(entry.held||![entry.title,entry.text,entry.sourceReference,entry.permissionReference,entry.reviewedBy,entry.reviewedOn,entry.observedOn].every(v=>v.trim()))throw new Error('Held or unsupported proof remains private until provenance, permission and human review are recorded.');if(type==='B11'&&!entry.jobReference.trim())throw new Error('Case studies require actual job evidence.');if(entry.reviewedOn<entry.observedOn)throw new Error('Review cannot precede the evidence date.');}
  return entry;
 });const collectionMethod=text(e.collectionMethod,3000),moderation=text(e.moderation,3000);if(!incomplete&&(!entries.length||(type==='B30'&&(!collectionMethod.trim()||!moderation.trim()))))throw new Error('Explain real review collection and moderation before publication.');return{evidence:{schema:1,entries,collectionMethod,moderation}};
}

export interface EvidenceContext {serviceId:string;localityId?:string}
export function visibleEvidence(type:string,evidence:EvidenceFields['evidence'],context:EvidenceContext):EvidenceEntry[]{
 if(!evidence)return[];
 return evidence.entries.filter(entry=>{
  if((context.serviceId&&entry.serviceId!==context.serviceId)||(context.localityId?entry.localityId!==context.localityId:!!entry.localityId))return false;
  try{validateEvidenceFields(type,{evidence:{...evidence,entries:[entry]}});return true;}catch{return false;}
 });
}
export function evidenceContextIssue(type:string,evidence:EvidenceFields['evidence'],context:EvidenceContext){if(!types.includes(type))return null;return !evidence||visibleEvidence(type,evidence,context).length!==evidence.entries.length||!evidence.entries.length?'Evidence must be reviewed, permitted and match this page service/locality; otherwise keep the whole block hidden.':null;}
export function isEvidenceType(type:string){return types.includes(type);}

function stableEvidence(value:unknown):unknown{return Array.isArray(value)?value.map(stableEvidence):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,stableEvidence(v)])):value;}
/** New/changed proof requires a separate human-review save; API clients cannot reuse old review metadata. */
export function invalidateChangedEvidence(previous:EvidenceFields['evidence'],next:EvidenceFields['evidence']){
 if(!next)return;const collectionChanged=!previous||previous.collectionMethod!==next.collectionMethod||previous.moderation!==next.moderation;
 for(const entry of next.entries){const old=previous?.entries.find(e=>e.id===entry.id);const payload=(e:EvidenceEntry)=>{const{reviewedBy,reviewedOn,...rest}=e;void reviewedBy;void reviewedOn;return JSON.stringify(stableEvidence(rest));};if(collectionChanged||!old||payload(old)!==payload(entry)){entry.reviewedBy='';entry.reviewedOn='';}}
}

export function evidenceCollectionIssues(blocks:({type:string}&EvidenceFields)[]):string[]{const seen=new Set<string>();const issues:string[]=[];for(const block of blocks){if(block.type==='B30')continue;for(const entry of block.evidence?.entries||[]){const key=block.type+':'+entry.sourceReference.trim();if(!entry.sourceReference.trim())continue;if(seen.has(key))issues.push('The same evidence source would be displayed more than once. Reuse one shared proof record per page.');seen.add(key);}}return [...new Set(issues)];}
export function evidenceSourceConflicts(candidate:{type:string}&EvidenceFields,published:({type:string}&EvidenceFields)[]):boolean{
 const payload=(entry:EvidenceEntry)=>JSON.stringify(stableEvidence({text:entry.text,sourceUrl:entry.sourceUrl,observedOn:entry.observedOn,jobReference:entry.jobReference,rating:entry.rating}));
 return(candidate.evidence?.entries||[]).some(e=>e.sourceReference.trim()&&published.some(b=>b.type===candidate.type&&(b.evidence?.entries||[]).some(other=>other.sourceReference.trim()===e.sourceReference.trim()&&payload(other)!==payload(e))));
}
