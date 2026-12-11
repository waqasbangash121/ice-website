import { projectReviewCollection } from "./handoff-review-source";
import { omittedFieldDraft } from "./handoff-omissions";
import { sourceLayout } from "./handoff-layout";
import { blogListingSource } from "./editorial-listing-source";
import { editorialContentsEntry, editorialSectionSource } from "./editorial-section-source";
import { handoffBlogTemplateId } from "./editorial";
import { handoffBlogSource, handoffBlogTemplateOperation } from "./handoff-blog-source";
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
 if (op.kind === "blocks" && op.content.type === "B37" && pointer === "/policy/schema") return value === 1;
 if (op.kind === "blocks" && op.content.type === "B32" && pointer === "/partner/schema") return value === 1;
 if (op.kind === "blocks" && op.content.type === "B31") {
   if (pointer === "/brandStory/schema") return value === 1;
   const standard = /^\/brandStory\/standards\/(\d+)\/id$/.exec(pointer);
   if (standard) return value === `standard-${Number(standard[1]) + 1}`;
 }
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
export function sourceOmissionDraft(item: string, type: string, evidence: ImportEvidence, sources: ReadonlyMap<string,Uint8Array>) {
  return omittedFieldDraft(item,type,evidence,sources,sourceValue,sourceHref);
}
export function validateProjection(op: ImportOperation, previous: unknown, evidence: ImportEvidence,
  sources: ReadonlyMap<string, Uint8Array>, getDraftBlock?: (id: string) => unknown) {
  if (!op.itemId || !evidence.routes[op.itemId]) fail("Choose a source item identity.");
  if (op.id.startsWith("handoff-blog-") || op.content.template === handoffBlogTemplateId) {
    const serviceId = typeof op.content.serviceId === "string" ? op.content.serviceId : "";
    const source = handoffBlogSource(op.itemId, evidence, sources, field => sourceValue(field, sources), serviceId);
    const expected = op.kind === "templates" ? handoffBlogTemplateOperation(source) : op.kind === "pages" ? source.page : source.body;
    if (!isDeepStrictEqual(op, expected)) fail("The handoff draft differs from its exact source article or compact layout.");
    if (op.kind === "pages" && !isDeepStrictEqual(getDraftBlock?.(source.body.id), source.body.content)) fail("The handoff page must contain its exact source body record.");
    return;
  }
  if (op.kind === "templates" && op.id.startsWith("handoff-layout-")) {
    const field = evidence.fields.find(f => f.itemId === op.itemId && f.id === op.itemId + ":META:SEO title");
    const bytes = sources.get(op.source.path);
    if (!field || !bytes || op.source.path !== field.source.path || op.source.sha256 !== field.source.sha256
        || op.source.start !== 0 || op.source.end !== bytes.length || createHash("sha256").update(bytes).digest("hex") !== op.source.sha256
        || op.version !== null || op.projections.length !== 0) fail("A source layout needs its whole original page receipt.");
    const layout = sourceLayout(bytes!, op.itemId, evidence.routes[op.itemId]);
    if (op.id !== layout.id || !isDeepStrictEqual(op.content, layout)) fail("Layout differs from original slot order or rules.");
    return;
  }
  const binding = evidence.bindings[op.itemId];
  if(op.scopeSourceBlock!==undefined&&(op.scopeSourceBlock!=='B19'||op.kind!=='blocks'||op.content.type!=='B06'))fail('Checklist source adapters are limited to a private B06 scope variant.');
  if (op.kind === "pages") {
    if (canonicalPath(String(op.content.path)) !== canonicalPath(evidence.routes[op.itemId])) fail("Source route binding mismatch.");
    if (binding?.startsWith("page:") && binding !== `page:${op.id}`) fail("Preserve the existing page binding.");
    if (binding?.startsWith("service:") && op.content.serviceId !== binding.slice(8)) fail("Preserve the existing service binding.");
    const placements = op.content.placements as {type: string; enabled: boolean; ref: string}[] | undefined;
    for (const placement of placements ?? []) {
      const held = evidence.holds.find(h => h.itemId === op.itemId && h.block === placement.type);
      if (!held || !placement.enabled) continue;
      const allowed = sourceOmissionDraft(op.itemId,placement.type,evidence,sources);
      if (!allowed || placement.ref !== allowed.id || !isDeepStrictEqual(getDraftBlock?.(placement.ref),allowed.content)) {
        fail(`Held source block ${held.id} must remain hidden.`);
      }
      if (placement.type === 'B20') {
        const field = evidence.fields.find(f => f.id === op.itemId + ':B37:legal-page-text');
        const policies = placements!.filter(p => p.enabled && p.type === 'B37');
        const target = policies.length === 1 ? getDraftBlock?.(policies[0].ref) : undefined;
        if (!field || !target || pointerValue(target,'/type') !== 'B37' ||
            !isDeepStrictEqual(pointerValue(target,'/policy/sourceDocument'), projectLegalSource(sourceValue(field,sources) as string,op.itemId))) {
          fail('Generated policy contents require the exact companion clauses on this page.');
        }
      }
    }
  }
  const omission = op.kind === 'blocks' ? sourceOmissionDraft(op.itemId,String(op.content.type),evidence,sources) : undefined;
  if (omission && (op.id !== omission.id || !isDeepStrictEqual(op.content, omission.content) ||
      !isDeepStrictEqual(op.source, omission.source) || !isDeepStrictEqual(op.projections, omission.projections))) {
    fail('Held fields require the exact source omission draft.');
  }
  const review = op.kind === 'blocks' && op.projections.some(p=>p.transform?.kind === 'held-review-collection-v1')
    ? projectReviewCollection(op.itemId,String(op.content.type),evidence,sources,sourceValue) : undefined;
  if (review && (op.id !== review.operation.id || !isDeepStrictEqual(op.content,review.operation.content) ||
      !isDeepStrictEqual(op.source,review.operation.source) || !isDeepStrictEqual(op.projections,review.operation.projections))) {
    fail('Private review drafts must match the exact held source collection.');
  }
  const fields = new Map(evidence.fields.map(f => [f.id, f]));
  const projections = new Map<string, string>();
  let editorial: ReturnType<typeof editorialSectionSource> | undefined;
  for (const p of op.projections || []) {
    if (projections.has(p.pointer)) fail("Duplicate source field projection.");
    const f = fields.get(p.fieldId);
    const checklistScope=op.scopeSourceBlock==='B19'&&f?.block==='B19'&&(p.pointer==='/title'||p.pointer.startsWith('/scope/')||
      (p.transform?.kind==='inline-link-v1' && /^\/inlineLinks\/\d+$/.test(p.pointer) && p.transform.field.startsWith('/scope/')));
    if (!f || f.itemId !== op.itemId || (op.kind === "blocks" && f.block !== op.content.type&&!checklistScope) || evidence.holds.some(h => h.fieldId === f.id || (!omission && !review && h.itemId === op.itemId && h.block === f.block))) fail("Source field is missing, belongs elsewhere or is held.");
    const withinDeclaredFile = f!.source.path === op.source.path && f!.source.sha256 === op.source.sha256 &&
      f!.source.start >= op.source.start && f!.source.end <= op.source.end;
    if (!withinDeclaredFile) {
      // Only these two legal pages source their body from a companion ZIP member.
      // Bind it to the same item's primary B37 instruction and exact companion identity.
      const number = op.itemId.slice(5);
      const instruction = fields.get(`${op.itemId}:B37:Policy text`);
      const allowedCompanion = (op.itemId === "page-058" || op.itemId === "page-059") &&
        op.kind === "blocks" && op.content.type === "B37" && p.transform?.kind === "legal-source-v1" &&
        p.pointer === "/policy/sourceDocument" && f!.id === `${op.itemId}:B37:legal-page-text` &&
        f!.source.path === `1-pages/${number}_policy-text.md` &&
        instruction?.source.path === op.source.path && instruction.source.sha256 === op.source.sha256 &&
        instruction.source.start >= op.source.start && instruction.source.end <= op.source.end &&
        sourceValue(instruction, sources) === `See the file \`${number}_policy-text.md\` in this folder. Paste it word for word.`;
      if (!allowedCompanion) fail("Field receipt lies outside its declared source.");
    }
    let expected=sourceValue(f!,sources);
    if(p.transform){
      if(typeof expected!=="string") fail("Structured source projections require text evidence.");
      const text=expected as string;
      if(p.transform.kind==='held-review-collection-v1') {
        if (!review || p.pointer !== '/evidence') fail('Invalid review collection projection.');
        expected = review!.operation.content.evidence;
      }else if(p.transform.kind==='action-secondary-v1') {
        const labelPointer = p.pointer.replace(/secondary$/, 'label');
        const labelField = f!.id.slice((op.itemId + ':' + f!.block + ':').length);
        if (!/^\/actions\/\d+\/secondary$/.test(p.pointer) ||
            !((f!.block === 'B01' && labelField === 'CTA label') || (f!.block === 'B17' && ['Primary CTA', 'Secondary CTA'].includes(labelField))) ||
            !op.projections.some(v => v.pointer === labelPointer && v.fieldId === f!.id && !v.transform)) fail('Button style requires the original CTA label.');
        expected = labelField === 'Secondary CTA';
      }else if (p.transform.kind === "blog-listing-controls-v1") {
        if (op.kind !== "blocks" || op.content.type !== "B25" || op.itemId !== "page-046" ||
            p.pointer !== "/listing" || p.fieldId !== "page-046:B25:Heading") fail("Invalid blog listing projection.");
        expected = blogListingSource(evidence.fields, row => {
          if (row.source.path !== op.source.path || row.source.sha256 !== op.source.sha256 ||
              row.source.start < op.source.start || row.source.end > op.source.end) fail("Blog control outside the declared source.");
          return String(sourceValue(row, sources));
        });
      } else if (p.transform.kind === "editorial-contents-v1") {
        if (op.kind !== "blocks" || op.content.type !== "B20" || !f!.labelFieldId) fail("Contents requires a B20 destination.");
        const label = fields.get(f!.labelFieldId!);
        const number = label?.id.match(/:Contents link (\d+) label$/)?.[1];
        if (!label || !number || p.pointer !== "/contents/" + (Number(number) - 1))
          fail("Contents label and position differ from source.");
        expected = editorialContentsEntry(op.itemId, f!, evidence.fields, row => {
          if (row.source.path !== op.source.path || row.source.sha256 !== op.source.sha256 ||
              row.source.start < op.source.start || row.source.end > op.source.end) fail("Contents source span is outside the operation.");
          return String(sourceValue(row, sources));
        });
      } else if (p.transform.kind === "editorial-structure-v1") {
        if (op.kind !== "blocks" || op.content.type !== "B21") fail("Editorial structure needs a B21 source block.");
        editorial ??= editorialSectionSource(op.itemId, evidence.fields, row => {
          if (row.source.path !== op.source.path || row.source.sha256 !== op.source.sha256 ||
              row.source.start < op.source.start || row.source.end > op.source.end) fail("Editorial source span is outside the operation.");
          return String(sourceValue(row, sources));
        });
        const entry = editorial.structure.find(entry => entry.fieldId === p.fieldId && entry.pointer === p.pointer);
        if (!entry) fail("Editorial structure must match the supplied field order.");
        expected = entry!.value;
      } else if(p.transform.kind==='source-href-v1'){
        if(!f!.labelFieldId||!p.pointer.endsWith('/href')||!op.projections.some(v=>v.pointer===p.pointer.replace(/href$/,'label')&&v.fieldId===f!.labelFieldId&&!v.transform))fail('Source destinations require their exact original label and button receipt.');expected=sourceHref(text,p.transform.index);
        // Presentation buttons require a full page path for a same-page fragment.
        if (/^\/actions\/\d+\/href$/.test(p.pointer) && typeof expected === 'string' && expected.startsWith('#')) expected = evidence.routes[op.itemId] + expected;
      }else if(p.transform.kind==='source-inline-v1'||p.transform.kind==='sydney-coverage-helper-v1'){
        const t=p.transform,destination=fields.get(t.hrefFieldId);
        if(!/^\/inlineLinks\/\d+$/.test(p.pointer)||!destination||destination.labelFieldId!==f!.id||destination.itemId!==op.itemId||destination.block!==f!.block||destination.source.path!==op.source.path||destination.source.sha256!==op.source.sha256||destination.source.start<op.source.start||destination.source.end>op.source.end||evidence.holds.some(h=>h.fieldId===destination.id||(h.itemId===op.itemId&&h.block===destination.block)))fail('Sentence destinations must match their original source helper.');
        if(!Number.isInteger(t.start)||!Number.isInteger(t.end)||t.start<0||t.end<=t.start||t.end>text.length||pointerValue(op.content,t.field)!==text||!op.projections.some(v=>v.pointer===t.field&&v.fieldId===f!.id&&!v.transform))fail('Sentence range requires exact original source text.');
        const raw=sourceValue(destination!,sources);if(typeof raw!=='string')fail('Invalid destination receipt.');let href=sourceHref(raw as string,t.index);
        if (t.kind === "sydney-coverage-helper-v1") {
          // The H03 owner decision overrides only the four full-sentence B05 links.
          const group = /^page-020:B05:Group ([1-4]) link helper$/.exec(f!.id);
          const number = Number(group?.[1]);
          if (!group || op.kind !== "blocks" || op.itemId !== "page-020" || op.content.type !== "B05" ||
              f!.source.sha256 !== "df1f06ec8c042da5852fd650ef1c28fe71478c3a272a9aefc6c37bd802c825ff" ||
              t.hrefFieldId !== `page-020:B05:button-${195 + number}:destination` ||
              t.field !== `/authored/groups/${number - 1}/items/0/helper` ||
              t.start !== 0 || t.end !== text.length || t.index !== 0 || href !== "#block-b04" ||
              evidence.routes["page-038"] !== "/locations/") fail("Invalid Sydney coverage helper decision.");
          href = "/locations/#block-b04";
        }
        expected={field:t.field,start:t.start,end:t.end,quote:text.slice(t.start,t.end),href};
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
