import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { databaseEnabled, privateDatabase } from "@/lib/supabase/storage";
const bucket = "ice-cms-images";
const directory = () => path.join(process.env.ADMIN_DATA_DIR || path.join(process.cwd(), ".data", "admin"), "media");
export const validImageId = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.webp$/.test(id);
export async function saveImage(bytes: Buffer) {
  const id = randomUUID() + ".webp";
  if (databaseEnabled()) {
    const storage = privateDatabase().storage;
    const existing = await storage.getBucket(bucket);
    if (existing.error) {
      if (!["404", "400"].includes(String(existing.error.statusCode))) throw new Error("Image storage is unavailable.");
      const created = await storage.createBucket(bucket, { public: false, fileSizeLimit: 4194304, allowedMimeTypes: ["image/webp"] });
      if (created.error && !(await storage.getBucket(bucket)).data) throw new Error("Image storage setup failed.");
    }
    if (existing.data?.public) throw new Error("Image storage must be private.");
    const result = await storage.from(bucket).upload(id, bytes, { contentType: "image/webp", upsert: false });
    if (result.error) throw new Error("Image upload failed. Please try again.");
  } else {
    await mkdir(directory(), { recursive: true, mode: 0o700 });
    await writeFile(path.join(directory(), id), bytes, { flag: "wx", mode: 0o600 });
  }
  return `/api/media/${id}`;
}
export async function readImage(id: string) {
  if (!validImageId(id)) return null;
  if (databaseEnabled()) {
    const result = await privateDatabase().storage.from(bucket).download(id);
    if (result.error) { if (String(result.error.statusCode) === "404" || String(result.error.statusCode) === "400") return null; throw new Error("Image storage is unavailable."); }
    return Buffer.from(await result.data.arrayBuffer());
  }
  try { return await readFile(path.join(directory(), id)); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return null; throw error; }
}
