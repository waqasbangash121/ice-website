import { NextRequest } from "next/server";
import { analyticsEnvironment, recordAnalytics } from "@/lib/content-analytics/server";
import { parseAnalyticsPayload } from "@/lib/content-analytics/model";
import { boundedJson, sameOrigin } from "@/lib/admin/json-request";
const reply = (recorded: boolean, status = 200) => Response.json({ recorded }, { status, headers: { "Cache-Control": "no-store" } });
export async function POST(request: NextRequest) {
  if (!analyticsEnvironment()) return reply(false);
  if (!sameOrigin(request)) return reply(false, 403);
  if (request.cookies.has("ice_staff") || request.cookies.get("ice_analytics_consent")?.value !== "1") return reply(false);
  if (/bot|crawler|spider|headless/i.test(request.headers.get("user-agent") || "")) return reply(false);
  let payload; try { payload = parseAnalyticsPayload(await boundedJson(request, 2500)); } catch { return reply(false, 400); }
  try { return reply(await recordAnalytics(payload, request.headers.get("x-nf-client-connection-ip") || "")); }
  catch { return reply(false, 503); }
}
