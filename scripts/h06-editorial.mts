/** Build version-independent block candidates from original bytes. All plans use a disposable store. */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { projectAuthoredBlocks } from "./verify-authored-source.mjs";
import { projectScopeBlocks } from "./verify-scope-source.mjs";
import { projectSimpleSource, simpleTypes, type ButtonJoin, type SentenceJoin } from "./h06-first-wave-blocks.mjs";
import { loadHandoffEvidence } from "./handoff-evidence.mjs";
import { blogListingSource } from "../src/lib/blocks/editorial-listing-source";
import { projectBrandStory } from "./h06-final-special.mjs";
import { sourceLayout } from "../src/lib/blocks/handoff-layout";
import { editorialContentsEntry, editorialSectionSource } from "../src/lib/blocks/editorial-section-source";
import { projectCoverageSource } from "../src/lib/blocks/coverage-source";
import { pointerValue, sourceValue, type ImportEvidence } from "../src/lib/blocks/handoff-evidence";
import { planHandoffImport, importBaseline, importHash, type ImportOperation, type HandoffImport } from "../src/lib/blocks/handoff-import";
import { validatePage, type BlockContent, type PageComposition } from "../src/lib/blocks/schema";
import { applyCompositionCommand } from "../src/lib/blocks/commands";
import { ensureLocationPages } from "../src/lib/blocks/location-seed";
import { ensureEditorialListings } from "../src/lib/blocks/editorial-listing-seed";
import { seedCompositions } from "../src/lib/blocks/seeds";

const ids = new Set(Array.from({length:12}, (_,i) => "page-" + String(i + 37).padStart(3, "0")));
const json = async (file: string) => JSON.parse(await readFile(file, "utf8"));
type SourcePage = {item_id:string;path:string;template:string;source:string;sha256:string;source_blocks:string[]};

function addSentenceLinks(block:BlockContent,itemId:string,type:string,projections:ImportOperation["projections"],sentences:SentenceJoin[]) {
  const prefix = itemId + ":" + type + ":";
  for (const sentence of sentences.filter(s => s.item_id === itemId && s.block === type)) {
    const fieldId = prefix + sentence.field;
    const mapping = projections.find(p => p.fieldId === fieldId && !p.transform);
    assert.ok(mapping, fieldId);
    const value = pointerValue(block, mapping.pointer);
    assert.equal(typeof value, "string", fieldId);
    const text = value as string;
    const start = text.indexOf(sentence.anchor);
    assert.ok(start >= 0 && text.indexOf(sentence.anchor, start + sentence.anchor.length) < 0, sentence.row_id);
    block.inlineLinks ??= [];
    projections.push({pointer:"/inlineLinks/" + block.inlineLinks.length, fieldId, transform:{
      kind:"inline-link-v1", field:mapping.pointer, start, anchorFieldId:prefix + sentence.row_id + ":anchor",
      hrefFieldId:prefix + sentence.row_id + ":href",
    }});
    block.inlineLinks.push({field:mapping.pointer, start, end:start + sentence.anchor.length,
      quote:sentence.anchor, href:sentence.destination});
  }
}

