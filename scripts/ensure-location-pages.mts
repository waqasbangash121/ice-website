import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { ensureLocationPages } from "../src/lib/blocks/location-seed";
import type { CompositionStore } from "../src/lib/blocks/schema";
nextEnv.loadEnvConfig(process.cwd());
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SECRET_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
const apply = process.argv.includes("--apply");
try {
  const read = await db.from("ice_documents").select("payload,revision").eq("namespace","workspace").eq("id","main").single();
  if (read.error) throw new Error("Workspace read failed.");
  const before = read.data.payload as CompositionStore;
  const store = ensureLocationPages(structuredClone(before));
  for (const key of ["blocks","pages","templates"] as const) for (const [id,record] of Object.entries(before[key])) assert.deepEqual(store[key][id],record);
  assert.deepEqual(store.siteSettings,before.siteSettings);
  const changed = JSON.stringify(before) !== JSON.stringify(store);
  console.log(JSON.stringify({ mode: apply ? "apply" : "dry-run", changed, existingRecordsPreserved:true, routes:["/locations","/locations/nsw","/locations/nsw/suburbs/sydney"] }));
  if (apply && changed) {
    await mkdir(".data/backups",{recursive:true,mode:0o700});
    await writeFile(`.data/backups/before-location-pages-${Date.now()}.json`,JSON.stringify(read.data),{flag:"wx",mode:0o600});
    const saved = await db.from("ice_documents").update({payload:store,revision:read.data.revision+1}).eq("namespace","workspace").eq("id","main").eq("revision",read.data.revision).select("revision").maybeSingle();
    if (saved.error || !saved.data) throw new Error("Workspace changed or write failed; no retry was attempted.");
  }
  if (apply) {
    const actual = await db.from("ice_documents").select("payload").eq("namespace","workspace").eq("id","main").single();
    if (actual.error) throw new Error("Workspace verification failed.");
    assert.deepEqual(actual.data.payload,store);
    const pages = await db.from("ice_pages").select("record").eq("workspace_id","main").in("id",["locations-directory","locations-nsw","locations-sydney"]);
    if (pages.error) throw new Error("Page projection verification failed.");
    assert.equal(pages.data.length,3);
    for(const row of pages.data) assert.deepEqual(row.record,store.pages[row.record.draft.id]);
    console.log("Location pages source and projection verified; existing content preserved.");
  }
} catch { console.error("Location pages initialization failed. No credentials or workspace data printed."); process.exitCode=1; }
