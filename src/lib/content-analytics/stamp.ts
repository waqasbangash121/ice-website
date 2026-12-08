import { createHmac, timingSafeEqual } from "node:crypto";
export interface ContentStamp { path: string; revision: string; scope: string; environment: string; issued: number; kind?: "not-found" }
export function signContentStamp(path: string, revision: string, kind?: "not-found") {
  const key = process.env.ICE_ANALYTICS_RATE_SECRET; if (!key) return undefined;
  const value: ContentStamp = { path, revision, scope: process.env.ICE_STORAGE_SCOPE || "main", environment: process.env.ICE_DEPLOYMENT_ENV || "", issued: Date.now(), ...(kind ? {kind} : {}) };
  const encoded = Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encoded}.${createHmac("sha256", key).update(encoded).digest("hex")}`;
}
export function readContentStamp(token: string, path: string): ContentStamp | null {
  const key = process.env.ICE_ANALYTICS_RATE_SECRET; if (!key || token.length > 1000) return null;
  const [encoded, signature, extra] = token.split("."); if (extra || !encoded || !signature || !/^[a-f0-9]{64}$/.test(signature)) return null;
  const expected = createHmac("sha256", key).update(encoded).digest();
  if (!timingSafeEqual(expected, Buffer.from(signature, "hex"))) return null;
  try { const data = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as ContentStamp; return (data.kind === undefined || data.kind === "not-found") && data.path === path && /^[a-f0-9]{64}$/.test(data.revision) && data.scope === (process.env.ICE_STORAGE_SCOPE || "main") && data.environment === (process.env.ICE_DEPLOYMENT_ENV || "") && typeof data.issued === "number" && data.issued <= Date.now() && data.issued > Date.now() - 86400000 ? data : null; } catch { return null; }
}
