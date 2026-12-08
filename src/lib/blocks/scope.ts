/** Versioned scope data stays on B06; B19 only references an approved revision. */
import type { BlockContent, CompositionStore } from "./schema";
import { validDate } from "./editorial";
export const scopeStatuses = ["included", "extra", "not-included", "assessed", "every-visit", "on-rotation", "on-request"] as const;
export type ScopeStatus = typeof scopeStatuses[number];
export const scopeStatusLabels: Record<ScopeStatus,string> = { included:"Included", extra:"Extra", "not-included":"Not included", assessed:"Assessed", "every-visit":"Every visit", "on-rotation":"On rotation", "on-request":"On request" };
export function scopeStatusesFromText(text:string):ScopeStatus[]{const labels:Record<string,ScopeStatus>={Included:'included',Extra:'extra',Assessed:'assessed','Not included':'not-included','Not in a standard clean':'not-included','Every visit':'every-visit','On rotation':'on-rotation','On request':'on-request'};return [...new Set([...text.matchAll(/(?:^|\s)(Included|Extra|Assessed|Not included|Not in a standard clean|Every visit|On rotation|On request):/g)].map(m=>labels[m[1]]))];}
export interface ScopeTask { id:string; text:string; statuses:ScopeStatus[]; condition:string }
export interface ServiceScope { schema:1; statusMode?:"explicit"|"unlabelled"; serviceId:string; version:string; effectiveOn:string; policyHref:string; conditions:string[]; groups:{id:string; title:string; tasks:ScopeTask[]}[] }
export interface ChecklistReference { scopeId:string; scopeRevision:number; printLabel:string; resetLabel:string; selectionNote:string }
export interface ScopeFields { scope?:ServiceScope; checklist?:ChecklistReference }
export interface ScopeSource { content:BlockContent; publishedRevision:number }
export type ScopeSources = Record<string,ScopeSource>;
function object(value:unknown):Record<string,unknown>{if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Invalid scope data.");return value as Record<string,unknown>;}
function text(value:unknown,max:number,required=true){if(typeof value!=="string"||value.length>max||(required&&!value.trim()))throw new Error(`Complete the scope field within ${max} characters.`);return value;}
function id(value:unknown){const v=text(value,80);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v))throw new Error("Use stable lowercase scope/group/task IDs.");return v;}
export function validateScopeFields(type:string,input:Record<string,unknown>,paths:string[],incomplete=false):ScopeFields{
 const result:ScopeFields={};
 if(input.scope!==undefined){
  if(type!=="B06")throw new Error("Shared scope data belongs on B06.");
  const raw=object(input.scope);if(raw.schema!==1)throw new Error("Unsupported scope schema.");
  if(raw.statusMode!==undefined&&raw.statusMode!=="explicit"&&raw.statusMode!=="unlabelled")throw new Error("Choose explicit source labels or unlabelled source tasks.");
  const serviceId=text(raw.serviceId,80,!incomplete);if(serviceId)id(serviceId);
  const version=text(raw.version,80,!incomplete),effectiveOn=text(raw.effectiveOn,10,!incomplete),policyHref=text(raw.policyHref,200,false);
  if(effectiveOn&&!validDate(effectiveOn))throw new Error("Enter a genuine scope effective date.");
  if(policyHref&&!paths.includes(policyHref))throw new Error("Choose a published scope policy destination.");
  if(!Array.isArray(raw.conditions)||raw.conditions.length>40||!Array.isArray(raw.groups)||raw.groups.length>40||(!incomplete&&!raw.groups.length))throw new Error("Use up to forty scope groups/conditions.");
  const used=new Set<string>();let taskCount=0;
  const groups=raw.groups.map(value=>{
   const g=object(value),groupId=id(g.id);if(used.has(groupId))throw new Error("Scope group/task IDs must be unique.");used.add(groupId);
   if(!Array.isArray(g.tasks)||g.tasks.length>80||(!incomplete&&!g.tasks.length))throw new Error("Each scope group needs tasks (up to eighty).");
   const tasks=g.tasks.map(value=>{const t=object(value),taskId=id(t.id);if(used.has(taskId))throw new Error("Scope group/task IDs must be unique.");used.add(taskId);taskCount++;
    if(!Array.isArray(t.statuses)||(!t.statuses.length&&raw.statusMode!=="unlabelled")||(t.statuses.length>0&&raw.statusMode==="unlabelled")||t.statuses.length>scopeStatuses.length||new Set(t.statuses).size!==t.statuses.length||t.statuses.some(s=>!scopeStatuses.includes(s as ScopeStatus)))throw new Error("Choose explicit source task statuses, or the unlabelled source mode.");
    return {id:taskId,text:text(t.text,4000,!incomplete),statuses:t.statuses as ScopeStatus[],condition:text(t.condition,2000,false)};});
   return {id:groupId,title:text(g.title,300,!incomplete),tasks};
  });
  if(taskCount>600)throw new Error("A scope supports at most six hundred tasks.");
  result.scope={schema:1,...(raw.statusMode!==undefined?{statusMode:raw.statusMode as "explicit"|"unlabelled"}:{}),serviceId,version,effectiveOn,policyHref,groups,conditions:raw.conditions.map(v=>text(v,4000,!incomplete))};
 }
 if(input.checklist!==undefined){
  if(type!=="B19")throw new Error("Checklist references belong on B19.");
  const c=object(input.checklist),scopeId=text(c.scopeId,80,!incomplete);if(scopeId)id(scopeId);
  if(!Number.isSafeInteger(c.scopeRevision)||Number(c.scopeRevision)<(incomplete?0:1))throw new Error("Choose an approved scope revision.");
  result.checklist={scopeId,scopeRevision:Number(c.scopeRevision),printLabel:text(c.printLabel,160,!incomplete),resetLabel:text(c.resetLabel,160,!incomplete),selectionNote:text(c.selectionNote,1000,!incomplete)};
 }
 if(type==="B19"&&!result.checklist&&!incomplete)throw new Error("Choose the approved shared B06 scope for this checklist.");
 return result;
}
export function publishedScopeSources(store:CompositionStore):ScopeSources{
 return Object.fromEntries(Object.entries(store.blocks).filter(([,r])=>r.publishedRevision>0&&r.published.type==="B06"&&r.published.scope).map(([id,r])=>[id,{content:r.published,publishedRevision:r.publishedRevision}]));
}
/** Staff-only source preview; existing published pins still use their published snapshot. */
export function previewScopeSources(store:CompositionStore):ScopeSources{return {...publishedScopeSources(store),...Object.fromEntries(Object.entries(store.blocks).filter(([,r])=>r.publishedRevision===0&&r.draft.type==='B06'&&r.draft.scope&&r.draft.scope.statusMode!=='unlabelled').map(([id,r])=>[id,{content:r.draft,publishedRevision:0}]))};}
export function resolveChecklist(block:BlockContent,sources:ScopeSources,serviceId:string){
 const ref=block.checklist,source=ref?sources[ref.scopeId]:undefined;
 return ref&&source?.publishedRevision===ref.scopeRevision&&source.content.type==="B06"&&source.content.scope?.statusMode!=="unlabelled"&&source.content.scope?.serviceId===serviceId?source.content.scope:null;
}
export function scopeDependency(block:BlockContent,store:CompositionStore){
 const ref=block.checklist;if(block.type!=="B19"||!ref)return null;
 const source=store.blocks[ref.scopeId];return [ref.scopeId,ref.scopeRevision,source?.publishedRevision??0,source?.published.scope?.version??null,source?.published.scope?.serviceId??null];
}
