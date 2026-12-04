import { workerAuthorized } from "@/lib/content-automation/worker-auth";
import { processContentStage } from "@/lib/content-automation/worker";
import { contentRpc } from "@/lib/content-automation/repository";
import { boundedJson } from "@/lib/admin/json-request";
export async function POST(request: Request) {
  if (!workerAuthorized(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await boundedJson(request, 1000);
    if (body.action === "retention") { await contentRpc("ice_content_retention"); return Response.json({ cleaned: true }); }
    if (body.action !== "stage") return Response.json({ error: "Unknown action" }, { status: 400 });
    return Response.json(await processContentStage(), { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ error: "Worker stage unavailable" }, { status: 503 }); }
}
