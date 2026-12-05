import { getStaff } from "@/lib/admin/auth";
import { sameOrigin, boundedJson } from "@/lib/admin/json-request";
import { studioPublicLinks, readCompositions, updateCompositions } from "@/lib/blocks/store";
import { updateSiteSettings } from "@/lib/site-settings/schema";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const staff = await getStaff();
  if (!staff) return Response.json({ error: "Sign in again to save settings." }, { status: 401 });
  try {
    const input = await boundedJson(request, 24000);
    if (typeof input.action !== "string" || !Number.isInteger(input.version)) throw new Error("Invalid settings request.");
    const paths = await studioPublicLinks(await readCompositions());
    const record = await updateCompositions(store => updateSiteSettings(store, input as { action: string; version: number }, staff.username, paths));
    return Response.json({ record }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Unable to save settings." }, { status: 400 }); }
}

export async function GET() {
  if (!await getStaff()) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { settingsRecord } = await import("@/lib/site-settings/schema");
  return Response.json({ record: settingsRecord(await readCompositions()) }, { headers: { "Cache-Control": "no-store" } });
}
