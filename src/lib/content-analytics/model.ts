export const analyticsEventNames = ["content_view", "internal_link_click", "quote_cta_click", "phone_cta_click", "quote_started", "quote_review_reached"] as const;
export type AnalyticsEventName = typeof analyticsEventNames[number];
export interface AnalyticsPayload { eventId: string; navigationId: string; eventName: AnalyticsEventName; visitorId: string; sessionId: string; path: string; targetPath?: string; sourcePath?: string; contentStamp?: string; consentVersion: "1" }
export const isUuid = (value: unknown): value is string => typeof value === "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(value);
export const safePath = (value: unknown): value is string => typeof value === "string" && value.length <= 200 && /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/.test(value) && !/^\/(admin|api)(\/|$)/.test(value);
// Recovery receipts permit legacy extensions/case/slashes, never query strings,
// fragments, encoded identifiers, dotfiles, traversal or private endpoint paths.
export const safeRecoveryPath = (value: unknown): value is string => typeof value === "string" && value.length <= 200 && /^\/(?:[a-z0-9_~-][a-z0-9._~-]*\/)*[a-z0-9_~-][a-z0-9._~-]*\/?$/i.test(value) && !/^\/(admin|api|_next|brand|images)(\/|$)/i.test(value);
export function parseAnalyticsPayload(raw: unknown): AnalyticsPayload {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Invalid event.");
  const input = raw as Record<string, unknown>;
  const fields = ["eventId", "navigationId", "eventName", "visitorId", "sessionId", "path", "targetPath", "sourcePath", "contentStamp", "consentVersion"];
  if (input.contentStamp !== undefined && (typeof input.contentStamp !== "string" || input.contentStamp.length > 1000)) throw new Error("Invalid content revision stamp.");
  if (Object.keys(input).some(key => !fields.includes(key))) throw new Error("Unexpected event fields.");
  const recoveryCandidate = input.eventName === "content_view" && typeof input.contentStamp === "string" && safeRecoveryPath(input.path);
  if (![input.eventId, input.navigationId, input.visitorId, input.sessionId].every(isUuid) || !analyticsEventNames.includes(input.eventName as AnalyticsEventName) || (!safePath(input.path) && !recoveryCandidate) || (input.targetPath !== undefined && !safePath(input.targetPath)) || (input.sourcePath !== undefined && !safePath(input.sourcePath)) || input.consentVersion !== "1") throw new Error("Invalid event identity or path.");
  return input as unknown as AnalyticsPayload;
}
export interface AnalyticsRow { content_id: string; path: string; service_id: string; family: string; views: number; visitors: number; sessions: number; quote_clicks: number; phone_clicks: number; quote_starts: number; quote_reviews: number; internal_clicks: number; cta_views: number; last_event: string }
export interface AnalyticsReport { views: number; visitors: number; sessions: number; rows: AnalyticsRow[]; lastEvent: string | null; versions?: { content_id: string; revision: string; views: number; clicks: number }[]; targets?: { content_id: string; target_id: string; clicks: number }[] }
export function ctaRate(row: Pick<AnalyticsRow, "views" | "cta_views">) { return row.views > 0 ? Math.round(row.cta_views / row.views * 1000) / 10 : 0; }
export function refreshRecommendation(row: AnalyticsRow) { return row.family === "not-found" ? "Review links to this missing address and add an appropriate destination or redirect." : row.views < 50 ? "Insufficient sample for a performance recommendation." : ctaRate(row) < 2 ? "Review intent, service relevance and CTA placement. This is a review suggestion, not proof of weak content." : "Continue observing comparable periods before changing this page."; }
