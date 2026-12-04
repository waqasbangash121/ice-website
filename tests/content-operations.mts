import assert from "node:assert/strict";
import { randomUUID, createHash } from "node:crypto";
import nextEnv from "@next/env";
import postgres from "postgres";
import { createClient } from "@supabase/supabase-js";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { services } from "../src/data/services";
import { applyDraftBundle } from "../src/lib/blocks/draft-import";
import { pageDependencies } from "../src/lib/blocks/commands";
import { articleBundle, validateGeneratedArticle } from "../src/lib/content-automation/generation";
import { parseTopic, type ContentJob } from "../src/lib/content-automation/model";
nextEnv.loadEnvConfig(process.cwd());
const scope = `qa-content-${randomUUID().slice(0, 8)}-`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
const sql = postgres(process.env.SUPABASE_DB_URL!, { ssl: "require", max: 2, prepare: false, connect_timeout: 10, onnotice: () => {} });
const queue = "ice_content_" + createHash("md5").update(scope).digest("hex").slice(0, 16);
async function rpc<T>(name: string, params: Record<string, unknown> = {}) { const result = await db.rpc(name, { p_scope: scope, ...params }); assert.equal(result.error, null, `${name}: ${result.error?.code || ""} ${result.error?.message || ""}`); return result.data as T; }
const topic = parseTopic({ id: "qa-guide", title: "QA preparation questions", kind: "guide", serviceId: "end-of-lease-cleaning", path: "/guides/end-of-lease-cleaning/qa-guide", focusKeyword: "preparation questions", intent: "Prepare questions for assessment", audience: "QA", angle: "Assessment questions", brief: "Synthetic QA brief; never production content.", approvedFacts: "Scope needs confirmation.", briefApproved: true, author: "QA", reviewer: "QA", sources: [{ title: "QA source", publisher: "QA", url: "https://example.com/source", applicability: "Synthetic fixture" }] });
const jobId = randomUUID(); const request = randomUUID();
try {
  const before = await sql`select md5(coalesce(string_agg(namespace||id||revision::text||payload::text,'' order by namespace,id),'')) digest from public.ice_documents`;
  for (const table of ["ice_content_jobs", "ice_content_topics", "ice_content_job_artifacts", "ice_content_budget_reservations", "ice_analytics_events", "ice_analytics_limits"]) { const denied = await anon.from(table).select("*").limit(1); assert.ok(denied.error || denied.data?.length === 0, `${table} is private`); }
  assert.ok((await anon.rpc("ice_content_claim", { p_scope: scope })).error, "anonymous queue execution denied");
  const privateFunctions = await sql`select p.proname,p.prosecdef,has_function_privilege('anon',p.oid,'execute') anon,has_function_privilege('authenticated',p.oid,'execute') authenticated from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and (p.proname like 'ice_content_%' or p.proname like 'ice_analytics_%')`;
  assert.equal(privateFunctions.length, 9); for (const fn of privateFunctions) { assert.equal(fn.prosecdef, false); assert.equal(fn.anon, false); assert.equal(fn.authenticated, false); }
  await sql`select pgmq.create(${queue})`;
  await sql.unsafe(`alter table pgmq."q_${queue}" enable row level security; alter table pgmq."a_${queue}" enable row level security; grant select,insert,update,delete on pgmq."q_${queue}",pgmq."a_${queue}" to service_role; grant usage,select on sequence pgmq."q_${queue}_msg_id_seq" to service_role;`);
  const job = await rpc<ContentJob>("ice_content_enqueue", { p_id: jobId, p_request: request, p_topic: topic, p_actor: "QA", p_base: null });
  assert.equal(job.id, jobId);
  const replay = await rpc<ContentJob>("ice_content_enqueue", { p_id: randomUUID(), p_request: request, p_topic: topic, p_actor: "QA", p_base: null }); assert.equal(replay.id, jobId);
  const claims = await Promise.all([rpc<ContentJob | null>("ice_content_claim"), rpc<ContentJob | null>("ice_content_claim")]);
  const claimed = claims.find(Boolean)!; assert.equal(claims.filter(Boolean).length, 1, "single worker lease");
  const budgets = { p_id: jobId, p_lease: claimed.lease, p_amount: 800, p_daily: 1000, p_monthly: 1000, p_job_limit: 1000, p_operation: "generation" };
  assert.equal(await rpc("ice_content_reserve", { ...budgets, p_attempt: 1 }), true);
  assert.equal(await rpc("ice_content_reserve", { ...budgets, p_attempt: 1 }), false, "ambiguous replay never repeats paid call");
  assert.equal(await rpc("ice_content_reserve", { ...budgets, p_attempt: 2 }), false, "budget is enforced");
  const competingReservations = await Promise.all([3, 4].map(attempt => rpc("ice_content_reserve", { ...budgets, p_amount: 150, p_attempt: attempt })));
  assert.equal(competingReservations.filter(Boolean).length, 1, "concurrent reservations cannot overspend");
  await sql`update public.ice_content_jobs set lease_until=now()-interval '1 second' where scope=${scope} and id=${jobId}`;
  await sql`select pgmq.set_vt(${queue},${(claimed as unknown as {message_id:number}).message_id},0)`;
  const recovered = await rpc<ContentJob>("ice_content_claim"); assert.notEqual(recovered.lease, claimed.lease);
  const finish = (lease: string, state: string, artifact: unknown) => rpc("ice_content_finish", { p_id: jobId, p_lease: lease, p_state: state, p_artifact: artifact, p_issues: [], p_attempt: 1, p_error: null });
  assert.equal(await finish(claimed.lease, "generating", {}), false, "expired worker fenced out");
  assert.equal(await finish(recovered.lease, "generating", { available: false }), true);
  const generating = await rpc<ContentJob>("ice_content_claim"); assert.equal(generating.state, "generating");
  assert.equal(await finish(generating.lease, "validating", { draft: {} }), true);
  const validating = await rpc<ContentJob>("ice_content_claim");
  const generated = validateGeneratedArticle({ title: "QA preparation", description: "Synthetic test article.", summary: "Confirm scope with the team.", sections: [{ id: "questions", heading: "Ask about preparation", paragraphs: ["Ask which preparation is appropriate for the property."] }], faq: [], relatedLinks: [{ label: "Service", href: "/services/end-of-lease-cleaning" }], sourceClaims: [{ id: "source-1", claims: ["Scope needs confirmation."] }] }, ["/services/end-of-lease-cleaning"], ["source-1"]);
  const bundle = articleBundle({ ...validating, payload: topic }, generated);
  assert.equal(await finish(validating.lease, "ready", bundle), true);
  const store = seedCompositions(); const importReceipt = applyDraftBundle(store, bundle, "QA", services.map(service => ({ draft: service })));
  const fixtures = [{ namespace: "workspace", id: scope + "main", payload: seedCompositions(), revision: 1 }, ...services.map(service => ({ namespace: "services", id: scope + service.id, payload: { draft: service, status: "draft", version: 0, owner: "QA", source: "Synthetic fixture", history: [] }, revision: 1 }))];
  assert.equal((await db.from("ice_documents").insert(fixtures)).error, null);
  const importing = await rpc<ContentJob>("ice_content_import_claim", { p_id: jobId }); assert.ok(importing.lease);
  assert.equal(await rpc("ice_content_commit_draft", { p_id: jobId, p_lease: importing.lease, p_workspace: scope + "main", p_revision: 1, p_payload: store, p_page_id: importReceipt.pageId }), true);
  assert.equal((await db.from("ice_content_jobs").select("state").eq("scope", scope).eq("id", jobId).single()).data?.state, "draft-created");
  const event = { scope, environment: "qa", eventId: randomUUID(), navigationId: randomUUID(), eventName: "content_view", visitorId: randomUUID(), sessionId: randomUUID(), contentId: `page:${importReceipt.pageId}`, path: topic.path, revision: "qa", serviceId: topic.serviceId, family: "guide" };
  const ingest = async (value: unknown) => { const result = await db.rpc("ice_analytics_ingest", { p_event: value, p_identity: "qa-hash" }); assert.equal(result.error, null); return result.data; };
  assert.equal(await ingest(event), true); assert.equal(await ingest(event), false);
  assert.equal(await ingest({ ...event, eventId: randomUUID() }), false, "one view per navigation");
  assert.equal(await ingest({ ...event, eventId: randomUUID(), eventName: "quote_cta_click" }), true);
  const report = await rpc<{views:number;visitors:number;rows:{cta_views:number}[]}>("ice_analytics_report", { p_environment: "qa", p_start: new Date(Date.now() - 86400000).toISOString(), p_end: new Date(Date.now() + 1000).toISOString() });
  assert.equal(report.views, 1); assert.equal(report.visitors, 1); assert.equal(report.rows[0].cta_views, 1);
  const filtered = await rpc<{views:number}>("ice_analytics_report", { p_environment: "qa", p_start: new Date(Date.now() - 86400000).toISOString(), p_end: new Date(Date.now() + 1000).toISOString(), p_filter: { revision: "nonexistent" } }); assert.equal(filtered.views, 0);
  assert.equal((await db.from("ice_documents").update({ payload: store, revision: 3 }).eq("namespace", "workspace").eq("id", scope + "main")).error, null);
  assert.equal((await db.from("ice_analytics_events").select("id", { count: "exact", head: true }).eq("scope", scope)).count, 2, "workspace replacement preserves event history");
  assert.equal((await db.from("ice_content_jobs").select("id", { count: "exact", head: true }).eq("scope", scope)).count, 1, "workspace replacement preserves jobs");
  const refreshId = randomUUID();
  const refreshBase = { pageId: importReceipt.pageId, version: store.pages[importReceipt.pageId].version, dependencies: pageDependencies(store.pages[importReceipt.pageId].draft, store), blockVersions: Object.fromEntries(store.pages[importReceipt.pageId].draft.placements.filter(p => p.enabled).map(p => [p.ref, store.blocks[p.ref].version])) };
  const refreshJob = await rpc<ContentJob>("ice_content_enqueue", { p_id: refreshId, p_request: randomUUID(), p_topic: topic, p_actor: "QA", p_base: refreshBase });
  const refreshBundle = articleBundle({ ...refreshJob, base: refreshBase }, generated);
  assert.equal((await db.from("ice_content_jobs").update({ state: "ready", result: refreshBundle }).eq("scope", scope).eq("id", refreshId)).error, null);
  const refreshClaim = await rpc<ContentJob>("ice_content_import_claim", { p_id: refreshId });
  const refreshReceipt = applyDraftBundle(store, refreshBundle, "QA", services.map(service => ({ draft: service })));
  assert.equal(refreshReceipt.pageId, importReceipt.pageId);
  assert.equal(store.pages[importReceipt.pageId].draft.generation?.importKey, refreshId);
  assert.equal(await rpc("ice_content_commit_draft", { p_id: refreshId, p_lease: refreshClaim.lease, p_workspace: scope + "main", p_revision: 3, p_payload: store, p_page_id: refreshReceipt.pageId }), true, "refresh draft and new receipt commit together");
  await rpc("ice_content_retention");
  const cancelledId = randomUUID();
  await rpc("ice_content_enqueue", { p_id: cancelledId, p_request: randomUUID(), p_topic: { ...topic, id: "qa-cancelled", intentKey: "qa-cancelled" }, p_actor: "QA", p_base: null });
  let cancelledClaim: ContentJob | null = null;
  for (let i = 0; i < 4; i++) { const candidate = await rpc<ContentJob | { skipped: boolean } | null>("ice_content_claim"); if (candidate && !("skipped" in candidate)) { cancelledClaim = candidate; break; } }
  assert.equal(cancelledClaim?.id, cancelledId, "dispatcher skips already-completed queue messages");
  assert.equal((await db.from("ice_content_jobs").update({ cancel_requested: true, state: "cancelled" }).eq("scope", scope).eq("id", cancelledId)).error, null);
  assert.equal(await rpc("ice_content_finish", { p_id: cancelledId, p_lease: cancelledClaim!.lease, p_state: "generating", p_artifact: {}, p_issues: [], p_attempt: 0, p_error: null }), false, "cancellation prevents late worker commits");
  console.log("Content database checks passed: private grants, durable queue, idempotency, leases, budget caps, atomic draft import, event dedupe/reporting and projection independence.");
  // Compare original documents after removing only this test's fixtures below.
  await db.from("ice_documents").delete().in("id", fixtures.map(row => row.id));
  const after = await sql`select md5(coalesce(string_agg(namespace||id||revision::text||payload::text,'' order by namespace,id),'')) digest from public.ice_documents`;
  assert.equal(after[0].digest, before[0].digest, "original source records unchanged");
} finally {
  await db.from("ice_analytics_events").delete().eq("scope", scope); await db.from("ice_analytics_limits").delete().eq("scope", scope);
  await db.from("ice_content_jobs").delete().eq("scope", scope); await db.from("ice_content_topics").delete().eq("scope", scope);
  await db.from("ice_documents").delete().like("id", scope + "%");
  try { await sql`select pgmq.drop_queue(${queue})`; } catch { /* No queue exists if setup failed before enqueue. */ }
  await sql.end();
}
