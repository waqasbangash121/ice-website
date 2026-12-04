import { randomUUID } from "node:crypto";
import { getStaff } from "@/lib/admin/auth";
import { boundedJson, sameOrigin } from "@/lib/admin/json-request";
import { automationConfiguration } from "@/lib/content-automation/config";
import { parseTopic, normalizedIntent, type ContentJob } from "@/lib/content-automation/model";
import { contentRpc, listContentJobs, listContentTopics, getContentJob, cancelContentJob, operationScope } from "@/lib/content-automation/repository";
import { dispatchContentWorker } from "@/lib/content-automation/dispatch";
import { readCompositions, pageDependencies } from "@/lib/blocks/store";
import { applyDraftBundle, type DraftBundle } from "@/lib/blocks/draft-import";
import { listManagedServices } from "@/lib/admin/content-store";
import { getServices } from "@/lib/content";
import { privateDatabase, readDocument } from "@/lib/supabase/storage";
import type { CompositionStore } from "@/lib/blocks/schema";
import { isUuid } from "@/lib/content-analytics/model";
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
export async function GET() {
  if (!await getStaff()) return reply({ error: "Unauthorized" }, 401);
  try { return reply({ jobs: await listContentJobs(), topics: await listContentTopics() }); } catch { return reply({ error: "Automation storage is unavailable." }, 503); }
}
export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply({ error: "Forbidden" }, 403);
  const staff = await getStaff(); if (!staff) return reply({ error: "Unauthorized" }, 401);
  let input: Record<string, unknown>; try { input = await boundedJson(request, 24000); } catch { return reply({ error: "Enter a bounded JSON request." }, 400); }
  try {
    if (input.action === "save-topic") {
      const topic = parseTopic(input.topic);
      if (!(await getServices()).some(s => s.id === topic.serviceId)) return reply({ error: "Choose a published service." }, 400);
      const { error } = await privateDatabase().from("ice_content_topics").insert({ scope: operationScope(), id: topic.id, intent_key: topic.intentKey, payload: topic, owner: staff.username });
      if (error) return reply({ error: "That topic ID or intent is already saved. Use its saved brief or commission a refresh." }, 409);
      return reply({ saved: true });
    }
    if (input.action === "commission") {
      if (!automationConfiguration().ready) return reply({ error: "Generation is disabled. Configure OpenAI, the model and spending caps before activation." }, 503);
      const topic = parseTopic(input.topic); const store = await readCompositions();
      if (!(await getServices()).some(s => s.id === topic.serviceId)) return reply({ error: "Choose a published service." }, 400);
      let base: DraftBundle["base"] | null = null;
      if (input.refreshPageId) {
        const record = typeof input.refreshPageId === "string" ? store.pages[input.refreshPageId] : null;
        if (!record?.draft.article || record.draft.path !== topic.path || record.draft.serviceId !== topic.serviceId) return reply({ error: "Refresh must target the existing article and service." }, 409);
        base = { pageId: record.draft.id, version: record.version, dependencies: pageDependencies(record.draft, store), blockVersions: Object.fromEntries(record.draft.placements.filter(p => p.enabled).map(p => [p.ref, store.blocks[p.ref].version])) };
      }
      if (Object.values(store.pages).some(p => p.draft.id !== base?.pageId && (p.draft.path === topic.path || (p.draft.article && normalizedIntent(p.draft.article.focusKeyword) === normalizedIntent(topic.focusKeyword)) || normalizedIntent(p.draft.intent) === normalizedIntent(topic.intent)))) return reply({ error: "An existing page covers this URL or intent. Refresh it instead." }, 409);
      const requestKey = isUuid(input.requestKey) ? input.requestKey : randomUUID();
      const job = await contentRpc<ContentJob>("ice_content_enqueue", { p_id: randomUUID(), p_request: requestKey, p_topic: topic, p_actor: staff.username, p_base: base });
      return reply({ job, dispatched: await dispatchContentWorker() }, 202);
    }
    if (input.action === "dispatch") return reply({ dispatched: await dispatchContentWorker() });
    if (typeof input.id !== "string") return reply({ error: "Choose a job." }, 400);
    if (input.action === "cancel") { await cancelContentJob(input.id); return reply({ cancelled: true }); }
    if (input.action === "rebase") {
      const job = await getContentJob(input.id);
      if (job.state !== "conflict" || !job.base || job.cancel_requested) return reply({ error: "Only a conflicting refresh proposal can be rebased." }, 409);
      const store = await readCompositions(); const record = store.pages[job.base.pageId];
      if (!record || !record.draft.article || record.draft.path !== job.payload.path) return reply({ error: "The target article is no longer compatible." }, 409);
      const base = { pageId: record.draft.id, version: record.version, dependencies: pageDependencies(record.draft, store), blockVersions: Object.fromEntries(record.draft.placements.filter(p => p.enabled).map(p => [p.ref, store.blocks[p.ref].version])) };
      const { data, error } = await privateDatabase().from("ice_content_jobs").update({ state: "ready", base, result: { ...(job.result as DraftBundle), base }, error_code: null, updated_at: new Date().toISOString() }).eq("scope", operationScope()).eq("id", job.id).eq("state", "conflict").eq("updated_at", job.updated_at).select("id").maybeSingle();
      if (error || !data) return reply({ error: "The proposal changed. Refresh status before rebasing." }, 409);
      return reply({ rebased: true });
    }
    if (input.action === "import") {
      const previous = await getContentJob(input.id); if (previous.state === "draft-created") return reply({ pageId: previous.page_id });
      const job = await contentRpc<ContentJob | null>("ice_content_import_claim", { p_id: input.id });
      if (!job) return reply({ error: "This proposal is not ready or is being imported." }, 409);
      try {
        const snapshot = await readDocument<CompositionStore>("workspace", "main"); if (!snapshot) throw new Error("Workspace unavailable.");
        const bundle = job.result as DraftBundle;
        const receipt = applyDraftBundle(snapshot.payload, bundle, staff.username, await listManagedServices(), (await getServices()).map(s => `/services/${s.slug}`));
        const committed = await contentRpc<boolean>("ice_content_commit_draft", { p_id: job.id, p_lease: job.lease, p_workspace: (process.env.ICE_STORAGE_SCOPE || "") + "main", p_revision: snapshot.revision, p_payload: snapshot.payload, p_page_id: receipt.pageId });
        if (!committed) throw new Error("Import was cancelled or its lease expired.");
        return reply(receipt);
      } catch {
        await privateDatabase().from("ice_content_jobs").update({ state: "conflict", error_code: "import-conflict", lease: null, lease_until: null }).eq("scope", operationScope()).eq("id", job.id).eq("lease", job.lease);
        return reply({ error: "The workspace, article or job changed. Rebase the proposal; existing edits were preserved." }, 409);
      }
    }
    return reply({ error: "Unknown action." }, 400);
  } catch (error) { return reply({ error: error instanceof Error ? error.message : "Content operation failed." }, 400); }
}
