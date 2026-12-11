/**
 * Prepare wave 001–017 from the preserved ZIP. Files contain create-only block
 * operations and separate layout candidates, never an active import envelope.
 */
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ComposedServicePage } from "../src/components/content/block-renderer";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { loadHandoffEvidence } from "./handoff-evidence.mjs";
import { projectAuthoredBlocks } from "./verify-authored-source.mjs";
import { projectScopeBlocks } from "./verify-scope-source.mjs";
import { projectSimpleSource, simpleTypes, type ButtonJoin, type SentenceJoin } from "./h06-first-wave-blocks.mjs";
import { projectCoverageSource } from "../src/lib/blocks/coverage-source";
import { projectEstimatorSource } from "../src/lib/blocks/estimator-source";
import { importBaseline, importHash, planHandoffImport, type HandoffImport, type ImportOperation } from "../src/lib/blocks/handoff-import";
import { sourceValue } from "../src/lib/blocks/handoff-evidence";
import { validateTemplate, validatePage, type PageComposition } from "../src/lib/blocks/schema";
import { applyCompositionCommand } from "../src/lib/blocks/commands";
import { sourceLayout } from "../src/lib/blocks/handoff-layout";
import { canonicalPath } from "../src/lib/canonical-url";
import { ensureServicesDirectory } from "../src/lib/blocks/services-directory-seed";
import { seedCompositions } from "../src/lib/blocks/seeds";

interface PageSource {
  item_id: string; path: string; template: string; sha256: string; source: string;
  copy_fields: number; source_blocks: string[]; variant_names: Record<string, string>;
}
interface PilotReceipt {
  itemId: string; id: string; path: string; candidateTemplate: string;
  sourceOrder: string[]; placements: PageComposition["placements"];
}
interface MappedImage {
  itemId: string; rowId: string; original: { Slot: string }; sourceSha256: string;
}
const json = async <T,>(path: string): Promise<T> => JSON.parse(await readFile(path, "utf8"));
const sha = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");
const { evidence, sources } = await loadHandoffEvidence();
const pages = (await json<PageSource[]>("docs/handoff-audit/pages.json")).slice(0,17);
assert.deepEqual(pages.map(p => p.item_id), Array.from({length:17}, (_,i) => "page-" + String(i+1).padStart(3,"0")));
const items = new Set(pages.map(p => p.item_id));
const [buttons,sentences,services,media,assembly,acceptance] = await Promise.all([
  json<ButtonJoin[]>("docs/handoff-conflicts/button-link-joins.json"),
  json<SentenceJoin[]>("docs/handoff-conflicts/sentence-link-joins.json"),
  json<{id:string;draft_slug:string;published_slug:string}[]>("docs/handoff-inventory/services.json"),
  json<{selections: MappedImage[]}>("docs/h02-media/selection-http.json"),
  readFile("docs/h03/assembly.json"),
  json<{receiptSha256:Record<string,string>}>("docs/h03/acceptance.json"),
]);
assert.equal(sha(assembly),acceptance.receiptSha256["assembly.json"]);
const pilots: PilotReceipt[] = JSON.parse(assembly.toString()).pages;
execFileSync("python3", ["scripts/h06-navigation.py"]);
const navigation = await json<{originalSha256:string;pages: Record<string,{file:string;path:string;sourceLine:number;patch?:Pick<PageComposition,"breadcrumbLabel"|"breadcrumbParents">}>}>(".data/h06/navigation.json");
assert.equal(navigation.originalSha256,evidence.originalSha256);
const sourceServices = services.map(s => ({id:s.id,slug:s.published_slug}));
const catalogue = services.map(s => ({draft:{id:s.id,slug:s.draft_slug},published:{id:s.id,slug:s.published_slug}}));
const authored = await projectAuthoredBlocks(evidence,sources,items);
const scoped = projectScopeBlocks(evidence,sources,sourceServices,items);
const baseOperations = [...authored.operations,...scoped.operations];
const futureTargets = Object.entries(evidence.routes).map(([itemId,path]) => ({itemId,path}));
const paths = [...new Set([...futureTargets.map(t => t.path),...futureTargets.map(t => t.path.replace(/\/$/,"") || "/")])];
const evidenceHash = importHash(evidence);
const summaries = [];
const output = ".data/h06/first-wave/pages";
await mkdir(output,{recursive:true,mode:0o700});

