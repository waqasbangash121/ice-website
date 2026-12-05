import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
nextEnv.loadEnvConfig(process.cwd());
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
const bucket = "ice-cms-images";
const current = await db.storage.getBucket(bucket);
if (!current.data) {
  const created = await db.storage.createBucket(bucket, { public: false, fileSizeLimit: 4194304, allowedMimeTypes: ["image/webp"] });
  if (created.error) throw new Error("Private image bucket setup failed.");
} else if (current.data.public) throw new Error("Image bucket must be private.");
const id = "qa-" + randomUUID() + ".webp";
try {
  const bytes = await sharp({ create: { width: 2, height: 2, channels: 3, background: "white" } }).webp().toBuffer();
  if ((await db.storage.from(bucket).upload(id, bytes, { contentType: "image/webp", upsert: false })).error) throw new Error("Image storage write failed.");
  const read = await db.storage.from(bucket).download(id);
  if (read.error || !Buffer.from(await read.data.arrayBuffer()).equals(bytes)) throw new Error("Image storage read verification failed.");
  const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  if (!(await anon.storage.from(bucket).download(id)).error) throw new Error("Anonymous image access must be denied.");
  console.log("Private image storage write/read and anonymous denial passed.");
} finally {
  if ((await db.storage.from(bucket).remove([id])).error) throw new Error("Synthetic image cleanup failed.");
}
