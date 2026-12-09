import {scopeStatusesFromText} from "./scope";
import {projectLegalSource}from "./legal-source";
import {isDeepStrictEqual} from "node:util";
import { createHash } from "node:crypto";
import { canonicalPath } from "../canonical-url";
import { CompositionInputError } from "./schema";
import type { ImportOperation, SourceReceipt } from "./handoff-import";

export interface ImportEvidence {
  schema: 1;
  originalSha256: string;
  fields: { id: string; itemId: string; block: string; labelFieldId?:string; source: SourceReceipt; format: "utf8" | "markdown-cell" | "json"; pointer?: string }[];
  holds: { id: string; itemId: string; block: string; fieldId: string; instruction: string }[];
  bindings: Record<string, string>;
  routes: Record<string, string>;
}
const fail = (message: string): never => { throw new CompositionInputError(message); };
export function pointerValue(value: unknown, pointer: string): unknown {
  if (pointer === "") return value;
  if (!pointer.startsWith("/") || /~(?:[^01]|$)/.test(pointer)) fail("Invalid source field pointer.");
  return pointer.slice(1).split("/").reduce<unknown>((v, k) => {
    const key = k.replace(/~1/g, "/").replace(/~0/g, "~");
    return v && typeof v === "object" && Object.hasOwn(v, key) ? (v as Record<string, unknown>)[key] : undefined;
  }, value);
}
export function sourceValue(field: ImportEvidence["fields"][number], sources: ReadonlyMap<string, Uint8Array>): unknown {
  const r = field.source, bytes = sources.get(r.path);
  if (!bytes || createHash("sha256").update(bytes).digest("hex") !== r.sha256 || !Number.isInteger(r.start) || !Number.isInteger(r.end) || r.start < 0 || r.end < r.start || r.end > bytes.length) fail("Exact source field receipt mismatch.");
  const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes!.slice(r.start, r.end));
  if (field.format === "markdown-cell") return text.replace(/\\\|/g, "|");
  if (field.format === "json") return pointerValue(JSON.parse(text), field.pointer || "");
  if (field.format !== "utf8") fail("Unknown source projection format.");
  return text;
}
function leaves(value: unknown, pointer = ""): [string, unknown][] {
  if (value && typeof value === "object") return Object.entries(value).flatMap(([key, v]) => leaves(v, pointer + "/" + key.replace(/~/g, "~0").replace(/\//g, "~1")));
  return [[pointer, value]];
}
/** Normalize supplier annotations, never arbitrary batch-provided destinations. */
export function sourceHref(raw:string,index:number){
 const values=raw.split(/\s*;\s*/);if(!Number.isSafeInteger(index)||index<0||index>=values.length)fail('Source destination index is unavailable.');const value=values[index];
 const block=value.match(/^#(B\d{2})(?: \([^\r\n]*\))?$/);if(block)return block[1]==='B06'?'#scope':'#block-'+block[1].toLowerCase();
 const fragment=value.match(/^(#[a-z][a-z0-9-]*)(?: \([^\r\n]*\))?$/);return fragment?fragment[1]:value;
}
function sourceStructure(op:ImportOperation,pointer:string,value:unknown){
 if(op.content.type==="B04"&&pointer==="/checker/schema")return value===1;
 if(op.content.type==="B09"&&pointer==="/estimator/schema")return value===1;
 if(/^\/authored\/schema$/.test(pointer))return value===1;
 if(/^\/authored\/groups\/\d+\/(id|items\/\d+\/(id|serviceId))$/.test(pointer))return typeof value==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
 if(/^\/scope\/schema$/.test(pointer))return value===1;
 if(pointer==='/scope/version')return value==='source-'+op.source.sha256.slice(0,16);
 if(pointer==='/scope/statusMode')return value==='explicit'||value==='unlabelled';
 if(/^\/scope\/(serviceId|groups\/\d+\/(id|tasks\/\d+\/id))$/.test(pointer))return typeof value==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
 if(op.content.type==='B19'&&pointer==='/checklist/scopeId')return typeof value==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
 if(op.content.type==='B19'&&pointer==='/checklist/scopeRevision')return value===0;
 return false;
}
/** Structural values are checked by CMS commands; changed copy requires exact source evidence. */
export function validateProjection(op: ImportOperation, previous: unknown, evidence: ImportEvidence, sources: ReadonlyMap<string, Uint8Array>) {
  if (!op.itemId || !evidence.routes[op.itemId]) fail("Choose a source item identity.");
  const binding = evidence.bindings[op.itemId];
  if(op.scopeSourceBlock!==undefined&&(op.scopeSourceBlock!=='B19'||op.kind!=='blocks'||op.content.type!=='B06'))fail('Checklist source adapters are limited to a private B06 scope variant.');
  if (op.kind === "pages") {
    if (canonicalPath(String(op.content.path)) !== canonicalPath(evidence.routes[op.itemId])) fail("Source route binding mismatch.");
    if (binding?.startsWith("page:") && binding !== `page:${op.id}`) fail("Preserve the existing page binding.");
    if (binding?.startsWith("service:") && op.content.serviceId !== binding.slice(8)) fail("Preserve the existing service binding.");
    for (const hold of evidence.holds.filter(h => h.itemId === op.itemId)) {
      const placements = op.content.placements as { type: string; enabled: boolean }[];
      // Until H02 supplies a dedicated field schema, held blocks remain disabled.
      if (placements?.some(p => p.type === hold.block && p.enabled)) fail(`Held source block ${hold.id} must remain hidden.`);
    }
  }
  const fields = new Map(evidence.fields.map(f => [f.id, f]));
  const projections = new Map<string, string>();
  for (const p of op.projections || []) {
    if (projections.has(p.pointer)) fail("Duplicate source field projection.");
    const f = fields.get(p.fieldId);
    const checklistScope=op.scopeSourceBlock==='B19'&&f?.block==='B19'&&(p.pointer==='/title'||p.pointer.startsWith('/scope/'));
    if (!f || f.itemId !== op.itemId || (op.kind === "blocks" && f.block !== op.content.type&&!checklistScope) || evidence.holds.some(h => h.fieldId === f.id || (h.itemId === op.itemId && h.block === f.block))) fail("Source field is missing, belongs elsewhere or is held.");
    if (f!.source.path !== op.source.path || f!.source.sha256 !== op.source.sha256 || f!.source.start < op.source.start || f!.source.end > op.source.end) fail("Field receipt lies outside its declared source.");
    let expected=sourceValue(f!,sources);
    if(p.transform){
      if(typeof expected!=="string") fail("Structured source projections require text evidence.");
      const text=expected as string;
      if(p.transform.kind==='source-href-v1'){
        if(!f!.labelFieldId||!p.pointer.endsWith('/href')||!op.projections.some(v=>v.pointer===p.pointer.replace(/href$/,'label')&&v.fieldId===f!.labelFieldId&&!v.transform))fail('Source destinations require their exact original label and button receipt.');expected=sourceHref(text,p.transform.index);
      }else if(p.transform.kind==='source-inline-v1'){
        const t=p.transform,destination=fields.get(t.hrefFieldId);
        if(!/^\/inlineLinks\/\d+$/.test(p.pointer)||!destination||destination.labelFieldId!==f!.id||destination.itemId!==op.itemId||destination.block!==f!.block||destination.source.path!==op.source.path||destination.source.sha256!==op.source.sha256||destination.source.start<op.source.start||destination.source.end>op.source.end||evidence.holds.some(h=>h.fieldId===destination.id||(h.itemId===op.itemId&&h.block===destination.block)))fail('Sentence destinations must match their original source helper.');
        if(!Number.isInteger(t.start)||!Number.isInteger(t.end)||t.start<0||t.end<=t.start||t.end>text.length||pointerValue(op.content,t.field)!==text||!op.projections.some(v=>v.pointer===t.field&&v.fieldId===f!.id&&!v.transform))fail('Sentence range requires exact original source text.');
        const raw=sourceValue(destination!,sources);if(typeof raw!=='string')fail('Invalid destination receipt.');expected={field:t.field,start:t.start,end:t.end,quote:text.slice(t.start,t.end),href:sourceHref(raw as string,t.index)};
      }else if(p.transform.kind==="legal-source-v1"){if(op.content.type!=="B37"||p.pointer!=="/policy/sourceDocument"||f!.id!==`${op.itemId}:B37:legal-page-text`)fail("Invalid legal source projection.");expected=projectLegalSource(text,op.itemId);
      }else if(p.transform.kind==="markdown-v1") {
        if(p.pointer!=="/richBody"||op.content.type!=="B21"||![0,1,2].includes(p.transform.headingOffset))fail("Invalid Markdown projection.");
        expected={schema:1,markdown:text,headingOffset:p.transform.headingOffset};
      } else if(p.transform.kind==="scope-status-v1") {
        if(!/^\/scope\/groups\/\d+\/tasks\/\d+\/statuses$/.test(p.pointer)||op.content.type!=="B06")fail("Invalid scope-status projection.");
        const textPointer=p.pointer.replace(/\/statuses$/,"/text");
        if(pointerValue(op.content,textPointer)!==text||!op.projections.some(v=>v.pointer===textPointer&&v.fieldId===p.fieldId&&!v.transform))fail("Task status needs its exact original task text.");
        const statuses=scopeStatusesFromText(text);
        if(!statuses.length)fail("No explicit source status; do not infer one.");expected=[...new Set(statuses)];
      } else if(p.transform.kind==="inline-link-v1") {
        if(!/^\/inlineLinks\/\d+$/.test(p.pointer))fail("Invalid sentence-link projection.");
        const extra=(id:string)=>{const field=fields.get(id);if(!field||field.itemId!==op.itemId||field.block!==f!.block||field.source.path!==op.source.path||field.source.sha256!==op.source.sha256||field.source.start<op.source.start||field.source.end>op.source.end||evidence.holds.some(h=>h.fieldId===id||(h.itemId===op.itemId&&h.block===field.block)))fail("Invalid linked source receipt.");return sourceValue(field!,sources);};
        const quote=extra(p.transform.anchorFieldId),href=extra(p.transform.hrefFieldId),start=p.transform.start;
        if(typeof quote!=="string"||typeof href!=="string"||!Number.isInteger(start)||start<0||text.slice(start,start+(quote as string).length)!==quote||pointerValue(op.content,p.transform.field)!==text)fail("Sentence range differs from original source copy.");
        const targetField=p.transform.field;
        if(!op.projections.some(v=>v.pointer===targetField&&v.fieldId===p.fieldId&&!v.transform))fail("Sentence links require an exact source-text projection.");
        expected={field:p.transform.field,start,end:start+(quote as string).length,quote,href};
      } else fail("Unknown source projection transform.");
    }
    if (!isDeepStrictEqual(pointerValue(op.content, p.pointer), expected)) fail("Payload differs from exact source field.");
    if([...projections.keys()].some(pointer=>pointer.startsWith(p.pointer+"/")||p.pointer.startsWith(pointer+"/")))fail("Source projections cannot overlap.");
    projections.set(p.pointer, p.fieldId);
  }
  const before = new Map(leaves(previous));
  for (const [pointer, value] of leaves(op.content)) {
    if (JSON.stringify(before.get(pointer)) === JSON.stringify(value)) continue;
    const structural = /^\/(id|type|template|path|serviceId|listingServiceId|localityId)$/.test(pointer)
      || /^\/placements\/\d+\/(slot|type|ref|enabled)$/.test(pointer)||sourceStructure(op,pointer,value);
    if (!structural && !([ ...projections.keys() ].some(p=>pointer===p||pointer.startsWith(p+"/"))) && !(value === "" && before.get(pointer) === undefined)) fail(`Changed copy needs an exact field projection: ${pointer}.`);
  }
  for (const [pointer, value] of before) {
    if (value !== "" && pointerValue(op.content, pointer) === undefined) fail("Import cannot silently remove existing fields.");
  }
}
