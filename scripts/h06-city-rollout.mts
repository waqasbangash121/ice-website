/** Build city rollout inputs from ZIP evidence and rehearse draft block imports in memory. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { loadHandoffEvidence } from "./handoff-evidence.mjs";
import { projectSimpleSource, simpleTypes, type SentenceJoin } from "./h06-first-wave-blocks.mjs";
import { projectAuthoredBlocks } from "./verify-authored-source.mjs";
import { projectScopeBlocks } from "./verify-scope-source.mjs";
import { applySydneyHelperDecision } from "./h06-city-helpers.mjs";
import { projectEstimatorSource } from "../src/lib/blocks/estimator-source";
import { pointerValue, sourceValue } from "../src/lib/blocks/handoff-evidence";
import { sourceLayout } from "../src/lib/blocks/handoff-layout";
import { validateTemplate,validatePage,type ManagedTemplate,type Revision,type PageComposition,type BlockContent } from "../src/lib/blocks/schema";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { canonicalPath } from "../src/lib/canonical-url";
import { importBaseline, importHash, planHandoffImport, type HandoffImport, type ImportOperation } from "../src/lib/blocks/handoff-import";

const readJson = async (path: string) => JSON.parse(await readFile(path, "utf8"));
const sha = (data: Uint8Array) => createHash("sha256").update(data).digest("hex");
const { evidence, sources } = await loadHandoffEvidence();
type SourcePage = { item_id: string; source: string; sha256: string; path: string; template: string; source_blocks: string[]; copy_fields:number };
const pageIndex: SourcePage[] = await readJson("docs/handoff-audit/pages.json");
const pages = pageIndex.filter(page => page.item_id >= "page-018" && page.item_id <= "page-036");
const items = new Set(pages.map(page => page.item_id));
assert.equal(items.size, 19);
const routes = new Map(pageIndex.map(page => [page.path, page.item_id]));
const identities: {bindings: {item_id: string; canonical_path: string; stored_path: string; page_id: string; tracker_binding: string; locality_id: string; service_id: string | null}[]} = await readJson("docs/handoff-identities/identity-plan.json");
const serviceInventory: {id: string; published_slug: string; published_snapshot_present: boolean}[] = await readJson("docs/handoff-inventory/services.json");
const services = serviceInventory.filter(row => row.published_snapshot_present).map(row => ({id: row.id, slug: row.published_slug}));
const serviceBindings = services.map(service => ({draft: service, published: service}));
const decision = await readJson("docs/h03/source-link-resolution.json");
const buttons = await readJson("docs/handoff-conflicts/button-link-joins.json");
const sentences = await readJson("docs/handoff-conflicts/sentence-link-joins.json");
const media: {selections: {rowId: string; itemId: string; sourceSha256: string}[]} = await readJson("docs/h02-media/selection-http.json");
const navigation: {originalSha256:string; pages:Record<string,{path:string; labels:string[]; patch?:Pick<PageComposition,"breadcrumbLabel"|"breadcrumbParents">; unresolvedParents:string[]}>} =
  await readJson(".data/h06/navigation.json");
assert.equal(navigation.originalSha256.toLowerCase(),evidence.originalSha256);
const pilotReceipt: {pages:{itemId:string;id:string;placements:PageComposition["placements"]}[]} =
  await readJson("docs/h03/assembly.json");
const authored = await projectAuthoredBlocks(evidence, sources, items);
const scopes = projectScopeBlocks(evidence, sources, services, items);

let workspace = seedCompositions();
const inputs = [];
const futureTargets = Object.entries(evidence.routes).map(([itemId,path]) => ({itemId,path}));
const evidenceHash = importHash(evidence);
for (const page of pages) {
  const item = page.item_id;
  const bytes = sources.get(page.source);
  assert.ok(bytes);
  assert.equal(sha(bytes), page.sha256.toLowerCase());
  const markdown = Buffer.from(bytes).toString("utf8");
  assert.ok(markdown.includes("- **URL path:** `" + page.path + "`"));
  assert.equal(canonicalPath(page.path), evidence.routes[item]);
  const route = /^\/locations\/([a-z]+)\/regions\/([a-z-]+)\/(?:(end-of-lease-cleaning|carpet-cleaning)\/)?$/.exec(page.path);
  assert.ok(route, item + " invalid supplied region route");
  const [,stateSlug,regionSlug,serviceSlug] = route;
  const hub = `/locations/${stateSlug}/regions/${regionSlug}/`;
  const service = services.find(s => s.slug === serviceSlug);
  if (serviceSlug) assert.ok(service, item + " requires a matching catalogue service");
  const prior = identities.bindings.find(binding => binding.item_id === item);
  if (prior) {
    assert.equal(prior.tracker_binding, evidence.bindings[item]);
    assert.equal(prior.locality_id, "planning-sydney-nsw");
    assert.equal(prior.service_id, service?.id ?? null);
    assert.equal(canonicalPath(prior.stored_path), prior.canonical_path);
    assert.equal(prior.canonical_path, page.path);
  } else assert.ok(!evidence.bindings[item], "Unexpected existing page binding for " + item);
  const trail = markdown.match(/^- \*\*BreadcrumbList\*\* matching the visible breadcrumb trail: (.+)\.$/m);
  assert.ok(trail, "A source breadcrumb trail is required for " + item);
  const breadcrumbLabels = trail[1].split(" > ");
  const fields = evidence.fields.filter(field => field.itemId === item);
  const holds = evidence.holds.filter(hold => hold.itemId === item);
  const metadata = ["SEO title", "Meta description"].map((label, index) => {
    const field = fields.find(f => f.id === `${item}:META:${label}`);
    assert.ok(field);
    return {pointer: index === 0 ? "/title" : "/description", fieldId: field.id, value:sourceValue(field,sources), source:field.source};
  });
  const operations: ImportOperation[] = [...authored.operations, ...scopes.operations].filter(op => op.itemId === item);
  for (const type of page.source_blocks) {
    if (holds.some(hold => hold.block === type)) continue;
    const simple = simpleTypes.find(candidate => candidate === type);
    if (simple) operations.push(projectSimpleSource(item,simple,evidence,sources,buttons,sentences));
    if (type === "B09") operations.push(projectEstimatorSource(item,evidence,sources));
  }
  for (const row of (sentences as SentenceJoin[]).filter(r => r.item_id === item && r.block === "B06")) {
    const scope = operations.find(op => op.content.type === "B06");
    assert.ok(scope);
    const fieldId = `${item}:B06:${row.field}`;
    const mapping = scope.projections.find(p => p.fieldId === fieldId && !p.transform);
    assert.ok(mapping);
    const text = pointerValue(scope.content,mapping.pointer);
    assert.ok(typeof text === "string");
    const start = text.indexOf(row.anchor);
    assert.ok(start >= 0 && text.indexOf(row.anchor,start + 1) === -1);
    const block = scope.content as unknown as BlockContent;
    block.inlineLinks ??= [];
    scope.projections.push({pointer:"/inlineLinks/" + block.inlineLinks.length,fieldId,transform:{
      kind:"inline-link-v1",field:mapping.pointer,start,
      anchorFieldId:`${item}:B06:${row.row_id}:anchor`,hrefFieldId:`${item}:B06:${row.row_id}:href`,
    }});
    block.inlineLinks.push({field:mapping.pointer,start,end:start + row.anchor.length,quote:row.anchor,href:row.destination});
  }
  if (item === "page-020") {
    const at = operations.findIndex(op => op.content.type === "B05");
    assert.ok(at >= 0);
    operations[at] = applySydneyHelperDecision(operations[at], decision, evidence, sources);
  }
  const slots = page.source_blocks.filter(type => type !== "META").map(type => {
    const held = holds.filter(hold => hold.block === type);
    const ops = operations.filter(op => op.content.type === type);
    assert.ok(ops.length <= 1, item + " duplicated slot " + type);
    if (held.length || type === "B13") {
      assert.equal(ops.length, 0);
      return {type, enabled:false, holdIds:held.map(h => h.id), reviewEvidenceRequired:type === "B13"};
    }
    assert.equal(ops.length, 1, item + " missing source projection for " + type);
    return {type, enabled:true, ref:ops[0].id};
  });
  const batch:HandoffImport = {
    schema:1,key:"h06-city-blocks-" + item,sourceVersion:"2026-12-05",baseline:importBaseline(workspace,serviceBindings),
    evidenceHash,futureTargets,operations,
  };
  const prepared = planHandoffImport(workspace,batch,serviceBindings,sources,"Offline H06 city preparation",evidence);
  assert.equal(prepared.diff.length, operations.length);
  workspace = prepared.next;
  for (const op of operations) {
    assert.deepEqual(workspace.blocks[op.id].draft,op.content);
    assert.equal(workspace.blocks[op.id].publishedRevision,0);
  }
  assert.ok(planHandoffImport(workspace,batch,serviceBindings,sources,"Offline H06 city preparation",evidence).replayed);
  const pilot = pilotReceipt.pages.find(p => p.itemId === item);
  const nav = navigation.pages[item.slice(-3)];
  assert.equal(nav.path,page.path);
  assert.deepEqual(nav.labels,breadcrumbLabels);
  const placements = slots.map((s,index) => ({slot:"source-" + index,type:s.type,enabled:s.enabled,ref:s.ref ?? ""}));
  if (pilot) {
    assert.equal(pilot.id,prior?.page_id);
    assert.deepEqual(placements,pilot.placements);
  }
  const template = sourceLayout(bytes,item,page.path);
  assert.equal(template.referenceId,page.template);
  assert.deepEqual(template.placements.map(slot => slot.block), placements.map(slot => slot.type));
  assert.deepEqual(validateTemplate(template,template),template);
  const localTemplate:Revision<ManagedTemplate> = {
    draft:template,published:structuredClone(template),publishedRevision:0,status:"draft",version:1,history:[],
    owner:"Offline H06 city preparation",source:page.source,
  };
  const title = metadata[0].value, description = metadata[1].value;
  assert.ok(typeof title === "string" && typeof description === "string");
  const candidate:PageComposition = {
    id:prior?.page_id ?? "h06-" + item,template:template.id,path:prior?.stored_path ?? page.path.replace(/\/$/,""),
    serviceId:service?.id ?? "",...(prior?.locality_id ? {localityId:prior.locality_id} : {}),
    title,description,intent:"Source draft " + item,placements,...nav.patch,
  };
  assert.deepEqual(validatePage(candidate,candidate,workspace.blocks,{[template.id]:localTemplate},false,true,Object.values(evidence.routes)),candidate);
  const mappedImages = media.selections.filter(m => m.itemId === item);
  const projected = new Set(operations.flatMap(op => op.projections.map(p => p.fieldId)));
  const copyFields = fields.filter(f=>!/:button-|:sentence-/.test(f.id));
  assert.equal(copyFields.length,page.copy_fields);
  const fieldLedger = copyFields.map(f => {
    const disposition = projected.has(f.id) ? "block-draft" : f.block === "META" ? "page-metadata-candidate" :
      holds.some(h=>h.block === f.block) ? "intentional-hold" : ["B11","B13"].includes(f.block) ? "proof-review" :
      f.id.endsWith(":Photo caption") && mappedImages.length ? "media-attachment-pending" : undefined;
    assert.ok(disposition,item + " unaccounted copy " + f.id);
    return {fieldId:f.id,source:f.source,disposition};
  });
  inputs.push({
    item, canonicalPath:page.path, storedPath:prior?.stored_path ?? null, existingPageId:prior?.page_id ?? null,
    retainedLocalityId:prior?.locality_id ?? null, catalogueServiceId:service?.id ?? null,
    suppliedParentHub:serviceSlug ? routes.get(hub) ?? null : null, sourceBreadcrumbLabels:breadcrumbLabels,
    source:{path:page.source,sha256:sha(bytes)}, template:page.template, metadata, slots,
    mediaRows:media.selections.filter(m => m.itemId === item).map(m => m.rowId),
    operations,privateLayoutCandidate:{page:candidate,template},fieldLedger,unresolvedBreadcrumbParents:nav.unresolvedParents,
  });
}
const privateDir = ".data/h06";
await mkdir(privateDir,{recursive:true,mode:0o700});
const output = {schema:1,originalSha256:evidence.originalSha256,evidenceHash,activeApply:false,inputs};
await writeFile(privateDir + "/cities.json",JSON.stringify(output) + "\n",{mode:0o600});
const summaries = inputs.map(({item,canonicalPath,existingPageId,retainedLocalityId,suppliedParentHub,operations,slots,mediaRows,fieldLedger,unresolvedBreadcrumbParents}) => ({
  item,canonicalPath,existingPageId,retainedLocalityId,suppliedParentHub,blockOperations:operations.length,
  sourceFields:fieldLedger.length,unresolvedBreadcrumbParents,sourceProjections:operations.reduce((sum,op) => sum + op.projections.length,0), disabledSlots:slots.filter(s => !s.enabled).map(s=>s.type), mappedMediaRows:mediaRows.length,
}));
const receipt = {
  schema:1,scope:"Offline template/page validation, source-field accounting, block preparation and in-memory replay for pages 018–036. No current CMS versions, page migration, media attachment, review or publication.",
  sourceArchive:evidence.originalSha256,inputsDigest:importHash(output),preparedBlocks:summaries.reduce((n,p)=>n+p.blockOperations,0),
  preparedPages:inputs.length,correctedSydneyHelpers:4,createdLocalities:0,changedMemberships:0,activeApply:false,pages:summaries,
};
await mkdir("docs/h06",{recursive:true});
await writeFile("docs/h06/cities.json",JSON.stringify(receipt,null,2) + "\n");
console.log(`Prepared ${inputs.length} city page inputs, replayed ${receipt.preparedBlocks} private block creations; no active migration.`);
