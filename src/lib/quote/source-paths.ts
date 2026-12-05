import "server-only";
import { canonicalPath } from "@/lib/canonical-url";
import { quoteSourcePaths } from "./schema";
import { readCompositions } from "@/lib/blocks/store";
import { getServices } from "@/lib/content";
export async function publicQuoteSourcePaths() {
  const [store, services] = await Promise.all([readCompositions(), getServices()]);
  const paths = new Set<string>([...quoteSourcePaths, "/guides", "/blog", ...services.map(s => `/services/${s.slug}`), ...Object.values(store.pages).filter(p => p.publishedRevision > 0).map(p => p.published.path)]);
  for (const path of [...paths]) { const canonical = canonicalPath(path); if (canonical) paths.add(canonical); }
  return paths;
}