export function projectArticleSource(itemId:string, type:"B20"|"B21"|"B23"|"B25"|"B27", evidence:ImportEvidence,
  sources: ReadonlyMap<string, Uint8Array>, sentences:SentenceJoin[]): ImportOperation {
  const prefix = itemId + ":" + type + ":";
  const fields = evidence.fields.filter(field => field.itemId === itemId && field.block === type);
  assert.ok(fields.length && !evidence.holds.some(h => h.itemId === itemId && h.block === type));
  const id = "source-" + itemId + "-" + type.toLowerCase() + ({B20:"-special",B21:"-sections",B23:"-byline",B25:"-filters",B27:"-pagination"}[type]);
  const block: BlockContent = {id, type, title:"", eyebrow:"", body:"", items:[], links:[]};
  const projections: ImportOperation["projections"] = [];
  const read = (field: typeof fields[number]) => {
    const value = sourceValue(field, sources);
    assert.equal(typeof value, "string", field.id);
    return value as string;
  };
  if (type === "B25") {
    assert.equal(itemId, "page-046");
    const heading = fields.find(f => f.id === prefix + "Heading")!;
    block.title = read(heading);
    block.listing = blogListingSource(fields,read);
    projections.push({pointer:"/title",fieldId:heading.id},
      {pointer:"/listing",fieldId:heading.id,transform:{kind:"blog-listing-controls-v1"}});
  } else if (type === "B27") {
    const field = fields.find(f => f.id === prefix + "Editable navigation helper");
    assert.ok(field);
    block.body = read(field);
    projections.push({pointer:"/body",fieldId:field.id});
  } else if (type === "B20") {
    const heading = fields.find(f => f.id === prefix + "Heading");
    assert.ok(heading);
    block.title = read(heading);
    projections.push({pointer:"/title",fieldId:heading.id});
    const labels = fields.filter(f => /:Contents link \d+ label$/.test(f.id)).sort((a,b) => a.source.start - b.source.start);
    block.contents = labels.map((label, i) => {
      const destination = fields.find(f => f.labelFieldId === label.id);
      assert.ok(destination);
      projections.push({pointer:"/contents/" + i,fieldId:destination.id,transform:{kind:"editorial-contents-v1"}});
      return editorialContentsEntry(itemId, destination, evidence.fields, read);
    });
  } else if (type === "B21") {
    const article = editorialSectionSource(itemId, fields, read);
    block.sections = article.sections;
    projections.push(...article.copy, ...article.structure.map(({pointer,fieldId}) => ({
      pointer, fieldId, transform: {kind:"editorial-structure-v1" as const},
    })));
  } else {
    for (const [label, property] of [["Heading", "title"], ["Editorial role description", "body"], ["Reviewer context", "note"]] as const) {
      const field = fields.find(f => f.id === prefix + label);
      assert.ok(field, prefix + label);
      block[property] = read(field);
      projections.push({fieldId:field.id, pointer:"/" + property});
    }
  }
  addSentenceLinks(block, itemId, type, projections, sentences);
  const file = fields[0].source;
  return {itemId,kind:"blocks",id,version:null,content:{...block},projections,
    source:{...file,start:0,end:sources.get(file.path)!.length}};
}

