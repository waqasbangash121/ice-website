import nextEnv from "@next/env";
import postgres from "postgres";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { ensureArchitectureBlocks, blockCatalogue } from "../src/lib/blocks/catalogue";
import type { CompositionStore } from "../src/lib/blocks/schema";
nextEnv.loadEnvConfig(process.cwd());
const apply = process.argv.includes("--apply");
const db = postgres(process.env.SUPABASE_DB_URL!, { ssl: "require", max: 1, prepare: false, connect_timeout: 15, onnotice: () => {} });
try {
  const rows = await db`select payload,revision from public.ice_documents where namespace='workspace' and id='main'`;
  assert.equal(rows.length, 1, "Expected the existing main workspace");
  const before = rows[0].payload as CompositionStore;
  const store = structuredClone(before);
  const added = ensureArchitectureBlocks(store, "Website content team");
  assert.equal(blockCatalogue(store).length, 44);
  assert.ok(blockCatalogue(store).every(entry => entry.records.length > 0));
  assert.deepEqual(store.pages, before.pages); assert.deepEqual(store.templates, before.templates);
  for (const [id, record] of Object.entries(before.blocks)) assert.deepEqual(store.blocks[id], record);
  for (const id of added) { assert.equal(store.blocks[id].publishedRevision, 0); assert.equal(store.blocks[id].status, "draft"); }
  console.log(JSON.stringify({ mode: apply ? "apply" : "dry-run", existingRecords: Object.keys(before.blocks).length, addedRecords: added.length, totalRecords: Object.keys(store.blocks).length, coveredTypes: 44, existingContentPreserved: true }));
  if (apply && added.length) {
    await mkdir(".data/backups", { recursive: true, mode: 0o700 });
    await writeFile(`.data/backups/before-44-block-library-${Date.now()}.json`, JSON.stringify(rows[0]), { flag: "wx", mode: 0o600 });
    await db.begin(async tx => {
      await tx`set local statement_timeout = '15s'`;
      const updated = await tx`update public.ice_documents set payload=${tx.json(store as unknown as postgres.JSONValue)}, revision=revision+1 where namespace='workspace' and id='main' and revision=${rows[0].revision} returning revision`;
      assert.equal(updated.length, 1, "Workspace changed concurrently; rerun after reviewing the current workspace");
      const projection = await tx`select id,record from public.ice_blocks where workspace_id='main'`;
      assert.equal(projection.length, Object.keys(store.blocks).length);
      for (const row of projection) assert.deepEqual(row.record, store.blocks[row.id]);
      assert.equal(new Set(projection.map(row => (row.record as {draft:{type:string}}).draft.type)).size, 44);
    });
  }
  if (apply) {
    const actual = await db`select payload from public.ice_documents where namespace='workspace' and id='main'`;
    assert.deepEqual(actual[0].payload, store);
    console.log("Verified all 44 types have saved records; originals and public snapshots preserved.");
  }
} catch (error) {
  console.error(error instanceof assert.AssertionError ? error.message : `Architecture draft initialization failed (${(error as {code?:string}).code || "unavailable"}); no credentials or database payload printed.`);
  process.exitCode = 1;
} finally { await db.end(); }
