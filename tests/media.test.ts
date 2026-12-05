import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { normalizeImage, maxImageBytes } from "../src/lib/media/image";
test("uploads decode and normalize raster images while removing metadata", async () => {
  const original = await sharp({ create: { width: 12, height: 8, channels: 3, background: "red" } }).withMetadata({ orientation: 6 }).jpeg().toBuffer();
  const result = await normalizeImage(original, "image/jpeg");
  const metadata = await sharp(result).metadata();
  assert.equal(metadata.format, "webp");
  assert.equal(metadata.width, 8);
  assert.equal(metadata.height, 12);
  assert.equal(metadata.exif, undefined);
});
test("uploads reject corrupt, oversized and active-content input", async () => {
  for (const [bytes, type] of [[Buffer.from("broken"), "image/jpeg"], [Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>'), "image/png"], [Buffer.alloc(maxImageBytes + 1), "image/png"], [Buffer.alloc(1), "text/html"]] as const) await assert.rejects(normalizeImage(bytes, type));
});