for (const source of pages) {
  const itemId = source.item_id;
  const sourceBytes = sources.get(source.source);
  assert.ok(sourceBytes && sha(Buffer.from(sourceBytes)) === source.sha256.toLowerCase(),itemId);
  const held = evidence.holds.filter(h => h.itemId === itemId);
  const fields = evidence.fields.filter(f => f.itemId === itemId);
  const originalFields = fields.filter(f => !/:button-|:sentence-/.test(f.id));
  assert.equal(originalFields.length,source.copy_fields);
  const types = source.source_blocks.filter(t => t !== "META");
  const operations: ImportOperation[] = [];
  for (const type of types) {
    // Unverified review and case evidence stays private. The H03 pilot explicitly omitted both.
    if (held.some(h => h.block === type) || type === "B11" || type === "B13") continue;
    if (type === "B04") operations.push(projectCoverageSource(itemId,evidence,sources));
    else if (type === "B09") operations.push(projectEstimatorSource(itemId,evidence,sources));
    else {
      const simple = simpleTypes.find(t => t === type);
      if (simple) operations.push(projectSimpleSource(itemId,simple,evidence,sources,buttons,sentences));
      else {
        const matches = baseOperations.filter(op => op.itemId === itemId && op.content.type === type);
        assert.equal(matches.length,1,itemId + " missing source projection " + type);
        operations.push(matches[0]);
      }
    }
  }

  // Every run starts on an in-memory seed. Baseline/revisions produced here cannot be applied to main.
  const store = ensureServicesDirectory(seedCompositions());
  const batch: HandoffImport = {schema:1,key:"h06-source-"+itemId,sourceVersion:"2026-12-05",
    baseline:importBaseline(store,catalogue), evidenceHash, futureTargets, operations};
  const actor = "H06 offline source verification";
  const plan = planHandoffImport(store,batch,catalogue,sources,actor,evidence);
  assert.equal(plan.diff.length,operations.length);
  for (const op of operations) {
    assert.deepEqual(plan.next.blocks[op.id].draft, op.content);
    assert.equal(plan.next.blocks[op.id].publishedRevision,0);
  }
  assert.ok(planHandoffImport(plan.next,batch,catalogue,sources,actor,evidence).replayed);
  const pilot = pilots.find(p => p.itemId === itemId);
  const storedBinding = evidence.bindings[itemId];
  const id = pilot?.id ?? (storedBinding?.startsWith("page:") ? storedBinding.slice(5) : "h06-"+itemId);
  const template = sourceLayout(sourceBytes,itemId,evidence.routes[itemId]);
  const templateId = template.id;
  const placements = types.map((type,i) => {
    const op = operations.find(o => o.content.type === type);
    return {slot:"source-"+i,type,enabled:!!op,ref:op?.id || ""};
  });
  if (pilot) {
    assert.deepEqual(pilot.sourceOrder,types);
    for (let i=0;i<placements.length;i++) {
      assert.equal(placements[i].enabled,pilot.placements[i].enabled);
      assert.equal(placements[i].ref,pilot.placements[i].ref);
    }
  }
  assert.deepEqual(validateTemplate(template,template),template);
  const templateOperation: ImportOperation = {kind:"templates",id:template.id,itemId,version:null,content:{...template},
    source:{path:source.source,sha256:source.sha256.toLowerCase(),start:0,end:sourceBytes.length},projections:[]};
  const layoutBatch = {...batch,key:"h06-template-"+itemId,operations:[templateOperation],baseline:importBaseline(plan.next,catalogue)};
  const layoutPlan = planHandoffImport(plan.next,layoutBatch,catalogue,sources,actor,evidence);
  assert.ok(planHandoffImport(layoutPlan.next,layoutBatch,catalogue,sources,actor,evidence).replayed);
  function sourceFields(type:string,label:string) {
    const field = fields.find(f => f.id === itemId+":"+type+":"+label);
    assert.ok(field,itemId+":"+type+":"+label);
    const value = sourceValue(field,sources);
    assert.equal(typeof value,"string");
    return {fieldId:field.id,source:field.source,value:value as string};
  }
  const metadata = {title:sourceFields("META","SEO title"),description:sourceFields("META","Meta description"),intent:sourceFields("B01","H1")};
  const trail = navigation.pages[itemId.slice(5)];
  assert.ok(trail.patch && trail.file === source.source && trail.path === source.path,itemId + " needs a source-bound breadcrumb");
  const serviceRoute = source.path.replace(/prices\/$/,"");
  const service = sourceServices.find(s => canonicalPath("/services/"+s.slug) === serviceRoute);
  if (storedBinding?.startsWith("service:")) assert.equal("service:"+service?.id,storedBinding);
  const page: PageComposition = {id,template:templateId,
    path:pilot?.path || (service && source.path===serviceRoute ? "/services/"+service.slug : source.path.replace(/\/$/,"")),
    serviceId:service?.id || "",title:metadata.title.value,description:metadata.description.value,intent:metadata.intent.value,
    ...trail.patch,placements};
  assert.equal(canonicalPath(page.path),evidence.routes[itemId]);
  const privateStore = layoutPlan.next;
  const old = privateStore.pages[id];
  const previousPublishedHash = old ? importHash([old.publishedRevision,old.published]) : null;
  function command(action: "create"|"change-template"|"save") {
    const form = new FormData();
    for (const [key,value] of Object.entries({action,newId:id,version:String(privateStore.pages[id]?.version || 0),owner:actor,source:source.source,template:templateId,content:JSON.stringify(page)})) form.set(key,value);
    applyCompositionCommand(privateStore,"pages",action==="create"?"new":id,form,actor,catalogue,paths);
  }
  if (old) command("change-template");
  else command("create");
  command("save");
  const draft = privateStore.pages[id].draft;
  assert.deepEqual(validatePage(draft,draft,privateStore.blocks,privateStore.templates,false,true,paths),draft);
  for (const [key,value] of Object.entries(page)) assert.deepEqual(draft[key as keyof PageComposition],value);
  if (previousPublishedHash) assert.equal(importHash([privateStore.pages[id].publishedRevision,privateStore.pages[id].published]),previousPublishedHash);
  else assert.equal(privateStore.pages[id].publishedRevision,0);
  const blocks = placements.filter(p => p.enabled).map(p => privateStore.blocks[p.ref].draft);
  const html = renderToStaticMarkup(createElement(ComposedServicePage,{page:draft,family:source.template,blocks,publicPaths:paths,draftPreview:true}));
  const htmlPath = output+"/"+itemId+".html";
  await writeFile(htmlPath + "."+process.pid+".tmp",html,{mode:0o600});
  await rename(htmlPath + "."+process.pid+".tmp", htmlPath);

  const projected = new Set(operations.flatMap(op => op.projections.map(p => p.fieldId)));
  const mappedMedia = media.selections.filter(m => m.itemId === itemId);
  const fieldsByDisposition: Record<string,number> = {};
  const fieldLedger = originalFields.map(f => {
    const disposition = projected.has(f.id) ? "block-draft" : f.block === "META" ? "page-metadata-candidate"
      : held.some(h=>h.block === f.block) ? "intentional-hold"
      : f.block === "B13" || f.block === "B11" ? "proof-review"
      : f.id.endsWith(":Photo caption") && mappedMedia.some(m=>m.original.Slot.toLowerCase()==="hero") ? "hero-media-pending" : "";
    assert.ok(disposition,itemId+" unapportioned field "+f.id);
    fieldsByDisposition[disposition]=(fieldsByDisposition[disposition]||0)+1;
    return {id:f.id,source:f.source,disposition};
  });
  const result = {schema:1,itemId,sourceVersion:"2026-12-05",originalSha256:evidence.originalSha256,evidenceHash,operations,templateOperation,
    privateLayoutCandidate:{page,template,metadata,breadcrumbSourceLine:trail.sourceLine},sourceReceipt:{path:source.source,sha256:source.sha256.toLowerCase()},
    historicalBinding:storedBinding ?? null,pilotReceipt:pilot?.id ?? null,holds:held,fieldLedger,mediaRows:mappedMedia.map(m => m.rowId),
    activeImport:false,activeRevision:null,readyForPublication:false};
  const filename = output+"/"+itemId+".json";
  const temporaryFile = filename+"."+process.pid+".tmp";
  await writeFile(temporaryFile,JSON.stringify(result,null,2)+"\n",{mode:0o600});
  await rename(temporaryFile,filename);
  summaries.push({itemId,operations:operations.length,sourceFields:originalFields.length,fieldsByDisposition,mediaRows:mappedMedia.length,
    historicalBinding:storedBinding ?? null,pilotId:pilot?.id ?? null,verifiedOffline:true});
}
console.log(JSON.stringify({pages:summaries,operations:summaries.reduce((n,p)=>n+p.operations,0),
  fields:summaries.reduce((n,p)=>n+p.sourceFields,0),activeImport:false,disposableReplay:true},null,2));
