/** H01.1 freshness check (same guarded reads as H00.4): GET-only source hashes; never writes application data. */
import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const canonical=(v:unknown):string=>JSON.stringify(sort(v));
function sort(v:unknown):unknown { return Array.isArray(v)?v.map(sort):v&&typeof v==="object"?Object.fromEntries(Object.keys(v).sort().map(k=>[k,sort((v as Record<string,unknown>)[k])])):v; }
const sha=(v:unknown)=>createHash("sha256").update(canonical(v)).digest("hex");
async function main(){
 nextEnv.loadEnvConfig(process.cwd());
 assert.equal(process.env.ICE_STORAGE,"supabase");assert.ok(!process.env.ICE_STORAGE_SCOPE&&!process.env.ADMIN_DATA_DIR);
 assert.ok(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.SUPABASE_SECRET_KEY);
 const capture=JSON.parse(await readFile("docs/handoff-inventory/capture.json","utf8"));
 const cols:Record<string,string>={ice_states:"id,name,source_reference",ice_regions:"id,state_id,name,slug,source_reference",ice_localities:"id,state_id,name,slug,source_reference,register_status",ice_locality_postcodes:"locality_id,postcode",ice_locality_regions:"locality_id,region_id",ice_business_settings:"id,name,phone,phone_href,description,source_reference,status"};
 const origin=new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin;let requests=0;
 const guarded:typeof fetch=async(input,init)=>{
  const url=new URL(typeof input==="string"||input instanceof URL?input:input.url);
  const method=String(init?.method||(input instanceof Request?input.method:"GET")).toUpperCase();assert.equal(method,"GET");assert.equal(url.origin,origin);
  const table=url.pathname.replace(/^\/rest\/v1\//,"");assert.ok(table==="ice_documents"||Object.hasOwn(cols,table));
  if(table==="ice_documents"){assert.ok(["eq.workspace","eq.services"].includes(url.searchParams.get("namespace")||""));if(url.searchParams.get("namespace")==="eq.workspace")assert.equal(url.searchParams.get("id"),"eq.main");}
  requests++;return fetch(input,{...init,redirect:"error",cache:"no-store",signal:AbortSignal.timeout(20000)});
 };
 const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SECRET_KEY!,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:guarded}});
 async function all(table:string,columns:string,order:string[],filter:[string,string][]=[]){
  const rows:Record<string,unknown>[]=[];let total:number|null=null;
  for(let n=0;;n+=500){let q=db.from(table).select(columns,{count:"exact"});for(const [k,v]of filter)q=q.eq(k,v);for(const k of order)q=q.order(k);const r=await q.range(n,n+499);if(r.error)throw new Error(`Freshness read ${table} failed (HTTP ${r.status}); body suppressed.`);assert.ok(Array.isArray(r.data));if(total===null)total=r.count;else assert.equal(total,r.count);const data=r.data as unknown as Record<string,unknown>[];rows.push(...data);if(data.length<500)break;}assert.equal(rows.length,total);return rows;
 }
 const workspace=await all("ice_documents","id,payload,revision",["id"],[["namespace","workspace"],["id","main"]]);assert.equal(workspace.length,1);
 const services=(await all("ice_documents","id,payload,revision",["id"],[["namespace","services"]])).filter(row=>row.id===(row.payload as {draft:{id:string}}).draft.id);
 const geography:Record<string,unknown>={};for(const [table,selection]of Object.entries(cols))geography[table]=await all(table,selection,table==="ice_locality_postcodes"?["locality_id","postcode"]:table==="ice_locality_regions"?["locality_id","region_id"]:["id"]);
 const hashes={workspace:sha(workspace[0]),services:sha(services),geography:sha(geography)};
 const matches=canonical(hashes)===canonical(capture.canonical_before_hashes);
 const scope=process.argv.includes("--h02-scope");
 const rich=process.argv.includes("--h02-rich");
 const validation=process.argv.includes("--h02-evidence")||rich||scope||process.argv.includes("--handoff-validation");
 const directory=process.argv.includes("--h02-evidence")?"docs/h02-evidence":rich?"docs/h02-rich":scope?"docs/h02-scope":validation?"docs/handoff-validation":"docs/handoff-routes";
 const receipt=validation?(process.argv.includes("--after")?"freshness-after.json":"freshness.json"):"baseline-freshness.json";
 await mkdir(directory,{recursive:true});
 await writeFile(`${directory}/${receipt}`,JSON.stringify({schema:1,checked_at:new Date().toISOString(),capture:"docs/handoff-inventory/capture.json",workspace_revision:workspace[0].revision,source_hashes:hashes,matches_capture:matches,requests,methods:["GET"],scope:"Workspace/main, identity-matched services and six allowlisted geography/business tables; no auth/lead/quote reads or database writes"},null,2)+"\n");
 assert.ok(matches,"Source changed since capture; refresh H00.3 before mapping.");console.log(`Capture freshness verified: main revision ${workspace[0].revision}, ${requests} GET-only requests; workspace/services/geography unchanged.`);
}
main().catch(e=>{console.error(e instanceof Error&&!/https?:|eyJ|sb_secret|postgres:/.test(e.message)?e.message:"Freshness check failed; private details suppressed.");process.exitCode=1;});
