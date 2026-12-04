import "server-only";
export async function dispatchContentWorker() {
  const origin = process.env.ICE_WORKER_ORIGIN; const secret = process.env.ICE_CONTENT_WORKER_SECRET;
  if (!origin || !secret || secret.length < 32) return false;
  const url = new URL(origin); if (url.protocol !== "https:" || url.pathname !== "/" || url.username || url.password) throw new Error("Configure an HTTPS worker origin without a path or credentials.");
  try { const response = await fetch(new URL("/.netlify/functions/content-worker", url), { method: "POST", headers: { authorization: `Bearer ${secret}` }, signal: AbortSignal.timeout(5000) }); return response.ok; } catch { return false; }
}
