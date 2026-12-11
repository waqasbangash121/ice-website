import type { CompositionStore, PageComposition, Revision } from "./blocks/schema";
import type { Service } from "@/types/content";
import { canonicalOrigin, canonicalPath } from "./canonical-url";

type PublicRoute = { path: string; title: string };
const quotePath = "/get-a-free-quote/";
const baselinePilots = {
  "lease-national": { path: "/services/end-of-lease-cleaning/", template: "A03" },
  "lease-sydney": { path: "/locations/nsw/regions/sydney/end-of-lease-cleaning/", template: "A06" },
} as const;

/** The two original pilots are served from their saved revision-zero public baselines. */
export function isPublishedComposition(record: Revision<PageComposition>) {
  if (record.publishedRevision > 0) return true;
  const page = record.published;
  const baseline = Object.hasOwn(baselinePilots, page.id) ? baselinePilots[page.id as keyof typeof baselinePilots] : undefined;
  return record.publishedRevision === 0 && baseline?.path === canonicalPath(page.path) &&
    baseline.template === page.template && page.serviceId === "end-of-lease-cleaning";
}

/** The active public pages take precedence over catalogue fallbacks. */
export function publishedRouteIndex(store: CompositionStore, services: readonly Service[]) {
  // A null entry reserves a conflicting path without serving or redirecting to it.
  const routes = new Map<string, PublicRoute | null>();
  for (const record of Object.values(store.pages)) {
    if (!isPublishedComposition(record)) continue;
    const { title } = record.published;
    const path = canonicalPath(record.published.path);
    if (!path || path === "/404/" || path === "/search/") continue;
    routes.set(path, routes.has(path) ? null : { path, title });
  }
  for (const service of services) {
    const path = canonicalPath("/services/" + service.slug);
    if (path && !routes.has(path)) routes.set(path, { path, title: service.name });
  }
  // The quote entry has a public fallback without a CMS composition.
  if (!routes.has(quotePath)) routes.set(quotePath, { path: quotePath, title: "Get a Free Quote" });
  return routes;
}

const noindexRoots = [
  "/search/", "/404/", "/end-of-lease-cleaning-comparison/", "/property-handover-cleaning/",
  "/urgent-availability-for-end-of-lease-cleaning-in-sydney/", "/end-of-lease-cleaning-polished/",
];
export function sitemapEligible(path: string) {
  return !noindexRoots.some(root => path.startsWith(root)) && !(path.startsWith(quotePath) && path !== quotePath);
}

export function sitemapEntries(routes: ReadonlyMap<string, PublicRoute | null>) {
  return [...routes.values()].filter((route): route is PublicRoute => route !== null && sitemapEligible(route.path)).sort((left, right) => left.path.localeCompare(right.path));
}

/** A later release can open crawling only on the canonical HTTPS production origin. */
export function productionIndexingEnabled(origin: string, setting = process.env.ICE_PRODUCTION_INDEXING) {
  return setting === "1" && origin === canonicalOrigin;
}

export function requestCanBeIndexed(url: URL, canonical: string, setting?: string) {
  return productionIndexingEnabled(url.origin, setting) && sitemapEligible(canonical) && url.search === "";
}
