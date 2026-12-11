import { publishedScopeSources } from "./scope";
import { localityLabel } from "@/lib/geography/repository";
import { getServices } from "@/lib/content";
import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { readCompositions } from "./store";
import type { CompositionStore } from "./schema";
import type { ArticleCard } from "@/components/content/article-results";
import { createHash } from "node:crypto";
import { pageDependencies } from "./commands";
import { signContentStamp } from "@/lib/content-analytics/stamp";
import { canonicalPath } from "@/lib/canonical-url";
import { isPublishedComposition, publishedRouteIndex, sitemapEntries } from "@/lib/public-routes";
function contentStamp(record: CompositionStore["pages"][string], store: CompositionStore) { return signContentStamp(record.published.path, createHash("sha256").update(`${record.publishedRevision}:${pageDependencies(record.published, store)}`).digest("hex")); }
export function articleCards(store: CompositionStore, includeHandoffDrafts = false): ArticleCard[] {
  return Object.values(store.pages).flatMap(record => {
    const page = includeHandoffDrafts && record.draft.article?.handoff ? record.draft : record.publishedRevision > 0 ? record.published : null;
    const article = page?.article;
    return page && article ? [{ id: page.id, path: page.path, title: article.handoff?.title || page.title,
      description: page.description, serviceId: page.serviceId, kind: article.kind, publishedOn: article.publishedOn, handoff: !!article.handoff }] : [];
  }).sort((a, b) => b.publishedOn.localeCompare(a.publishedOn) || a.path.localeCompare(b.path));
}
export async function getPublishedArticles() { return articleCards(await publishedStore(process.env.ADMIN_DATA_DIR || "")); }
// Request-local snapshot keeps metadata and body consistent. Publication must be
// visible on the very next request; the local adapter is not a production cache.
const publishedStore = cache(async (dataRoot: string) => {
  await connection();
  return readCompositions(dataRoot);
});
async function publicComposition(store: CompositionStore, record: CompositionStore["pages"][string]) {
  const page = record.published;
  const services = await getServices();
  const routes = publishedRouteIndex(store, services);
  const sitemap = canonicalPath(page.path) === "/sitemap/" ? sitemapEntries(routes) : undefined;
  return {
    page, services, sitemap, publicSeo: true as const, scopeSources: publishedScopeSources(store),
    locationLabel: await localityLabel(page.localityId), family: store.templates[page.template]?.published.referenceId || page.template,
    contentStamp: contentStamp(record, store), articles: articleCards(store),
    publicPaths: [...routes.values()].flatMap(route => route ? [route.path] : []),
    blocks: page.placements.filter((placement) => placement.enabled).map((placement) => store.blocks[placement.ref].published),
  };
}
export async function getPublishedPage(id: string) {
  const store = await publishedStore(process.env.ADMIN_DATA_DIR || "");
  if (!Object.hasOwn(store.pages, id) || !isPublishedComposition(store.pages[id])) throw new Error("Unknown composed page.");
  return publicComposition(store, store.pages[id]);
}
export async function getPublishedPageByPath(publicPath: string) {
  const path = canonicalPath(publicPath);
  if (!path) return null;
  const store = await publishedStore(process.env.ADMIN_DATA_DIR || "");
  const records = Object.values(store.pages).filter(record => isPublishedComposition(record) && canonicalPath(record.published.path) === path);
  return records.length === 1 ? publicComposition(store, records[0]) : null;
}
