import { getStaff } from "@/lib/admin/auth";
import { readCompositions } from "@/lib/blocks/store";
import { readImage, validImageId } from "@/lib/media/store";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
  if (!validImageId(id)) return new Response(null, { status: 404, headers });
  try {
    const staff = await getStaff();
    if (!staff) {
      const store = await readCompositions();
      const visible = store.siteSettings?.published.logo === `/api/media/${id}` || Object.values(store.pages).some(page => page.publishedRevision > 0 && page.published.placements.some(placement => placement.enabled && store.blocks[placement.ref]?.publishedRevision > 0 && store.blocks[placement.ref].published.media?.src === `/api/media/${id}`));
      if (!visible) return new Response(null, { status: 404, headers });
    }
    const bytes = await readImage(id);
    return bytes ? new Response(new Uint8Array(bytes), { headers: { ...headers, "Content-Type": "image/webp" } }) : new Response(null, { status: 404, headers });
  } catch { return new Response(null, { status: 503, headers }); }
}
