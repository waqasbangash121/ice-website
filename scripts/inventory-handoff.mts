/** H00.3: GET-only inventory. No application writer, auth, lead or provider calls. */
import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { ensureServicesDirectory } from "../src/lib/blocks/services-directory-seed";
import { ensureLocationPages } from "../src/lib/blocks/location-seed";
import { ensureEditorialListings } from "../src/lib/blocks/editorial-listing-seed";
import { settingsRecord } from "../src/lib/site-settings/schema";
import { pageDependencies } from "../src/lib/blocks/commands";
import { services as baselineServices } from "../src/data/services";
import type { ManagedService } from "../src/lib/admin/content-store";
import type { CompositionStore, Revision } from "../src/lib/blocks/schema";

function canonical(value: unknown): string {
  const sorted = (v: unknown): unknown => Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted((v as Record<string,unknown>)[k])])) : v;
  return JSON.stringify(sorted(value));
}
const sha = (value: unknown) => createHash("sha256").update(canonical(value)).digest("hex");
const shaBytes = (value: string | Buffer) => createHash("sha256").update(value).digest("hex");
const tables = new Set(["ice_documents","ice_cms_workspaces","ice_pages","ice_blocks","ice_templates","ice_services","ice_states","ice_regions","ice_localities","ice_locality_postcodes","ice_locality_regions","ice_business_settings"]);
const queries: { table: string; method: string; status: number }[] = [];
const columns = {
  ice_states: "id,name,source_reference", ice_regions:"id,state_id,name,slug,source_reference",
  ice_localities:"id,state_id,name,slug,source_reference,register_status",
  ice_locality_postcodes:"locality_id,postcode", ice_locality_regions:"locality_id,region_id",
  ice_business_settings:"id,name,phone,phone_href,description,source_reference,status",
};
async function main() {
  nextEnv.loadEnvConfig(process.cwd());
  assert.equal(process.env.ICE_STORAGE,"supabase","Expected active Supabase storage; stop rather than inventory stale local data.");
  assert.ok(!process.env.ICE_STORAGE_SCOPE,"A test storage scope is set; inventory of main must not silently target test data.");
  assert.ok(!process.env.ADMIN_DATA_DIR,"A local public-loader override is set; reconcile its effective source before proceeding.");
  assert.ok(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SECRET_KEY,"Server credentials are missing.");
  const origin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin;
  const guardedFetch: typeof fetch = async (input,init) => {
    const url=new URL(typeof input==="string" || input instanceof URL ? input : input.url);
    const method=String(init?.method || (input instanceof Request ? input.method : "GET")).toUpperCase();
    assert.equal(method,"GET","Inventory refuses non-GET requests.");
    assert.equal(url.origin,origin,"Inventory refuses another origin.");
    const table=url.pathname.replace(/^\/rest\/v1\//,"");
    assert.ok(tables.has(table),"Inventory refuses unapproved table or RPC.");
    if(table==="ice_documents") {
      assert.ok(["eq.workspace","eq.services"].includes(url.searchParams.get("namespace") || ""),"Inventory refuses auth/lead/other namespaces.");
      if(url.searchParams.get("namespace")==="eq.workspace") assert.equal(url.searchParams.get("id"),"eq.main","Inventory refuses other workspaces.");
    }
    const response=await fetch(input,{...init,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(20000)});
    queries.push({table,method,status:response.status});
    return response;
  };
  const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SECRET_KEY!,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:guardedFetch}});
  async function selectAll(table: string, selection: string, order: string[], filter?: [string,string][]) {
    const rows: Record<string,unknown>[]=[];let expected: number | null=null;
    for(let offset=0;;offset+=500) {
      let query=db.from(table).select(selection,{count:"exact"});
      for(const [key,value] of filter || []) query=query.eq(key,value);
      for(const key of order) query=query.order(key);
      const result=await query.range(offset,offset+499);
      if(result.error) throw new Error(`Inventory GET ${table} failed (HTTP ${result.status}); upstream body suppressed.`);
      assert.ok(Array.isArray(result.data));
      if(expected===null)expected=result.count;
      else assert.equal(result.count,expected,`${table} count changed during pagination.`);
      const data=result.data as unknown as Record<string,unknown>[];
      assert.ok(data.every(row=>row && typeof row==="object" && !Array.isArray(row)),"Inventory response must contain row objects.");
      rows.push(...data);
      if(result.data.length<500)break;
    }
    assert.equal(rows.length,expected,`${table} pagination incomplete.`);
    return rows;
  }
  const start=new Date().toISOString();
  const workspaceRows=await selectAll("ice_documents","id,payload,revision",["id"],[["namespace","workspace"],["id","main"]]);
  assert.equal(workspaceRows.length,1,"Main workspace absent; do not bootstrap it in an inventory.");
  const workspace=workspaceRows[0] as unknown as {id:string;payload:CompositionStore;revision:number};
  assert.equal(workspace.payload.schemaVersion,2,"Inventory currently requires persisted schema 2; do not synthesize schema 1 migration.");
  const allServiceRows=await selectAll("ice_documents","id,payload,revision",["id"],[["namespace","services"]]);
  const serviceRows=allServiceRows.filter(row=>row.id===(row.payload as ManagedService).draft.id) as unknown as {id:string;payload:ManagedService;revision:number}[];
  const publicServices=serviceRows.flatMap(row=>row.payload.published ?? baselineServices.find(s=>s.id===row.payload.draft.id) ?? []);
  const projected: Record<string,Record<string,unknown>[]>={};
  for(const [collection,table] of [["pages","ice_pages"],["blocks","ice_blocks"],["templates","ice_templates"]] as const) {
    const result=await selectAll(table,"id,record",["id"],[["workspace_id","main"]]);
    assert.equal(result.length,Object.keys(workspace.payload[collection]).length,`${table} count differs from source.`);
    for(const row of result) assert.equal(sha(row.record),sha(workspace.payload[collection][row.id as string]),`${table} record differs from source.`);
    projected[table]=result;
  }
  const workspaceProjection=await selectAll("ice_cms_workspaces","id,revision,schema_version",["id"],[["id","main"]]);
  assert.equal(workspaceProjection.length,1);assert.equal(workspaceProjection[0].revision,workspace.revision);assert.equal(workspaceProjection[0].schema_version,2);
  const serviceProjections=await selectAll("ice_services","id,record,revision",["id"]);
  for(const row of serviceRows) {
    const projection=serviceProjections.find(p=>p.id===row.id);assert.ok(projection,"Service projection missing.");
    assert.equal(sha(projection.record),sha(row.payload));assert.equal(projection.revision,row.revision);
  }
  const geography: Record<string,Record<string,unknown>[]>={};
  for(const [table,selection] of Object.entries(columns)) geography[table]=await selectAll(table,selection,table==="ice_locality_postcodes" ? ["locality_id","postcode"] : table==="ice_locality_regions" ? ["locality_id","region_id"] : ["id"]);
  // Run exactly the current schema-2 compatibility chain, in memory on a clone only.
  const raw=workspace.payload;
  const effective=ensureEditorialListings(ensureLocationPages(ensureServicesDirectory(structuredClone(raw))),publicServices);
  for(const collection of ["pages","blocks","templates"] as const) for(const [id,record] of Object.entries(raw[collection])) assert.equal(sha(effective[collection][id]),sha(record),"Compatibility changed a persisted record.");
  assert.equal(sha(raw.siteSettings ?? null),sha(effective.siteSettings ?? null));
  const counts=(store:CompositionStore)=>Object.fromEntries((["pages","blocks","templates"] as const).map(c=>[c,Object.keys(store[c]).length]));
  const additions=Object.fromEntries((["pages","blocks","templates"] as const).map(c=>[c,Object.keys(effective[c]).filter(id=>!raw[c][id]).sort()]));
  const recordSummaries=(store:CompositionStore,persisted: boolean)=>Object.fromEntries((["pages","blocks","templates"] as const).map(c=>[c,Object.entries(store[c]).sort(([a],[b])=>a.localeCompare(b)).map(([id,r])=> {
    const record=r as Revision<Record<string,unknown>>;
    const published=record.publishedRevision>0;
    const draft=record.draft;const snap=record.published;
    const metadata=(s:Record<string,unknown>)=>Object.fromEntries(["id","type","path","template","serviceId","listingServiceId","localityId","referenceId"].filter(k=>s[k]!==undefined).map(k=>[k,s[k]]));
    return {id,persisted:persisted || Boolean(raw[c][id]),status:record.status,version:record.version,published_revision:record.publishedRevision,has_effective_public_snapshot:published,draft:metadata(draft),published:published ? metadata(snap) : null,draft_sha256:sha(draft),stored_published_sha256:sha(snap),published_sha256:published ? sha(snap) : null,record_sha256:sha(record),draft_differs_from_stored_published:sha(draft)!==sha(snap),draft_fields:Object.keys(draft).sort(),published_fields:published ? Object.keys(snap).sort() : [],owner_present:Boolean(record.owner),owner_sha256:sha(record.owner),source_present:Boolean(record.source),source_sha256:sha(record.source),history_entries:record.history.length,history_sha256:sha(record.history),...(c==="pages" ? {draft_dependencies_sha256:sha(pageDependencies(raw.pages[id]?.draft || effective.pages[id].draft,store)),published_dependencies_sha256:published ? sha(pageDependencies(store.pages[id].published,store)) : null,approved_dependencies_sha256:sha(record.approvedDependencies ?? null),approved_dependencies_match_current:record.approvedDependencies ? record.approvedDependencies===pageDependencies(store.pages[id].draft,store) : null,placements_draft:store.pages[id].draft.placements,placements_published:published ? store.pages[id].published.placements : []} : {})};
  })]));
  const sanitizeGeo=(rows:Record<string,unknown>[])=>rows.map(row=>{const {source_reference,...fields}=row;return {...fields,...(source_reference!==undefined ? {source_reference_sha256:sha(source_reference)} : {})};});
  const settings=settingsRecord(raw);
  const settingsSummary={persisted:Boolean(raw.siteSettings),bootstrap_default:!raw.siteSettings,status:settings.status,version:settings.version,published_revision:settings.publishedRevision,draft_sha256:sha(settings.draft),published_sha256:sha(settings.published),draft_differs_from_published:sha(settings.draft)!==sha(settings.published),fields:Object.keys(settings.draft).sort(),draft_navigation:settings.draft.navigation,published_navigation:settings.published.navigation,published_footer_links:settings.published.footerLinks,published_business_name:settings.published.name,published_phone:settings.published.phone,published_phone_href:settings.published.phoneHref,owner_present:Boolean(settings.owner),source_present:Boolean(settings.source),history_entries:settings.history.length,history_sha256:sha(settings.history)};
  const services=serviceRows.map(row=>({id:row.id,document_revision:row.revision,status:row.payload.status,version:row.payload.version,draft_id:row.payload.draft.id,draft_slug:row.payload.draft.slug,published_id:row.payload.published?.id ?? null,published_slug:row.payload.published?.slug ?? null,published_snapshot_present:Boolean(row.payload.published),effective_catalogue_source:row.payload.published ? "persisted-published-snapshot" : baselineServices.some(s=>s.id===row.id) ? "legacy-code-seed-fallback" : "not-public",effective_path:publicServices.find(s=>s.id===row.id) ? `/services/${publicServices.find(s=>s.id===row.id)!.slug}` : null,draft_sha256:sha(row.payload.draft),published_sha256:sha(row.payload.published ?? null),record_sha256:sha(row.payload),draft_differs_from_published:sha(row.payload.draft)!==sha(row.payload.published ?? null),history_entries:row.payload.history.length,history_sha256:sha(row.payload.history),owner_present:Boolean(row.payload.owner),source_present:Boolean(row.payload.source)}));
  const beforeHashes={workspace:sha(workspace),services:sha(serviceRows),geography:sha(geography)};
  // Re-read exactly the same content namespaces and geography to detect concurrent edits.
  const againWorkspace=await selectAll("ice_documents","id,payload,revision",["id"],[["namespace","workspace"],["id","main"]]);
  const againServices=(await selectAll("ice_documents","id,payload,revision",["id"],[["namespace","services"]])).filter(row=>row.id===(row.payload as ManagedService).draft.id);
  const againGeo:Record<string,Record<string,unknown>[]>={};
  for(const [table,selection] of Object.entries(columns)) againGeo[table]=await selectAll(table,selection,table==="ice_locality_postcodes" ? ["locality_id","postcode"] : table==="ice_locality_regions" ? ["locality_id","region_id"] : ["id"]);
  assert.equal(sha(againWorkspace[0]),beforeHashes.workspace,"Workspace changed during capture; rerun against a stable source.");
  assert.equal(sha(againServices),beforeHashes.services,"Services changed during capture.");
  assert.equal(sha(againGeo),beforeHashes.geography,"Geography changed during capture.");
  assert.ok(queries.every(q=>q.method==="GET"));
  const ended=new Date().toISOString();
  const captureId=start.replaceAll(/[:.]/g,"-");
  const privateDir=path.join(".data","handoff-inventory",captureId);
  await mkdir(privateDir,{recursive:true,mode:0o700});
  const privateSnapshot={schema:1,observed_start:start,observed_end:ended,workspace,services:serviceRows,geography,scope:"Only workspace/main, identity-matched services and allowlisted geography/business tables; no auth/session/lead/quote/analytics/provider data"};
  const privateBytes=JSON.stringify(privateSnapshot,null,2)+"\n";
  await writeFile(path.join(privateDir,"snapshot.json"),privateBytes,{flag:"wx",mode:0o600});
  const out=path.join("docs","handoff-inventory");await mkdir(out,{recursive:true});
  const output=async(name:string,value:unknown)=>writeFile(path.join(out,name),JSON.stringify(value,null,2)+"\n");
  await output("persisted-records.json",recordSummaries(raw,true));
  await output("effective-records.json",recordSummaries(effective,false));
  await output("services.json",services);
  await output("geography.json",Object.fromEntries(Object.entries(geography).map(([table,rows])=>[table,sanitizeGeo(rows)])));
  await output("site-settings.json",settingsSummary);
  const persistedTypes=Object.values(raw.blocks).reduce((counts,r)=>({...counts,[r.draft.type]:(counts[r.draft.type] || 0)+1}),{} as Record<string,number>);
  await output("capture.json",{schema:1,observed_start:start,observed_end:ended,backend:"supabase",workspace_id:"main",workspace_document_revision:workspace.revision,storage_scope_set:false,public_local_override_set:false,private_snapshot_path:path.join(privateDir,"snapshot.json"),private_snapshot_file_sha256:shaBytes(privateBytes),canonical_before_hashes:beforeHashes,canonical_after_hashes:{workspace:sha(againWorkspace[0]),services:sha(againServices),geography:sha(againGeo)},unchanged_during_capture:true,projection_equality:{workspace:true,pages:true,blocks:true,templates:true,identity_matched_services:true},counts:{persisted:counts(raw),effective:counts(effective),identity_matched_services:serviceRows.length,other_service_document_rows_excluded:allServiceRows.length-serviceRows.length,geography:Object.fromEntries(Object.entries(geography).map(([table,rows])=>[table,rows.length]))},persisted_block_types:persistedTypes,compatibility_additions:additions,site_settings_persisted:Boolean(raw.siteSettings),http:{requests:queries.length,methods:[...new Set(queries.map(q=>q.method))],statuses:[...new Set(queries.map(q=>q.status))],tables:[...new Set(queries.map(q=>q.table))]},limits:{blocks:1000,existing_blocks:Object.keys(raw.blocks).length,naive_200_posts_required_independent_blocks:1200},scope:"Point-in-time content inventory; code-derived public eligibility only, not hosted HTTP or human publication approval. No database writes, auth/lead/quote reads, uploads, provider calls or deployment."});
  const fingerprints=[];
  for(const name of ["scripts/inventory-handoff.mts","src/lib/blocks/store.ts","src/lib/blocks/public.ts","src/lib/blocks/commands.ts","src/lib/admin/content-store.ts","src/lib/geography/repository.ts","src/lib/site-settings/schema.ts","src/lib/blocks/services-directory-seed.ts","src/lib/blocks/location-seed.ts","src/lib/blocks/editorial-listing-seed.ts","src/lib/supabase/storage.ts","src/data/services.ts","src/proxy.ts","next.config.ts"])fingerprints.push({path:name,sha256:shaBytes(await readFile(name))});
  await output("code-baseline.json",fingerprints);
  console.log(JSON.stringify({backend:"supabase",revision:workspace.revision,persisted:counts(raw),effective:counts(effective),services:serviceRows.length,block_types:Object.keys(persistedTypes).length,geography:Object.fromEntries(Object.entries(geography).map(([table,rows])=>[table,rows.length])),compatibility_additions:additions,projection_equality:true,unchanged_during_capture:true,requests:queries.length,methods:[...new Set(queries.map(q=>q.method))],private_snapshot_saved:true},null,2));
}
main().catch(error=>{console.error(error instanceof Error && !/https?:|eyJ|sb_secret|postgres:/.test(error.message) ? error.message : "Inventory failed; private details suppressed.");process.exitCode=1;});
