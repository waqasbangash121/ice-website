import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { ensureEditorialListings } from "../src/lib/blocks/editorial-listing-seed";
import type { CompositionStore } from "../src/lib/blocks/schema";
nextEnv.loadEnvConfig(process.cwd());
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SECRET_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
const apply = process.argv.includes("--apply");
try {
  const read = await db.from("ice_documents").select("payload,revision").eq("namespace","workspace").eq("id","main").single();
  if (read.error) throw new Error("Workspace read failed.");
  const before = read.data.payload as CompositionStore;
  const serviceRows=await db.from("ice_documents").select("id,payload").eq("namespace","services");
  if(serviceRows.error)throw new Error("Service read failed.");
  const baselineServices=(await import("../src/data/services")).services;
  const services=serviceRows.data.filter(row=>row.id===row.payload.draft.id).flatMap(row=>{const published=row.payload.published??baselineServices.find(service=>service.id===row.id);return published?[published]:[];});
  const store = ensureEditorialListings(structuredClone(before),services);
  for (const key of ["blocks","pages","templates"] as const) for (const [id,record] of Object.entries(before[key])) assert.deepEqual(store[key][id],record);
  assert.deepEqual(store.siteSettings,before.siteSettings);
  const changed = JSON.stringify(before) !== JSON.stringify(store);
  console.log(JSON.stringify({ mode: apply ? "apply" : "dry-run", changed, existingRecordsPreserved:true, listings:Object.values(store.pages).filter(page=>page.draft.id.startsWith("guides-index")||page.draft.id==="blog-index").length }));
  if (apply && changed) {
    await mkdir(".data/backups",{recursive:true,mode:0o700});
    await writeFile(`.data/backups/before-editorial-listings-${Date.now()}.json`,JSON.stringify(read.data),{flag:"wx",mode:0o600});
    const saved = await db.from("ice_documents").update({payload:store,revision:read.data.revision+1}).eq("namespace","workspace").eq("id","main").eq("revision",read.data.revision).select("revision").maybeSingle();
    if (saved.error || !saved.data) throw new Error("Workspace changed or write failed; no retry was attempted.");
  }
  if (apply) {
    const actual = await db.from("ice_documents").select("payload").eq("namespace","workspace").eq("id","main").single();
    if (actual.error) throw new Error("Workspace verification failed.");
    assert.deepEqual(actual.data.payload,store);
    const pages = await db.from("ice_pages").select("record").eq("workspace_id","main");
    if (pages.error) throw new Error("Page projection verification failed.");
    for(const page of pages.data)assert.deepEqual(page.record,store.pages[page.record.draft.id]);
    console.log("Editorial listings source and projection verified; existing content preserved.");
  }
} catch { console.error("Editorial listings initialization failed. No credentials or workspace data printed."); process.exitCode=1; }
