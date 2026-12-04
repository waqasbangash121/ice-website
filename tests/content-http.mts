import assert from "node:assert/strict";
import { randomUUID, randomBytes, scryptSync } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdir, writeFile, access } from "node:fs/promises";
import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { services } from "../src/data/services";
import { bundleFixture, topicFixture } from "./content-fixtures";
import { emptyDetails } from "../src/lib/quote/schema";
nextEnv.loadEnvConfig(process.cwd());
const scope = `qa-content-http-${randomUUID().slice(0, 8)}-`; const base = "http://localhost:3005";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
const password = randomBytes(24).toString("hex"); const salt = randomBytes(16).toString("hex"); const workerSecret = randomBytes(32).toString("hex");
const fixtures = [{ namespace: "staff", id: scope + "operator", payload: { username: "qa-content-editor", passwordHash: salt + ":" + scryptSync(password, salt, 64).toString("hex") }, revision: 1 }, { namespace: "workspace", id: scope + "main", payload: seedCompositions(), revision: 1 }, ...services.map(service => ({ namespace: "services", id: scope + service.id, payload: { draft: service, status: "draft", version: 0, owner: "QA", source: "Synthetic fixture", history: [] }, revision: 1 }))];
let server: ReturnType<typeof spawn> | undefined; let logs = "";
const request = (path: string, init?: RequestInit) => fetch(base + path, { redirect: "manual", ...init });
const json = (path: string, body: unknown, cookie = "", origin = base) => request(path, { method: "POST", headers: { origin, cookie, "content-type": "application/json" }, body: JSON.stringify(body) });
const form = (path: string, body: Record<string, string>, cookie = "") => request(path, { method: "POST", headers: { origin: base, cookie, "content-type": "application/x-www-form-urlencoded", accept: "application/json" }, body: new URLSearchParams(body) });
try {
  assert.equal((await db.from("ice_documents").insert(fixtures)).error, null);
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--port", "3005"], { env: { ...process.env, ICE_STORAGE: "supabase", ICE_STORAGE_SCOPE: scope, ICE_CONTENT_AUTOMATION_ENABLED: "false", OPENAI_API_KEY: "", ICE_ANALYTICS_ENABLED: "true", ICE_DEPLOYMENT_ENV: "qa", ICE_ANALYTICS_RATE_SECRET: randomBytes(32).toString("hex"), ICE_CONTENT_WORKER_SECRET: workerSecret }, stdio: ["ignore", "pipe", "pipe"] });
  server.stdout!.on("data", chunk => { logs += chunk; }); server.stderr!.on("data", chunk => { logs += chunk; });
  let ready = false; for (let i = 0; i < 80; i++) { if (server.exitCode !== null) throw new Error("QA server exited"); try { if ((await request("/admin/login")).ok) { ready = true; break; } } catch {} await new Promise(resolve => setTimeout(resolve, 250)); } assert.ok(ready);
  assert.equal((await json("/api/admin/automation", { action: "dispatch" })).status, 401);
  assert.equal((await json("/api/admin/automation", {}, "", "https://untrusted.example")).status, 403);
  const login = await form("/api/admin/auth", { username: "qa-content-editor", password }); const cookie = login.headers.get("set-cookie")!.split(";")[0]; assert.ok(cookie);
  for (const path of ["/admin/automation", "/admin/analytics?environment=qa", "/guides", "/blog"]) { const response = await request(path, { headers: { cookie } }); assert.equal(response.status, 200, path); assert.ok(!/blocking-prerender|Next.js encountered uncached data/.test(await response.text())); }
  assert.equal((await json("/api/admin/automation", { action: "commission", topic: {} }, cookie)).status, 503, "paid generation disabled");
  assert.equal((await json("/api/internal/content-worker", { action: "stage" })).status, 401);
  const worker = await request("/api/internal/content-worker", { method: "POST", headers: { authorization: `Bearer ${workerSecret}`, "content-type": "application/json" }, body: JSON.stringify({ action: "stage" }) }); assert.equal((await worker.json()).processed, false);
  const bundle = bundleFixture();
  assert.equal((await db.from("ice_content_topics").insert({ scope, id: bundle.topicId, intent_key: "qa-topic", payload: topicFixture(), owner: "QA" })).error, null);
  assert.equal((await db.from("ice_content_jobs").insert({ scope, id: bundle.importKey, topic_id: bundle.topicId, request_key: randomUUID(), state: "ready", payload: topicFixture(), actor: "QA", result: bundle })).error, null);
  assert.equal((await request(bundle.page.path)).status, 404);
  const imported = await json("/api/admin/automation", { action: "import", id: bundle.importKey }, cookie); assert.equal(imported.status, 200); const { pageId } = await imported.json();
  assert.equal((await request(bundle.page.path)).status, 404, "import does not publish");
  assert.equal((await json("/api/admin/automation", { action: "import", id: bundle.importKey }, cookie)).status, 200, "import replay is safe");
  const workspace = async () => { const result = await db.from("ice_documents").select("payload").eq("namespace", "workspace").eq("id", scope + "main").single(); assert.equal(result.error, null); return result.data!.payload as ReturnType<typeof seedCompositions>; };
  let store = await workspace(); const page = store.pages[pageId];
  const today = new Date().toISOString().slice(0, 10); page.draft.article!.publishedOn = today; page.draft.article!.updatedOn = today;
  const save = async (kind: string, id: string, content: unknown, version: number) => { const response = await form(`/api/admin/composition/${kind}/${id}`, { action: "save", content: JSON.stringify(content), version: String(version), owner: "QA reviewer", source: "Synthetic integration fixture" }, cookie); assert.equal(response.status, 200, await response.text()); };
  await save("pages", pageId, page.draft, page.version);
  const transition = async (kind: string, id: string, action: string, version: number) => form(`/api/admin/composition/${kind}/${id}`, { action, version: String(version) }, cookie);
  assert.equal((await transition("pages", pageId, "review", 2)).status, 200);
  assert.equal((await transition("pages", pageId, "approve", 3)).status, 400, "cannot approve unpublished dependencies");
  store = await workspace();
  for (const placement of store.pages[pageId].draft.placements.filter(p => p.enabled)) {
    const record = store.blocks[placement.ref];
    if (record.draft.type === "B23") record.draft.authorReview = { author: "QA author", authorRole: "Synthetic role", reviewer: "QA reviewer", reviewerRole: "Synthetic role", reviewedOn: today };
    if (record.draft.type === "B24") record.draft.sources!.forEach(source => { source.reviewed = true; source.retrievedOn = today; });
    let version = record.version;
    if (["B23", "B24"].includes(record.draft.type)) { await save("blocks", placement.ref, record.draft, version); version++; }
    for (const action of ["review", "approve", "publish"]) { const response = await transition("blocks", placement.ref, action, version++); assert.equal(response.status, 200, await response.text()); }
  }
  for (const [action, version] of [["approve", 3], ["publish", 4]] as const) { const response = await transition("pages", pageId, action, version); assert.equal(response.status, 200, await response.text()); }
  const publicPage = await request(bundle.page.path); assert.equal(publicPage.status, 200); const html = await publicPage.text(); assert.match(html, /QA author/); assert.match(html, /Sources and limitations/); assert.match(html, /noindex/);
  assert.match(await (await request("/guides")).text(), new RegExp(bundle.page.title));
  const event = { eventId: randomUUID(), navigationId: randomUUID(), eventName: "content_view", visitorId: randomUUID(), sessionId: randomUUID(), path: bundle.page.path, consentVersion: "1" };
  assert.equal((await (await json("/api/content-analytics", event)).json()).recorded, false, "no consent, no event");
  const consent = "ice_analytics_consent=1";
  assert.equal((await (await json("/api/content-analytics", event, consent)).json()).recorded, true);
  assert.equal((await (await json("/api/content-analytics", event, consent)).json()).recorded, false, "event replay deduped");
  assert.equal((await json("/api/content-analytics", { ...event, email: "private@example.com" }, consent)).status, 400);
  assert.equal((await json("/api/content-analytics", event, consent, "https://untrusted.example")).status, 403);
  assert.equal((await (await json("/api/content-analytics", { ...event, eventId: randomUUID(), navigationId: randomUUID() }, consent + "; " + cookie)).json()).recorded, false, "staff excluded");
  const quote = await json("/api/quote-draft", { details: { ...emptyDetails, serviceId: "end-of-lease-cleaning", location: "Sydney", property: "house", bedrooms: "2", bathrooms: "1", furnished: "unfurnished", condition: "standard" }, version: 0, sourcePath: bundle.page.path, entryKey: `${bundle.page.path}|end-of-lease-cleaning|`, complete: true }); assert.equal(quote.status, 200); assert.equal((await quote.json()).draft.sourcePath, bundle.page.path);
  assert.equal((await json("/api/quote-submit", {})).status, 503, "lead delivery remains off");
  const dashboard = await request("/admin/analytics?environment=qa", { headers: { cookie } }); assert.equal(dashboard.status, 200); assert.match(await dashboard.text(), /Insufficient sample/);
  console.log("Content HTTP checks passed: staff/origin guards, disabled generation, private import, dependency publication, guide discovery, consent/PII/staff exclusion and article-to-quote context.");
  if (process.argv.includes("--browser")) {
    // Disposable queue states let browser checks exercise review/import/conflict UI
    // with paid generation disabled. The finally block deletes this exact scope.
    const review = bundleFixture(); review.page.title = "QA proposal review";
    review.page.path = "/guides/end-of-lease-cleaning/qa-proposal-review";
    const conflict = bundleFixture();
    conflict.base = {pageId,version:0,dependencies:"stale-qa-revision",blockVersions:{}};
    assert.equal((await db.from("ice_content_jobs").insert([
      {scope,id:review.importKey,topic_id:bundle.topicId,request_key:randomUUID(),state:"ready",payload:{...topicFixture(),title:review.page.title,path:review.page.path},actor:"QA",result:review,base:null,error_code:null},
      {scope,id:conflict.importKey,topic_id:bundle.topicId,request_key:randomUUID(),state:"conflict",payload:{...topicFixture(),title:"QA refresh conflict"},actor:"QA",result:conflict,base:conflict.base,error_code:null},
      {scope,id:randomUUID(),topic_id:bundle.topicId,request_key:randomUUID(),state:"failed",payload:{...topicFixture(),title:"QA failed attempt"},actor:"QA",result:{},base:null,error_code:"provider-unavailable"},
    ])).error,null);
    await mkdir(".data", { recursive: true });
    const marker = `.data/content-browser-done-${scope}`;
    await writeFile(".data/content-browser-fixture.json", JSON.stringify({ base, username: "qa-content-editor", password, pageId, articlePath: bundle.page.path, marker }), { mode: 0o600 });
    console.log("Isolated browser fixture ready on localhost:3005.");
    for (;;) { try { await access(marker); break; } catch {} await new Promise(resolve => setTimeout(resolve, 1000)); }
  }
} catch (error) { console.error("Content HTTP verification failed:", error instanceof Error ? error.message : "unknown"); if (/Error|error|uncached/.test(logs)) console.error(logs.slice(-5000)); process.exitCode = 1; }
finally {
  server?.kill("SIGTERM");
  await db.from("ice_analytics_events").delete().eq("scope", scope); await db.from("ice_analytics_limits").delete().eq("scope", scope);
  await db.from("ice_content_jobs").delete().eq("scope", scope); await db.from("ice_content_topics").delete().eq("scope", scope);
  await db.from("ice_documents").delete().like("id", scope + "%");
  console.log("Scoped content HTTP fixtures cleaned.");
}
