/** H01.4 adapter acceptance + H01.5 scoped backup/rollback. Never applies to main. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import nextEnv from "@next/env";
import postgres from "postgres";
import { createClient } from "@supabase/supabase-js";
import { loadHandoffEvidence } from "../scripts/handoff-evidence.mjs";
import { importBaseline, importHash, type HandoffImport } from "../src/lib/blocks/handoff-import";
import { sourceValue } from "../src/lib/blocks/handoff-evidence";
import { backupHandoffScope, commitHandoffImportIsolated, prepareHandoffImport, readImportSnapshot, rollbackHandoffImportIsolated, verifyImportProjection } from "../src/lib/blocks/handoff-storage";
import { applyCompositionCommand } from "../src/lib/blocks/commands";
import { cycleFixture } from "./handoff-fixtures";
import type { CompositionStore } from "../src/lib/blocks/schema";
nextEnv.loadEnvConfig(process.cwd());
assert.equal(process.env.ICE_STORAGE, "supabase"); assert.ok(!process.env.ICE_STORAGE_SCOPE && !process.env.ADMIN_DATA_DIR);
const sql = postgres(process.env.SUPABASE_DB_URL!, { ssl: "require", max: 3, prepare: false, connect_timeout: 15, onnotice: () => {} });
const workspaces: string[] = []; const checks: string[] = [];
async function insertScope(payload: CompositionStore) {
  const id = `h01-import-${randomUUID()}`; workspaces.push(id);
  await sql`insert into public.ice_documents(namespace,id,payload,revision) values('workspace',${id},${sql.json(payload as unknown as postgres.JSONValue)},1)`;
  await verifyImportProjection(sql, id, payload); return id;
}
async function saveScope(id: string, payload: CompositionStore, revision: number) {
  assert.ok(workspaces.includes(id));
  const updated = await sql`update public.ice_documents set payload=${sql.json(payload as unknown as postgres.JSONValue)},revision=revision+1 where namespace='workspace' and id=${id} and revision=${revision} returning revision`;
  assert.equal(updated.length, 1); await verifyImportProjection(sql,id,payload); return Number(updated[0].revision);
}
let report: Record<string, unknown> | undefined;
try {
  const { evidence, sources } = await loadHandoffEvidence();
  assert.equal(evidence.holds.filter(h => h.id.startsWith('H')).length,72); assert.equal(Object.keys(evidence.bindings).length,20);
  // First operation is a coherent read-only backup of the actual authority and dependencies.
  const fresh = await backupHandoffScope(sql, "main");
  const saved = JSON.parse(await readFile(fresh.path,"utf8")); assert.equal(importHash(saved),fresh.sha256);
  assert.equal(fresh.backup.snapshot.workspace.revision,9);
  checks.push("fresh-main-source-dependency-backup-file-hash-and-all-projections");
  const activeBefore=importHash(fresh.backup.snapshot); const geographyBefore=importHash(fresh.backup.geography);
  const id=await insertScope(fresh.backup.snapshot.workspace.payload);
  const scopedBackup=await backupHandoffScope(sql,id); const initial=await readImportSnapshot(sql,id);
  const field=evidence.fields.find(f=>f.block==='META' && f.id.endsWith(':SEO title') && evidence.bindings[f.itemId]?.startsWith('page:') && !evidence.holds.some(h=>h.itemId===f.itemId && initial.workspace.payload.pages[evidence.bindings[f.itemId].slice(5)].draft.placements.some(p=>p.type===h.block && p.enabled)));
  assert.ok(field,"An existing page metadata field without enabled held blocks is required");
  const pageId=evidence.bindings[field.itemId].slice(5); const original=initial.workspace.payload.pages[pageId];
  const bytes=sources.get(field.source.path)!;
  const batch:HandoffImport={schema:1,key:"handoff-real-field-001",sourceVersion:"v5-preserved-2026-12-05",evidenceHash:importHash(evidence),baseline:importBaseline(initial.workspace.payload,initial.services),operations:[{kind:"pages",id:pageId,itemId:field.itemId,version:original.version,content:{...original.draft,path:evidence.routes[field.itemId],title:sourceValue(field,sources)},source:{...field.source,start:0,end:bytes.length},projections:[{pointer:"/title",fieldId:field.id}]}]};
  const dry=await prepareHandoffImport(sql,id,batch,evidence,sources,"H01 isolated verification");
  assert.deepEqual(await prepareHandoffImport(sql,id,batch,evidence,sources,"H01 isolated verification"),dry);
  assert.equal(importHash(await readImportSnapshot(sql,id)),importHash(initial));
  await assert.rejects(()=>commitHandoffImportIsolated(sql,"main",batch,dry,evidence,sources,"QA"),/isolated/);
  await assert.rejects(()=>commitHandoffImportIsolated(sql,id,batch,{...dry,revision:dry.revision+1},evidence,sources,"QA"),/revision/);
  checks.push("deterministic-real-source-dry-run-no-write-active-target-refused-cas");
  const applied=await commitHandoffImportIsolated(sql,id,batch,dry,evidence,sources,"H01 isolated verification");
  assert.equal(applied.replayed,false); const imported=await readImportSnapshot(sql,id);
  assert.equal(imported.workspace.payload.pages[pageId].draft.title,sourceValue(field,sources));
  assert.deepEqual(imported.workspace.payload.pages[pageId].published,original.published);
  assert.equal(imported.workspace.payload.pages[pageId].publishedRevision,original.publishedRevision);
  assert.deepEqual(imported.workspace.payload.blocks,initial.workspace.payload.blocks);
  assert.deepEqual(imported.workspace.payload.templates,initial.workspace.payload.templates);
  const replay=await commitHandoffImportIsolated(sql,id,batch,dry,evidence,sources,"H01 isolated verification");
  assert.equal(replay.replayed,true);assert.equal(replay.revision,applied.revision);
  checks.push("real-source-field-import-exact-private-public-snapshot-preserved-noop-replay");
  // A later unrelated edit must survive receipt-owned rollback.
  const later=structuredClone(imported.workspace.payload), blockId=Object.keys(later.blocks)[0];
  const form=new FormData();for(const [k,v]of Object.entries({action:"save",version:String(later.blocks[blockId].version),owner:"QA",source:"Synthetic isolated rollback test",content:JSON.stringify({...later.blocks[blockId].draft,body:"Synthetic unrelated later edit"})}))form.set(k,v);
  applyCompositionCommand(later,"blocks",blockId,form,"QA",initial.services);
  const laterRevision=await saveScope(id,later,imported.workspace.revision);
  await assert.rejects(()=>rollbackHandoffImportIsolated(sql,id,scopedBackup.backup,batch.key,laterRevision-1),/revision/);
  const restored=await rollbackHandoffImportIsolated(sql,id,scopedBackup.backup,batch.key,laterRevision);
  const after=await readImportSnapshot(sql,id);
  assert.equal(after.workspace.revision,restored.revision);
  assert.deepEqual(after.workspace.payload.pages,initial.workspace.payload.pages);
  assert.deepEqual(after.workspace.payload.blocks[blockId],later.blocks[blockId]);
  await assert.rejects(()=>prepareHandoffImport(sql,id,batch,evidence,sources,"QA"),/rolled back/);
  checks.push("scoped-cas-rollback-exact-owned-records-unrelated-edit-retained-replay-fenced");
  // A failed deferred projection FK must roll back its source document too.
  const bad=structuredClone(after.workspace.payload);const first=Object.values(bad.pages)[0];
  first.draft.placements[0].ref="missing-h01-projection-dependency";first.draft.placements[0].enabled=true;
  await assert.rejects(()=>sql.begin(async tx=>{
    await tx`update public.ice_documents set payload=${tx.json(bad as unknown as postgres.JSONValue)},revision=revision+1 where namespace='workspace' and id=${id}`;
    await tx`set constraints all immediate`;
  }));
  assert.equal(importHash(await readImportSnapshot(sql,id)),importHash(after));
  await verifyImportProjection(sql,id,after.workspace.payload);
  checks.push("deferred-projection-failure-rolls-back-source-and-all-projections");
  // Actual adapter cycle/replay with simultaneous writers in a second isolated workspace.
  const cycleId=await insertScope(initial.workspace.payload); const cycleBase=await readImportSnapshot(sql,cycleId);
  const cycleBackup=await backupHandoffScope(sql,cycleId);
  const cycle=cycleFixture(cycleBase.workspace.payload,cycleBase.services);
  const cycleDry=await prepareHandoffImport(sql,cycleId,cycle.batch,cycle.evidence,cycle.sources,"QA");
  const competing=await Promise.allSettled([1,2].map(()=>commitHandoffImportIsolated(sql,cycleId,cycle.batch,cycleDry,cycle.evidence,cycle.sources,"QA")));
  for (const result of competing) if(result.status==='rejected') console.log(JSON.stringify({isolatedConcurrentFailure:result.reason.code || result.reason.message,constraint:result.reason.constraint_name || null}));
  assert.ok(competing.some(r=>r.status==='fulfilled'));
  for(const result of competing)if(result.status==='rejected')assert.ok(['40001','40P01'].includes(result.reason.code));
  const cycleAfter=await readImportSnapshot(sql,cycleId); assert.equal(cycleAfter.workspace.revision,2);
  assert.equal(cycleAfter.workspace.payload.pages['cycle-page-a'].publishedRevision,0);
  assert.equal(cycleAfter.workspace.payload.pages['cycle-page-b'].publishedRevision,0);
  const normal=new FormData();normal.set('action','review');normal.set('version',String(cycleAfter.workspace.payload.blocks['cycle-link-a'].version));
  assert.throws(()=>applyCompositionCommand(cycleAfter.workspace.payload,'blocks','cycle-link-a',normal,'QA',cycleAfter.services),/published page/);
  const anon=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
  for(const table of ['ice_blocks','ice_pages','ice_templates']){const result=await anon.from(table).select('id').eq('workspace_id',cycleId);assert.ok(result.error||result.data?.length===0);}
  checks.push("concurrent-adapter-private-cycles-single-commit-publication-and-anonymous-exclusion");
  await rollbackHandoffImportIsolated(sql,cycleId,cycleBackup.backup,cycle.batch.key,cycleAfter.workspace.revision);
  const cycleRestored=await readImportSnapshot(sql,cycleId);
  assert.deepEqual(cycleRestored.workspace.payload.blocks,cycleBase.workspace.payload.blocks);
  assert.deepEqual(cycleRestored.workspace.payload.pages,cycleBase.workspace.payload.pages);
  assert.deepEqual(cycleRestored.workspace.payload.templates,cycleBase.workspace.payload.templates);
  await assert.rejects(()=>prepareHandoffImport(sql,cycleId,cycle.batch,cycle.evidence,cycle.sources,"QA"),/rolled back/);
  checks.push("new-records-scoped-rollback-source-projection-equality-and-replay-tombstone");
  const finalBackup=await backupHandoffScope(sql,"main");
  assert.equal(importHash(finalBackup.backup.snapshot),activeBefore);assert.equal(importHash(finalBackup.backup.geography),geographyBefore);
  checks.push("main-revision-9-services-geography-drafts-and-snapshots-unchanged");
  report={schema:1,checkedAt:new Date().toISOString(),mainRevision:9,evidenceHash:importHash(evidence),sourceFields:evidence.fields.length,originalHolds:72,derivedHolds:18,existingBindings:20,backup:{path:fresh.path,sha256:fresh.sha256,projectionCounts:fresh.backup.projectionCounts},checks,activeApply:false,geographyApply:false};
} catch(error){
  console.error(error instanceof assert.AssertionError?`Acceptance assertion failed (${error.operator}); private values suppressed.`:error instanceof Error&&!('query'in error)&&!/https?:|eyJ|sb_secret|postgres:/.test(error.message)?error.message:`Acceptance failed (${(error as {code?:string}).code||'unavailable'}); private details suppressed.`);process.exitCode=1;
} finally {
  for(const id of workspaces){assert.match(id,/^h01-import-[a-f0-9-]{36}$/);await sql`delete from public.ice_documents where namespace='workspace' and id=${id}`;assert.equal((await sql`select id from public.ice_cms_workspaces where id=${id}`).length,0);}
  if(report){report.isolatedWorkspacesRemoved=workspaces.length;await mkdir('docs/handoff-imports',{recursive:true});await writeFile('docs/handoff-imports/acceptance.json',JSON.stringify(report,null,2)+'\n');console.log(`H01.4/H01.5 acceptance: ${checks.length} groups passed; ${workspaces.length} isolated workspaces removed; main remains revision 9.`);}
  await sql.end();
}
