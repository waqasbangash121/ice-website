import "server-only";
import { createHash, createHmac } from "node:crypto";
import { readCompositions, pageDependencies } from "@/lib/blocks/store";
import { getServices } from "@/lib/content";
import { privateDatabase } from "@/lib/supabase/storage";
import { operationScope } from "@/lib/content-automation/repository";
import { safePath, type AnalyticsPayload, type AnalyticsReport } from "./model";
import { readContentStamp } from "./stamp";
import { recoveryAnalyticsIdentity } from "./recovery-identity";
export function analyticsEnvironment(): "production" | "qa" | null { const value = process.env.ICE_DEPLOYMENT_ENV; if (process.env.CONTEXT && process.env.CONTEXT !== "production") return null; return process.env.ICE_ANALYTICS_ENABLED === "true" && (value === "production" || value === "qa") ? value : null; }
export async function resolveContentIdentity(path: string) {
  if (!safePath(path)) return null;
  const store = await readCompositions();
  const record = Object.values(store.pages).find(p => p.publishedRevision > 0 && p.published.path === path);
  if (record) return { contentId: `page:${record.published.id}`, path, revision: createHash("sha256").update(`${record.publishedRevision}:${pageDependencies(record.published, store)}`).digest("hex"), serviceId: record.published.serviceId, family: record.published.article?.kind || store.templates[record.published.template]?.published.referenceId || record.published.template };
  const service = (await getServices()).find(s => path === `/services/${s.slug}`);
  if (service) return { contentId: `service:${service.id}`, path, revision: createHash("sha256").update(JSON.stringify(service)).digest("hex"), serviceId: service.id, family: "service" };
  const fixed: Record<string, string> = { "/": "home", "/services": "services", "/locations": "locations", "/locations/nsw": "nsw", "/locations/nsw/suburbs/sydney": "sydney", "/get-a-free-quote": "quote", "/guides": "guides", "/blog": "blog" };
  if (fixed[path]) return { contentId: `route:${fixed[path]}`, path, revision: process.env.COMMIT_REF || "review-build", serviceId: "", family: "utility" };
  const guideService = (await getServices()).find(s => path === `/guides/${s.slug}`);
  return guideService ? { contentId: `guide-hub:${guideService.id}`, path, revision: process.env.COMMIT_REF || "review-build", serviceId: guideService.id, family: "guide-hub" } : null;
}
export async function recordAnalytics(payload: AnalyticsPayload, networkIdentity: string) {
  const environment = analyticsEnvironment(); if (!environment) return false;
  const stamp = payload.contentStamp ? readContentStamp(payload.contentStamp, payload.path) : null;
  if (payload.contentStamp && !stamp) return false;
  const identity = stamp?.kind === "not-found" ? recoveryAnalyticsIdentity(payload) : await resolveContentIdentity(payload.path); if (!identity) return false;
  if (stamp) identity.revision = stamp.revision;
  const target = payload.targetPath ? await resolveContentIdentity(payload.targetPath) : null;
  if (payload.eventName === "internal_link_click" && !target) return false;
  if (["quote_started", "quote_review_reached"].includes(payload.eventName) && payload.path !== "/get-a-free-quote") return false;
  // Optional article attribution is validated independently from necessary quote recovery.
  const source = payload.sourcePath && payload.path === "/get-a-free-quote" ? await resolveContentIdentity(payload.sourcePath) : null;
  const reporting = source && ["quote_started", "quote_review_reached"].includes(payload.eventName) ? source : identity;
  const secret = process.env.ICE_ANALYTICS_RATE_SECRET; if (!secret) throw new Error("Analytics rate limiting is not configured.");
  const identityHash = createHmac("sha256", secret).update(networkIdentity || payload.visitorId).digest("hex");
  const { data, error } = await privateDatabase().rpc("ice_analytics_ingest", { p_event: { ...reporting, scope: operationScope(), environment, eventId: payload.eventId, navigationId: payload.navigationId, eventName: payload.eventName, visitorId: payload.visitorId, sessionId: payload.sessionId, targetId: target?.contentId || null }, p_identity: identityHash });
  if (error) throw new Error("Analytics storage unavailable."); return Boolean(data);
}
export async function analyticsReport(start: string, end: string, environment: "production" | "qa" = "production", filter: { contentId?: string; revision?: string; serviceId?: string; family?: string } = {}): Promise<AnalyticsReport> {
  const { data, error } = await privateDatabase().rpc("ice_analytics_report", { p_scope: operationScope(), p_environment: environment, p_start: start, p_end: end, p_filter: filter });
  if (error) throw new Error("Analytics unavailable. Check database connectivity and the content operations migration."); return data as AnalyticsReport;
}
