import 'server-only';
import{readFile}from'node:fs/promises';
import{createHash}from'node:crypto';
import path from'node:path';
import{projectLegalSource,type LegalSourceDocument}from'./legal-source';
import{sourceValue,type ImportEvidence}from'./handoff-evidence';
export interface PolicyReviewDocument {id:string;title:string;document:LegalSourceDocument;sha256:string}
/** Read-only source review, never a CMS import or publication endpoint. */
export async function readPolicyReview():Promise<PolicyReviewDocument[]>{
 const evidence=JSON.parse(await readFile(path.join(process.cwd(),'.data/handoff-imports/evidence.json'),'utf8'))as ImportEvidence&{sources:Record<string,string>};
 if(evidence.originalSha256!=='8319a12eb2782a53fb87e7934a8d2747f34244d1f58b4b03a0db5c58d191fe75')throw new Error('Source verification unavailable.');
 const verified=JSON.parse(await readFile(path.join(process.cwd(),'docs/h02-policy/source-verification.json'),'utf8'))as{checks:{itemId:string;textSha256:string}[]};
 const sources=new Map(Object.entries(evidence.sources).map(([key,value])=>[key,Buffer.from(value,'base64')]));
 return [{id:'page-058',title:'Privacy policy'},{id:'page-059',title:'Terms and conditions'}].map(item=>{const field=evidence.fields.find(f=>f.id===`${item.id}:B37:legal-page-text`);if(!field)throw new Error('Source receipt unavailable.');const text=sourceValue(field,sources)as string,sha256=createHash('sha256').update(text).digest('hex');if(verified.checks.find(c=>c.itemId===item.id)?.textSha256!==sha256)throw new Error('Source verification changed.');return{...item,document:projectLegalSource(text,item.id),sha256};});
}
