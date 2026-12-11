import assert from "node:assert/strict";
import test from "node:test";
import type postgres from "postgres";
import { importHash, planHandoffImport } from "../src/lib/blocks/handoff-import";
import {
  commitHandoffImportMainDrafts, handoffSupabaseProjectRef, rollbackHandoffImportMainDrafts,
  type MainDraftProof, type ScopedImportBackup,
} from "../src/lib/blocks/handoff-storage";
import type { CompositionStore } from "../src/lib/blocks/schema";
import { syntheticBatch } from "./handoff-fixtures";

const projectRef = "abcdefghijklmnopqrst";
const actor = "Test operator";
const blockId = "source-page-001-guard";
const geography = {
  ice_states: [], ice_regions: [], ice_localities: [], ice_locality_postcodes: [],
  ice_locality_regions: [], ice_business_settings: [],
};

function fixture() {
  const store: CompositionStore = { schemaVersion: 2, blocks: {}, pages: {}, templates: {} };
  const { batch, evidence, sources } = syntheticBatch(store, [], [{
    kind: "blocks", id: blockId, itemId: "page-001", version: null,
    content: { id: blockId, type: "B01", title: "Test", eyebrow: "", body: "Synthetic introduction", items: [], links: [] },
  }], "h06-first-wave-page-001-blocks");
  batch.sourceVersion = "2026-12-05";
  const { digest, diff } = planHandoffImport(store, batch, [], sources, actor, evidence);
  const backup: ScopedImportBackup = {
    schema: 1, at: "2026-12-09T00:00:00.000Z", workspaceId: "main", projectRef,
    snapshot: { workspace: { payload: store, revision: 9 }, services: [] },
    projectionCounts: { blocks: 0, pages: 0, templates: 0, placements: 0, templateSlots: 0, history: 0 },
    geography,
  };
  const fileSha256 = "a".repeat(64);
  const proof: MainDraftProof = {
    backup, projectRef, fileSha256, contentSha256: importHash(backup),
    reviewed: { mode: "offline-dry-run", workspace: "main", backupFileSha256: fileSha256,
      revision: 9, digest, diff, diffHash: importHash(diff), baseline: batch.baseline },
  };
  return { batch, proof, evidence, sources, store };
}

/** The mock publishes its transaction only if the callback completed every projection check. */
function fakeDatabase(initial: CompositionStore, revision = 9, skewAfterWrite = false) {
  let current = { payload: structuredClone(initial), revision };
  let updates = 0;
  const db = {
    async begin(mode: string, run: (sql: unknown) => Promise<unknown>) {
      assert.equal(mode, "isolation level serializable");
      let state = structuredClone(current);
      const sql = (parts: TemplateStringsArray | string, ...values: unknown[]) => {
        if (typeof parts === "string") return parts;
        const query = parts.join("?");
        if (query.startsWith("set local")) return [];
        if (query.includes("namespace='services'")) return [];
        if (query.startsWith("select payload,revision") || query.startsWith("select revision from public.ice_documents")) return [state];
        if (query.startsWith("update public.ice_documents")) {
          assert.deepEqual(values.slice(1), ["main", state.revision]);
          updates++;
          state = { payload: values[0] as CompositionStore, revision: state.revision + 1 };
          return [state];
        }
        if (query.startsWith("select id,record")) {
          if (values[0] !== "ice_blocks" || (skewAfterWrite && state.revision > revision)) return [];
          return Object.entries(state.payload.blocks).map(([id, record]) => ({ id, record }));
        }
        if (query.includes("ice_cms_workspaces")) return [{ schema_version: 2, revision: state.revision }];
        if (query.includes("ice_content_history")) return Object.entries(state.payload.blocks).flatMap(([record_id, row]) =>
          row.history.map(event => ({ collection: "blocks", record_id, version: event.version, action: event.action, actor: event.actor, occurred_at: event.at })));
        if (query.includes("ice_template_slots") || query.includes("ice_page_placements") ||
            (query.startsWith("select * from public.") && String(values[0]) in geography)) return [];
        throw new Error("Unexpected mock SQL operation");
      };
      sql.json = (value: unknown) => value;
      const result = await run(sql);
      current = state;
      return result;
    },
  } as unknown as postgres.Sql;
  return { db, current: () => current, updates: () => updates };
}

test("Supabase project identity comes from an official direct host or a pooler role", () => {
  assert.equal(handoffSupabaseProjectRef(`postgresql://test@db.${projectRef}.supabase.co:5432/postgres`), projectRef);
  assert.equal(handoffSupabaseProjectRef(`postgres://test.${projectRef}@aws-0-example.pooler.supabase.com:5432/postgres`), projectRef);
  assert.equal(handoffSupabaseProjectRef(`postgres://test@db.${projectRef}.supabase.co/postgres?sslmode=require`), projectRef);
  for (const override of ["host=other.example", "database=other", "%75ser=postgres.someotherproject"]) {
    assert.equal(handoffSupabaseProjectRef(`postgres://test.${projectRef}@aws-0-example.pooler.supabase.com/postgres?sslmode=require&${override}`), undefined);
  }
  assert.equal(handoffSupabaseProjectRef(`postgres://test.${projectRef}@pooler.supabase.com.example/postgres`), undefined);
});

test("main draft apply is atomic and idempotent, and rollback removes only the receipt's drafts", async () => {
  const { proof, batch, evidence, sources, store } = fixture();
  const database = fakeDatabase(store);
  const apply = () => commitHandoffImportMainDrafts(database.db, batch, proof, evidence, sources, actor);
  assert.deepEqual(await apply(), { revision: 10, replayed: false });
  assert.equal(database.current().payload.blocks[blockId].publishedRevision, 0);
  assert.deepEqual(await apply(), { revision: 10, replayed: true });
  assert.equal(database.updates(), 1);
  assert.deepEqual(await rollbackHandoffImportMainDrafts(database.db, batch, proof, 10), { revision: 11 });
  assert.ok(database.current().payload.handoffRollbacks?.[batch.key]);
  assert.deepEqual(database.current().payload.blocks, store.blocks);
  await assert.rejects(apply(), /was rolled back/);
  assert.equal(database.updates(), 2);
});

test("cross-project, changed reviewed diff and stale revision fail without a write", async () => {
  const { proof, batch, evidence, sources, store } = fixture();
  const database = fakeDatabase(store, 10);
  const apply = (guard: MainDraftProof) => commitHandoffImportMainDrafts(database.db, batch, guard, evidence, sources, actor);
  await assert.rejects(apply({ ...proof, projectRef: "z".repeat(20) }), /verified scoped main backup/);
  await assert.rejects(apply({ ...proof, reviewed: { ...proof.reviewed, diffHash: "z".repeat(64) } }), /reviewed main dry-run/i);
  await assert.rejects(apply(proof), /revision or dependency baseline changed/);
  assert.equal(database.updates(), 0);
});

test("a projection failure after the CAS leaves the original workspace untouched", async () => {
  const { proof, batch, evidence, sources, store } = fixture();
  const database = fakeDatabase(store, 9, true);
  await assert.rejects(commitHandoffImportMainDrafts(database.db, batch, proof, evidence, sources, actor), /Source\/projection mismatch/);
  assert.equal(database.updates(), 1);
  assert.equal(database.current().revision, 9);
  assert.deepEqual(database.current().payload, store);
});
