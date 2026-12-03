import nextEnv from "@next/env";
import postgres from "postgres";
import { mkdir, writeFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import assert from "node:assert/strict";
import { services } from "../src/data/services";
import type { ManagedService } from "../src/lib/admin/content-store";
import type { CompositionStore, Revision } from "../src/lib/blocks/schema";
nextEnv.loadEnvConfig(process.cwd());
const apply = process.argv.includes("--apply");
const db = postgres(process.env.SUPABASE_DB_URL!, { ssl: "require", max: 1, prepare: false, connect_timeout: 15, onnotice: () => {} });
const actor = "User-authorised publication reconciliation";
const at = new Date().toISOString();
function publishVisible<T>(record: Revision<T>) {
  if (record.publishedRevision > 0) return false;
  assert.ok(isDeepStrictEqual(record.draft, record.published), "Draft differs from visible snapshot; manual review needed");
  record.version++;
  record.publishedRevision = record.version;
  record.status = "published";
  record.owner ||= "Website operator";
  record.history.push({ action: "publish-existing-visible", actor, at, version: record.version });
  return true;
}
try {
  await db.begin(async tx => {
    await tx`set local lock_timeout='10s'`;
    await tx`set local statement_timeout='45s'`;
    const rows = await tx`select namespace,id,payload,revision,expires_at from public.ice_documents where (namespace='services' and id in ${tx(services.map(s => s.id))}) or (namespace='workspace' and id='main') order by namespace,id for update`;
    assert.equal(rows.length, services.length + 1, "Expected original services and main workspace");
    const changes: { namespace: string; id: string; payload: unknown; revision: number }[] = [];
    let serviceCount = 0, blockCount = 0, pageCount = 0;
    for (const row of rows.filter(r => r.namespace === "services")) {
      const record = structuredClone(row.payload) as ManagedService;
      if (record.published) continue;
      const visible = services.find(s => s.id === row.id)!;
      assert.ok(isDeepStrictEqual(record.draft, visible), `${row.id}: saved draft differs from visible baseline; manual review needed`);
      record.published = structuredClone(visible);
      record.status = "published";
      record.owner ||= "Website operator";
      record.version++;
      record.history.push({ action: "publish-existing-visible", actor, at, version: record.version });
      changes.push({ namespace: row.namespace, id: row.id, payload: record, revision: row.revision });
      serviceCount++;
    }
    const workspaceRow = rows.find(r => r.namespace === "workspace")!;
    const store = structuredClone(workspaceRow.payload) as CompositionStore;
    const pageIds = ["lease-national", "lease-sydney"];
    const blockIds = new Set<string>();
    for (const id of pageIds) {
      assert.ok(store.pages[id], "Expected existing public service page");
      for (const placement of store.pages[id].published.placements.filter(p => p.enabled)) blockIds.add(placement.ref);
    }
    for (const id of blockIds) { assert.ok(store.blocks[id]); if (publishVisible(store.blocks[id])) blockCount++; }
    for (const id of pageIds) {
      const record = store.pages[id];
      if (publishVisible(record)) {
        record.approvedDependencies = JSON.stringify({ template: store.templates[record.published.template]?.publishedRevision || 0, blocks: record.published.placements.filter(p => p.enabled).map(p => [p.slot || p.type, p.ref, store.blocks[p.ref]?.publishedRevision]) });
        pageCount++;
      }
    }
    if (blockCount || pageCount) changes.push({ namespace: "workspace", id: "main", payload: store, revision: workspaceRow.revision });
    console.log(JSON.stringify({ mode: apply ? "apply" : "dry-run", services: serviceCount, blocks: blockCount, pages: pageCount, contentPreserved: true }));
    if (!apply || !changes.length) return;
    await mkdir(".data/backups", { recursive: true, mode: 0o700 });
    await writeFile(`.data/backups/before-publication-reconciliation-${Date.now()}.json`, JSON.stringify(rows), { mode: 0o600, flag: "wx" });
    for (const change of changes) {
      const updated = await tx`update public.ice_documents set payload=${tx.json(change.payload as postgres.JSONValue)},revision=revision+1 where namespace=${change.namespace} and id=${change.id} and revision=${change.revision} returning revision`;
      assert.equal(updated.length, 1, "Source revision changed");
    }
    await tx`set constraints all immediate`;
    const counts = await tx`select (select count(*)::integer from public.ice_services where id in ${tx(services.map(s => s.id))} and status='published') as services,(select count(*)::integer from public.ice_pages where workspace_id='main' and id in ${tx(pageIds)} and status='published' and published_revision>0) as pages,(select count(*)::integer from public.ice_blocks where workspace_id='main' and id in ${tx([...blockIds])} and status='published' and published_revision>0) as blocks`;
    assert.equal(counts[0].services, services.length);
    assert.equal(counts[0].pages, pageIds.length);
    assert.equal(counts[0].blocks, blockIds.size);
    console.log("Verified source/projection publication counts:", JSON.stringify(counts[0]));
  });
} catch (error) {
  console.error("No partial changes committed:", error instanceof assert.AssertionError ? error.message : (error as {code?:string}).code || "verification failed");
  process.exitCode = 1;
} finally { await db.end(); }
