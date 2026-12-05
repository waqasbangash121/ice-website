import sharp from "sharp";
export const maxImageBytes = 4 * 1024 * 1024;
export async function normalizeImage(bytes: Buffer, mime: string) {
  if (!bytes.length || bytes.length > maxImageBytes) throw new Error("Choose an image smaller than 4 MB.");
  if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(mime)) throw new Error("Choose a JPEG, PNG, WebP or AVIF image.");
  const image = sharp(bytes, { limitInputPixels: 25000000, failOn: "warning" });
  const metadata = await image.metadata();
  if (!["jpeg", "png", "webp", "avif", "heif"].includes(metadata.format || "") || (metadata.pages || 1) > 1) throw new Error("Choose a static image.");
  return image.rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
}
