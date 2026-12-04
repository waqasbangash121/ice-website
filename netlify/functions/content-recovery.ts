/** Scheduled recovery is inert until explicitly configured/enabled on the host. */
export default async function handler() {
  if (process.env.CONTEXT && process.env.CONTEXT !== "production") return new Response(null, { status: 204 });
  const origin = process.env.ICE_WORKER_ORIGIN; const secret = process.env.ICE_CONTENT_WORKER_SECRET;
  if (!origin || !secret || secret.length < 32 || !/^https:\/\/[^/]+\/?$/.test(origin)) return new Response(null, { status: 204 });
  if (process.env.ICE_CONTENT_AUTOMATION_ENABLED === "true") await fetch(new URL("/.netlify/functions/content-worker", origin), { method: "POST", headers: { authorization: `Bearer ${secret}` }, signal: AbortSignal.timeout(5000) });
  if (process.env.ICE_ANALYTICS_ENABLED === "true") await fetch(new URL("/api/internal/content-worker", origin), { method: "POST", headers: { authorization: `Bearer ${secret}`, "content-type": "application/json" }, body: JSON.stringify({ action: "retention" }), signal: AbortSignal.timeout(15000) });
  return new Response(null, { status: 204 });
}
export const config = { schedule: "*/5 * * * *" };
