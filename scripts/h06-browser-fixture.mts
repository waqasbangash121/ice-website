/** Rehearse independent page drafts into a new disposable local admin workspace. */
import assert from "node:assert/strict";
import { mkdir,mkdtemp,readFile,readdir,writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { services as sourceServices } from "../src/data/services";
import { applyCompositionCommand } from "../src/lib/blocks/commands";
import { ensureEditorialListings } from "../src/lib/blocks/editorial-listing-seed";
import { ensureLocationPages } from "../src/lib/blocks/location-seed";
import { ensureServicesDirectory } from "../src/lib/blocks/services-directory-seed";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { importBaseline,importHash,planHandoffImport,type ImportOperation } from "../src/lib/blocks/handoff-import";
import type { BlockContent,PageComposition } from "../src/lib/blocks/schema";
import { loadHandoffEvidence } from "./handoff-evidence.mjs";

const json = async <T,>(file:string):Promise<T> => JSON.parse(await readFile(file,"utf8"));
const {evidence,sources} = await loadHandoffEvidence();
const {operations:layouts} = await json<{operations:ImportOperation[]}>(".data/h06/layouts/candidates.json");
const evidenceHash = importHash(evidence);
const futureTargets = Object.entries(evidence.routes).map(([itemId,path])=>({itemId,path}));
const sourcePaths = futureTargets.map(target=>target.path);
const actor = "Disposable H06 browser rehearsal";
const serviceList = [...sourceServices];
const services = serviceList.map(s=>({draft:s,published:s}));
let workspace = ensureEditorialListings(ensureLocationPages(ensureServicesDirectory(seedCompositions())),serviceList);

// Retain the historically recorded immutable listing contexts on the disposable
// baseline; an actual import must re-read the current active document.
type Identity = Pick<PageComposition,"path"|"serviceId"|"listingServiceId"|"localityId">;
const recorded = await json<{pages:{id:string;draft:Identity;published:Identity}[]}>("docs/handoff-inventory/effective-records.json");
for (const itemId of ["page-042","page-043","page-046"]) {
  const id = evidence.bindings[itemId]?.replace(/^page:/,"");
  const previous = recorded.pages.find(p=>p.id===id);
  assert.ok(previous && workspace.pages[id],itemId);
  for (const which of ["draft","published"] as const) {
    const page = workspace.pages[id][which];
    assert.equal(page.path,previous[which].path);
    assert.equal(page.localityId,previous[which].localityId);
    page.serviceId = previous[which].serviceId;
    if (previous[which].listingServiceId === undefined) delete page.listingServiceId;
    else page.listingServiceId = previous[which].listingServiceId;
  }
}

type Input = {itemId:string; page?:PageComposition; operations:ImportOperation[]};
type LayoutCandidate = {privateLayoutCandidate:{page:PageComposition}; operations:ImportOperation[]};
const inputs:Input[] = [];
const firstWave = ".data/h06/first-wave/pages";
for (const name of (await readdir(firstWave)).filter(n=>/^page-\d{3}\.json$/.test(n)).sort()) {
  const input = await json<LayoutCandidate & {itemId:string}>(firstWave + "/" + name);
  inputs.push({itemId:input.itemId,page:input.privateLayoutCandidate.page,operations:input.operations});
}
const city = await json<{inputs:(LayoutCandidate & {item:string})[]}>(".data/h06/cities.json");
inputs.push(...city.inputs.map(i=>({itemId:i.item,page:i.privateLayoutCandidate.page,operations:i.operations})));
const editorial = await json<{items:Input[];operations:ImportOperation[]}>(".data/h06/editorial-inputs.json");
inputs.push(...editorial.items.map(i=>({itemId:i.itemId,page:i.page,operations:editorial.operations.filter(o=>o.itemId===i.itemId)})));
const final = await json<{manifests:Input[];operations:ImportOperation[]}>(".data/h06/final-rollout-inputs.json");
inputs.push(...final.manifests.map(i=>({itemId:i.itemId,page:i.page,operations:final.operations.filter(o=>o.itemId===i.itemId)})));
assert.equal(inputs.length,61);
assert.deepEqual(inputs.map(input=>input.itemId),Array.from({length:61},(_,i)=>"page-"+String(i+1).padStart(3,"0")));

function rehearse(key:string,operations:ImportOperation[]) {
  if (!operations.length) return;
  const batch = {schema:1 as const,key,sourceVersion:"2026-12-05",baseline:importBaseline(workspace,services),evidenceHash,futureTargets,operations};
  const plan = planHandoffImport(workspace,batch,services,sources,actor,evidence);
  workspace = plan.next;
  assert.ok(planHandoffImport(workspace,batch,services,sources,actor,evidence).replayed);
}
rehearse("h06-browser-source-layouts",layouts);
const prepared = [];
const blocked = [];
for (const {itemId,page,operations} of inputs) {
  try { rehearse("h06-browser-blocks-"+itemId,operations); }
  catch(error) { blocked.push({itemId,reason:String(error),stage:"versioned block import"}); continue; }
  if (!page) { blocked.push({itemId,reason:"Page candidate not available",stage:"page construction"}); continue; }
  const previous = workspace.pages[page.id] ? structuredClone(workspace.pages[page.id]) : undefined;
  try {
    const form = new FormData();
    form.set("owner",actor); form.set("source","H06 isolated browser fixture for "+itemId);
    const save = (action:string) => {
      form.set("version",String(workspace.pages[page.id]?.version ?? 0));
      form.set("action",action);
      form.set("content",JSON.stringify(page));
      applyCompositionCommand(workspace,"pages",action==="create" ? "new" : page.id,form,actor,services,sourcePaths);
    };
    if (!previous) {
      form.set("newId",page.id);
      save("create");
    } else if (previous.draft.template !== page.template) {
      form.set("template",page.template);
      save("change-template");
    }
    save("save");
    const record = workspace.pages[page.id];
    assert.deepEqual(record.draft,page);
    assert.equal(record.publishedRevision,previous?.publishedRevision ?? 0);
    if (previous) assert.deepEqual(record.published,previous.published);
    const active = page.placements.filter(p=>p.enabled && p.ref).map(p=>workspace.blocks[p.ref].draft);
    const h1 = active.find(block => block.type === "B01")?.title ?? "";
    const headings = active.filter(b => b.type !== "B01" && b.title).map((b:BlockContent)=>({type:b.type,text:b.title}));
    prepared.push({itemId,id:page.id,path:page.path,h1,headings,
      present:active.map(b=>b.type), disabled:page.placements.filter(p=>!p.enabled || !p.ref).map(p=>p.type),
      helperLinks:itemId==="page-020" ? active.find(b=>b.type==="B05")?.inlineLinks : undefined});
  } catch(error) {
    if(previous) workspace.pages[page.id]=previous;
    else delete workspace.pages[page.id];
    blocked.push({itemId,reason:error instanceof Error ? error.message.split("\n").slice(0,2).join(" ") : String(error),stage:"normal page command"});
  }
}
const root = resolve(".data/h06/browser");
await mkdir(root,{recursive:true,mode:0o700});
const runDir = await mkdtemp(root + "/run-");
await mkdir(runDir+"/admin/composition",{recursive:true,mode:0o700});
await writeFile(runDir+"/admin/composition/workspace.json",JSON.stringify(workspace),{mode:0o600});
await writeFile(runDir+"/pages.json",JSON.stringify({prepared,blocked},null,2)+"\n",{mode:0o600});
console.log(JSON.stringify({runDir,prepared:prepared.length,blocked}));
