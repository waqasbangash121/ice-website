import "server-only";
import { quoteSourcePaths } from "./schema";
import { readCompositions } from "@/lib/blocks/store";
import { getServices } from "@/lib/content";
export async function publicQuoteSourcePaths() {
  const [store, services] = await Promise.all([readCompositions(), getServices()]);
  return new Set<string>([...quoteSourcePaths, "/guides", "/blog", ...services.map(s => `/services/${s.slug}`), ...Object.values(store.pages).filter(p => p.publishedRevision > 0).map(p => p.published.path)]);
}
