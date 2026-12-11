import type { MetadataRoute } from "next";
// Default for unpublished environments and any host outside the production crawl gate.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
