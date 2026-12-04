import { createHash, timingSafeEqual } from "node:crypto";
export function workerAuthorized(request: Request) {
  const secret = process.env.ICE_CONTENT_WORKER_SECRET;
  if (!secret || secret.length < 32) return false;
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(request.headers.get("authorization") || ""), hash(`Bearer ${secret}`));
}
