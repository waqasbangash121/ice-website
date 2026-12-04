export async function boundedJson(request: Request, maxBytes = 12000): Promise<Record<string, unknown>> {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") throw new Error("Expected JSON.");
  const reader = request.body?.getReader(); if (!reader) throw new Error("Missing request body.");
  let size = 0; const chunks: Uint8Array[] = [];
  for (;;) { const next = await reader.read(); if (next.done) break; size += next.value.byteLength; if (size > maxBytes) { await reader.cancel(); throw new Error("Request is too large."); } chunks.push(next.value); }
  const value: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Expected one JSON object."); return value as Record<string, unknown>;
}
export const sameOrigin = (request: Request) => request.headers.get("origin") === new URL(request.url).origin && request.headers.get("sec-fetch-site") !== "cross-site";
