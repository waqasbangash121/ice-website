"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import type { BlockContent } from "@/lib/blocks/schema";
export function ImageUpload({ media, change, saveLabel = "Save the block to keep this selection." }: { saveLabel?: string; media: BlockContent["media"]; change: (media: NonNullable<BlockContent["media"]>, metadata?:{width:number;height:number;sourceName:string;sourceSha256:string}) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  async function upload(file?: File) {
    if (!file || busy) return;
    setError("");
    if (file.size > 4 * 1024 * 1024) { setError("Choose an image smaller than 4 MB."); return; }
    setBusy(true);
    try {
      const response = await fetch("/api/admin/media", { method: "POST", headers: { "content-type": file.type }, body: file });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed.");
      change({ src: result.src, alt: media?.alt || "", caption: media?.caption || "", description: media?.description || "" }, {width:result.width||0,height:result.height||0,sourceName:file.name,sourceSha256:result.sourceSha256||""});
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Upload failed. Try again."); }
    finally { setBusy(false); if (input.current) input.current.value = ""; }
  }
  return <div className="inspector-upload">
    {media && <Image src={media.src} alt={media.alt || "Selected image preview"} width={280} height={160} unoptimized className="inspector-upload-preview"/>}
    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden aria-label="Choose image to upload" disabled={busy} onChange={event => void upload(event.target.files?.[0])}/>
    <button className="inspector-add" type="button" disabled={busy} onClick={() => input.current?.click()}>{busy ? "Uploading…" : media ? "Upload replacement" : "Upload image"}</button>
    <p className="inspector-hint" role="status">{busy ? "Processing your image…" : `JPEG, PNG, WebP or AVIF · up to 4 MB. ${saveLabel}`}</p>
    {error && <p className="inspector-upload-error" role="alert">{error}</p>}
  </div>;
}
