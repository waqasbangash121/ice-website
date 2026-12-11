import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { publicServices } from "@/lib/admin/content-store";
import { readCompositions } from "@/lib/blocks/store";
import { canonicalOrigin } from "@/lib/canonical-url";
import { publishedRouteIndex, sitemapEntries } from "@/lib/public-routes";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const [store, services] = await Promise.all([readCompositions(), publicServices()]);
  return sitemapEntries(publishedRouteIndex(store, services)).map(({ path }) => ({ url: canonicalOrigin + path }));
}