async function prepare() {
  const {evidence,sources} = await loadHandoffEvidence();
  const pages: SourcePage[] = (await json("docs/handoff-audit/pages.json")).filter((p:SourcePage) => ids.has(p.item_id));
  assert.deepEqual(pages.map(p => p.item_id), [...ids]);
  const buttons: ButtonJoin[] = await json("docs/handoff-conflicts/button-link-joins.json");
  const sentences: SentenceJoin[] = await json("docs/handoff-conflicts/sentence-link-joins.json");
  const catalogue = (await json("docs/handoff-inventory/services.json") as {id:string;published_slug:string}[])
    .map(s => ({id:s.id, slug:s.published_slug}));
  const {operations} = await projectAuthoredBlocks(evidence, sources, ids);
  const scoped = projectScopeBlocks(evidence, sources, catalogue, ids).operations;
  for (const op of scoped) {
    if (op.scopeSourceBlock) addSentenceLinks(op.content as unknown as BlockContent,op.itemId,op.scopeSourceBlock,op.projections,sentences);
  }
  operations.push(...scoped);
  for (const page of pages) {
    for (const type of simpleTypes.filter(type => page.source_blocks.includes(type))) {
      operations.push(projectSimpleSource(page.item_id, type, evidence, sources, buttons, sentences));
    }
    if (page.source_blocks.includes("B04")) operations.push(projectCoverageSource(page.item_id, evidence, sources));
    if (page.source_blocks.includes("B31")) operations.push(projectBrandStory(evidence,sources,sentences,page.item_id));
    for (const type of ["B20","B21","B23","B25","B27"] as const) {
      if (page.source_blocks.includes(type)) operations.push(projectArticleSource(page.item_id, type, evidence, sources, sentences));
    }
  }
  const services = catalogue.map(s => ({draft:s, published:s}));
  const baseline = ensureEditorialListings(ensureLocationPages(seedCompositions()),catalogue);
  // Existing guides use an older immutable service binding. Reproduce only
  // the recorded identity metadata on the disposable seed, never its revision.
  type HistoricalIdentity = Pick<PageComposition,"path"|"serviceId"|"listingServiceId"|"localityId">;
  const saved = (await json("docs/handoff-inventory/effective-records.json")).pages as {
    id:string;draft:HistoricalIdentity;published:HistoricalIdentity;
  }[];
  for (const itemId of ids) {
    const pageId = evidence.bindings[itemId]?.replace(/^page:/,"");
    const historical = saved.find(r=>r.id===pageId);
    if (!pageId || !historical || !baseline.pages[pageId]) continue;
    for (const version of ["draft","published"] as const) {
      const record = baseline.pages[pageId][version];
      const source: HistoricalIdentity = historical[version];
      assert.equal(record.path, source.path);
      record.serviceId = source.serviceId;
      if (source.listingServiceId !== undefined) record.listingServiceId = source.listingServiceId;
      else delete record.listingServiceId;
      assert.equal(record.localityId,source.localityId);
    }
  }

  const batch: HandoffImport = {schema:1, key:"h06-editorial-037-048-source", sourceVersion:"2026-12-05",
    baseline:importBaseline(baseline, services), evidenceHash:importHash(evidence), operations,
    futureTargets:Object.entries(evidence.routes).map(([itemId,path]) => ({itemId,path}))};
  const actor = "H06 editorial offline verifier";
  const plan = planHandoffImport(baseline, batch, services, sources, actor, evidence);
  assert.equal(plan.diff.length, operations.length);
  assert.ok(planHandoffImport(plan.next, batch, services, sources, actor, evidence).replayed);
  const media = (await json("docs/h02-media/selection-http.json")).selections as {itemId:string;rowId:string;sourceReference:string}[];
  const pilot = (await json("docs/h03/assembly.json")).pages as {
    itemId:string;id:string;placements:PageComposition["placements"];
  }[];
  execFileSync("python3", ["scripts/h06-navigation.py"]);
  const navigation = await json(".data/h06/navigation.json") as {
    originalSha256:string;pages:Record<string,{file:string;path:string;patch?:Pick<PageComposition,"breadcrumbLabel"|"breadcrumbParents">}>;
  };
  assert.equal(navigation.originalSha256,evidence.originalSha256);
  const publicPaths = Object.values(evidence.routes).flatMap(path => [path, path.replace(/\/$/,"") || "/"]);
  const items = pages.map(page => {
    const itemId = page.item_id;
    const ops = operations.filter(op => op.itemId === itemId);
    const represented = new Set(ops.map(op => op.scopeSourceBlock ?? op.content.type));
    const fields = evidence.fields.filter(f => f.itemId === itemId);
    const projected = new Set(ops.flatMap(op => op.projections.flatMap(p => {
      if (p.transform?.kind === "blog-listing-controls-v1") return fields.filter(f=>f.block === "B25" && !f.labelFieldId).map(f=>f.id);
      if (p.transform?.kind === "editorial-contents-v1") return [p.fieldId,fields.find(f=>f.id===p.fieldId)!.labelFieldId!];
      if (p.transform?.kind === "inline-link-v1") return [p.fieldId,p.transform.anchorFieldId,p.transform.hrefFieldId];
      if (p.transform?.kind === "source-inline-v1") return [p.fieldId,p.transform.hrefFieldId];
      return [p.fieldId];
    })));
    const fieldLedger = fields.map(field => {
      const id = field.id;
      let disposition: string;
      if (projected.has(id)) disposition = "private block operation";
      else if (field.block === "META") disposition = "private page metadata";
      else if (evidence.holds.some(h=>h.itemId===itemId && h.block===field.block)) disposition = "intentional hold";
      else if (field.block === "B13") disposition = "unverified review withheld";
      else if (id.endsWith(":Photo caption")) {
        assert.ok(media.some(row=>row.itemId===itemId),id);
        disposition = "private media mapping; real asset attachment pending";
      } else if (/:sentence-/.test(id)) {
        const rowId = id.split(":")[2];
        const sentence = sentences.find(r=>r.row_id===rowId) as (SentenceJoin & {paired_button_row?:string}) | undefined;
        const button = buttons.find(b=>b.row_id===sentence?.paired_button_row);
        assert.ok(sentence && button && sentence.item_id===itemId && button.item_id===itemId &&
          button.block===field.block && button.label===sentence.anchor && button.destinations.includes(sentence.destination), id);
        assert.ok(projected.has(itemId+":"+field.block+":"+button.row_id+":destination"),id);
        disposition = "same link as projected button "+button.row_id;
      } else if (field.labelFieldId) {
        const button = buttons.find(b=>b.row_id===id.split(":")[2]);
        assert.ok(button && projected.has(field.labelFieldId),id);
        // These are control actions. Their supplier instructions must never become an href.
        const target = String(sourceValue(field,sources));
        if (field.block === "B04") {
          assert.ok(["(runs the suburb and postcode check and shows the result on this page)","/get-a-free-quote/"].includes(target),id);
          disposition = "shared checker action";
        } else if (field.block === "B19") {
          assert.equal(target,"(opens the browser print dialog for the checklist)",id);
          disposition = "checklist print action";
        } else {
          assert.equal(field.block,"B25",id);
          assert.ok(["(filters the list on this page)","(clears the filters on this page)"].includes(target),id);
          disposition = "blog filter action";
        }
      } else throw new Error("Unaccounted source field: "+id);
      return {id,source:field.source,disposition};
    });
    const source = sources.get(page.source)!;
    const layout = sourceLayout(source,itemId,page.path);
    const templateOperation: ImportOperation = {id:layout.id,itemId,kind:"templates",version:null,content:{...layout},
      source:{path:page.source,sha256:page.sha256.toLowerCase(),start:0,end:source.length},projections:[]};
    const layoutBatch = {...batch,key:"h06-editorial-layout-"+itemId,baseline:importBaseline(plan.next,services),operations:[templateOperation]};
    const privateStore = planHandoffImport(plan.next,layoutBatch,services,sources,actor,evidence).next;
    assert.ok(planHandoffImport(privateStore,layoutBatch,services,sources,actor,evidence).replayed);
    const id = pilot.find(p => p.itemId === itemId)?.id ?? evidence.bindings[itemId]?.replace(/^page:/,"") ?? "h06-"+itemId;
    const old = saved.find(r => r.id === id)?.draft;
    const trail = navigation.pages[itemId.slice(5)];
    assert.ok(trail.file === page.source && trail.path === page.path && (trail.patch || itemId === "page-037"));
    const get = (block:string,label:string) => String(sourceValue(fields.find(f=>f.id===itemId+":"+block+":"+label)!,sources));
    const article = page.template === "A10" || page.template === "A12";
    const keyword = new TextDecoder().decode(source).match(/^- \*\*Primary keyword:\*\* (.+)$/m)?.[1].trim();
    assert.ok(keyword);
    const placements = layout.placements.map(slot => {
      // The B06 backing record for a checklist stays separate from its visible B19 placement.
      const op = ops.find(op=>op.content.type===slot.block && !op.scopeSourceBlock);
      assert.ok(op || ["B11","B13"].includes(slot.block),itemId + " missing " + slot.block);
      return {slot:slot.id,type:slot.block,ref:op?.id || "",enabled:!!op};
    });
    const pilotPage = pilot.find(p => p.itemId === itemId);
    if (pilotPage) assert.deepEqual(placements,pilotPage.placements,itemId + " changed an accepted pilot placement");
    // All four editorial articles in this wave cover the end-of-lease service.
    const serviceId = old?.serviceId ?? (article ? "end-of-lease-cleaning" : page.path.match(/^\/services\/([^/]+)\/checklist\/$/)?.[1] || "");
    const existing = privateStore.pages[id]?.draft;
    const candidate: PageComposition = {id, ...(existing?.listingServiceId !== undefined ? {listingServiceId:existing.listingServiceId} : {}),template:layout.id,path:old?.path || page.path.replace(/\/$/,"") || "/",serviceId,
      ...trail.patch,title:get("META","SEO title"),description:get("META","Meta description"),intent:get("B01","H1"),placements,
      ...(article?{article:{kind:page.template === "A10" ? "guide":"blog",focusKeyword:keyword,publishedOn:"",updatedOn:""}}:{})};
    const prev = privateStore.pages[id];
    const preserved = prev && importHash([prev.publishedRevision,prev.published]);
    const command = (action:string) => {
      const form = new FormData();
      form.set("action",action); form.set("newId",id); form.set("source",page.source + ";sha256=" + page.sha256.toLowerCase());
      form.set("version",String(privateStore.pages[id]?.version ?? 0)); form.set("owner",actor);
      form.set("template",layout.id); form.set("content",JSON.stringify(candidate));
      applyCompositionCommand(privateStore,"pages",action === "create" ? "new" : id,form,actor,services,publicPaths);
    };
    command(prev?"change-template":"create");
    for (const k of ["id","template","path","serviceId","listingServiceId","localityId"] as const) assert.equal(candidate[k],privateStore.pages[id].draft[k], itemId+" "+k);
    command("save");
    const draft = privateStore.pages[id].draft;
    assert.deepEqual(draft,candidate);
    assert.deepEqual(validatePage(draft,draft,privateStore.blocks,privateStore.templates,false,true,publicPaths),draft);
    if (prev) assert.equal(importHash([privateStore.pages[id].publishedRevision,privateStore.pages[id].published]),preserved);
    else assert.equal(privateStore.pages[id].publishedRevision,0);
    return {itemId,route:page.path,template:page.template,source:page.source,sourceSha256:page.sha256,page:candidate,templateOperation,
      existingBinding:evidence.bindings[itemId] ?? null,pilotRecord:pilot.find(p => p.itemId === itemId)?.id ?? null,
      layout,
      metadata:fields.filter(f => f.block === "META").map(f => ({fieldId:f.id,source:f.source,value:sourceValue(f,sources)})),
      operations:ops.map(op=>op.id),sourceFields:fields.length,projectedFields:projected.size,
      fieldLedger,
      otherBlocks:page.source_blocks.filter(type => type !== "META" && !represented.has(type)),
      media:media.filter(m=>m.itemId===itemId).map(({rowId,sourceReference})=>({rowId,sourceReference})),
      holds:evidence.holds.filter(h=>h.itemId===itemId).map(h=>h.id)};
  });
  const summary = {schema:1,scope:"Twelve offline page candidates. Actual backend revision, scoped backup, live record reconciliation, review and staging verification remain open.",
    originalSha256:evidence.originalSha256,operationCount:operations.length,operationsSha256:importHash(operations),
    replayVerified:true,sourceLayoutReplay:true,privatePageSaves:items.length,accountedSourceFields:items.reduce((n,p)=>n+p.fieldLedger.length,0),
    pages:items.map(({itemId,route,operations,sourceFields,projectedFields,otherBlocks,holds,media}) =>
      ({itemId,route,operations:operations.length,sourceFields,projectedFields,otherBlocks,holds,mediaRows:media.length})),
    activeApply:false,stagingVerified:false,publication:false};
  await mkdir(".data/h06",{recursive:true,mode:0o700});
  await writeFile(".data/h06/editorial-inputs.json",JSON.stringify({schema:1,evidenceHash:batch.evidenceHash,
    sourceVersion:batch.sourceVersion,items,operations}, null, 2)+"\n",{mode:0o600});
  await mkdir("docs/h06",{recursive:true});
  await writeFile("docs/h06/editorial.json",JSON.stringify(summary,null,2)+"\n");
  console.log(JSON.stringify({pages:items.length,operations:operations.length,replayVerified:true,activeApply:false}));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await prepare();
