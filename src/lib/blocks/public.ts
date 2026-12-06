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
import { publicLinks } from "./commands";
import { pageDependencies } from "./commands";
import { signContentStamp } from "@/lib/content-analytics/stamp";
function contentStamp(record: CompositionStore["pages"][string], store: CompositionStore) { return signContentStamp(record.published.path, createHash("sha256").update(`${record.publishedRevision}:${pageDependencies(record.published, store)}`).digest("hex")); }
export function articleCards(store: CompositionStore): ArticleCard[] {
  return Object.values(store.pages).filter(record => record.publishedRevision > 0 && record.published.article).map(({ published: page }) => ({ id: page.id, path: page.path, title: page.title, description: page.description, serviceId: page.serviceId, kind: page.article!.kind, publishedOn: page.article!.publishedOn })).sort((a, b) => b.publishedOn.localeCompare(a.publishedOn));
}
export async function getPublishedArticles() { return articleCards(await publishedStore(process.env.ADMIN_DATA_DIR || "")); }
// Request-local snapshot keeps metadata and body consistent. Publication must be
// visible on the very next request; the local adapter is not a production cache.
const publishedStore = cache(async (dataRoot: string) => {
  await connection();
  return readCompositions(dataRoot);
});
export async function getPublishedPage(id: string) {
  const store = await publishedStore(process.env.ADMIN_DATA_DIR || "");
  if (!Object.hasOwn(store.pages, id)) throw new Error("Unknown composed page.");
  const page = store.pages[id].published;
  return { page, scopeSources: publishedScopeSources(store), locationLabel: await localityLabel(page.localityId), family: store.templates[page.template]?.published.referenceId || page.template, contentStamp: contentStamp(store.pages[id], store), articles: articleCards(store), publicPaths: publicLinks(store, (await getServices()).map(service => `/services/${service.slug}`)), services: await getServices(), blocks: page.placements.filter((p) => p.enabled).map((p) => store.blocks[p.ref].published) };
}
export async function getPublishedPageByPath(publicPath: string) {
  const store = await publishedStore(process.env.ADMIN_DATA_DIR || "");
  const record = Object.values(store.pages).find((record) => record.publishedRevision > 0 && record.published.path === publicPath);
  if (!record) return null;
  const page = record.published;
  return { page, scopeSources: publishedScopeSources(store), locationLabel: await localityLabel(page.localityId), family: store.templates[page.template]?.published.referenceId || page.template, contentStamp: contentStamp(record, store), articles: articleCards(store), publicPaths: publicLinks(store, (await getServices()).map(service => `/services/${service.slug}`)), services: await getServices(), blocks: page.placements.filter((p) => p.enabled).map((p) => store.blocks[p.ref].published) };
}
