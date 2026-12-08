import {createHash} from "node:crypto";
import sharp from "sharp";
import { getStaff } from "@/lib/admin/auth";
import { sameOrigin } from "@/lib/admin/json-request";
import { maxImageBytes, normalizeImage } from "@/lib/media/image";
import { saveImage } from "@/lib/media/store";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  if (!await getStaff()) return Response.json({ error: "Sign in again to upload images." }, { status: 401 });
  if (Number(request.headers.get("content-length")) > maxImageBytes) return Response.json({ error: "Choose an image smaller than 4 MB." }, { status: 413 });
  const reader = request.body?.getReader();
  if (!reader) return Response.json({ error: "Choose an image." }, { status: 400 });
  let size = 0; const chunks: Uint8Array[] = [];
  for (;;) { const part = await reader.read(); if (part.done) break; size += part.value.length; if (size > maxImageBytes) { await reader.cancel(); return Response.json({ error: "Choose an image smaller than 4 MB." }, { status: 413 }); } chunks.push(part.value); }
  const original=Buffer.concat(chunks);const sourceSha256=createHash("sha256").update(original).digest("hex");
  let bytes: Buffer;
  try { bytes = await normalizeImage(original, request.headers.get("content-type") || ""); }
  catch { return Response.json({ error: "Choose a valid static JPEG, PNG, WebP or AVIF image under 4 MB and 25 megapixels." }, { status: 400 }); }
  try { const metadata=await sharp(bytes).metadata(); return Response.json({ src: await saveImage(bytes),width:metadata.width,height:metadata.height,sourceSha256 }, { headers: { "Cache-Control": "no-store" } }); }
  catch { return Response.json({ error: "Image storage is unavailable. Please try again." }, { status: 503 }); }
}
