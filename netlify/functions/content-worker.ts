import { workerAuthorized } from "../../src/lib/content-automation/worker-auth";
/** Each request runs one durable stage; no Next.js internals enter this native function. */
export default async function handler(request: Request) {
  if (!workerAuthorized(request) || process.env.ICE_CONTENT_AUTOMATION_ENABLED !== "true" || (process.env.CONTEXT && process.env.CONTEXT !== "production")) return new Response(null, { status: 401 });
  const origin = process.env.ICE_WORKER_ORIGIN;
  if (!origin || !/^https:\/\/[^/]+\/?$/.test(origin)) return new Response(null, { status: 503 });
  for (let stage = 0; stage < 12; stage++) {
    const response = await fetch(new URL("/api/internal/content-worker", origin), { method: "POST", headers: { authorization: request.headers.get("authorization")!, "content-type": "application/json" }, body: JSON.stringify({ action: "stage" }), signal: AbortSignal.timeout(55000) });
    if (!response.ok) throw new Error("Content worker stage failed; durable queue retains unacknowledged work.");
    const result = await response.json(); if (!result.processed) break;
  }
  return new Response(null, { status: 204 });
}
export const config = { background: true };
