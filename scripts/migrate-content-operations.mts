import nextEnv from "@next/env";
import postgres from "postgres";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
nextEnv.loadEnvConfig(process.cwd());
const migration = "supabase/migrations/20261204043620_content_automation_analytics.sql";
const apply = process.argv.includes("--apply");
if (!process.env.SUPABASE_DB_URL) throw new Error("SUPABASE_DB_URL is required.");
const sql = postgres(process.env.SUPABASE_DB_URL, { ssl: "require", max: 1, prepare: false, connect_timeout: 10, onnotice: () => {} });
try {
  const source = await readFile(migration, "utf8");
  const before = await sql`select md5(coalesce(string_agg(namespace||id||revision::text||payload::text,'' order by namespace,id),'')) digest from public.ice_documents`;
  const installed = await sql`select to_regclass('public.ice_content_jobs') relation`;
  if (installed[0].relation) { console.log("Content operations already installed; no schema changes applied."); }
  else if (!apply) { console.log("Dry run: additive content operations migration is ready. Use --apply to create private stores/queue functions. No content changes."); }
  else {
    await sql.begin(async tx => { await tx`set local lock_timeout='10s'`; await tx`set local statement_timeout='60s'`; await tx.unsafe(source); });
    await mkdir(".data/backups", { recursive: true, mode: 0o700 });
    await writeFile(`.data/backups/content-operations-${Date.now()}.json`, JSON.stringify({ migration, checksum: createHash("sha256").update(source).digest("hex"), appliedAt: new Date().toISOString() }), { flag: "wx", mode: 0o600 });
    console.log("Private content operations installed; features remain disabled.");
  }
  const queueMigration = "supabase/migrations/20261204045103_provision_private_content_queues.sql";
  if (apply) {
    const installedFunction = await sql`select pg_get_functiondef('public.ice_content_enqueue(text,uuid,uuid,jsonb,text,jsonb)'::regprocedure) definition`;
    if (!installedFunction[0].definition.includes('v_topic_id')) {
      await sql.begin(async tx => { await tx.unsafe(await readFile(queueMigration, "utf8")); });
      console.log("Runtime queue provisioning restricted to migrations.");
    }
    const reportingInstalled = await sql`select pg_get_functiondef(p.oid) definition from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='ice_analytics_report' and p.pronargs=5`;
    if (!reportingInstalled.length || !reportingInstalled[0].definition.includes('limit 500')) {
      const reportingMigration = "supabase/migrations/20261204050403_content_reporting_and_ingestion_limits.sql";
      await sql.begin(async tx => { await tx.unsafe(await readFile(reportingMigration, "utf8")); });
      console.log("Revision reporting and bounded ingestion installed.");
    }
  }
  const after = await sql`select md5(coalesce(string_agg(namespace||id||revision::text||payload::text,'' order by namespace,id),'')) digest from public.ice_documents`;
  if (before[0].digest !== after[0].digest) throw new Error("CMS changed during verification; investigate concurrent writers.");
  console.log("Existing CMS/auth/quote documents unchanged.");
} catch (error) { const failure = error as { code?: string; position?: string; message?: string }; console.error("Content migration failed. Code:", failure.code || "verification-failed"); if (failure.code === "42601") console.error("Migration syntax:", failure.position, failure.message?.slice(0, 160)); process.exitCode = 1; }
finally { await sql.end(); }
