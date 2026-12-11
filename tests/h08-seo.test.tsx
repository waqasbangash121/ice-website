import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticleData, FaqData, OrganizationData } from "../src/components/content/structured-data";
import { ServiceCatalogue } from "../src/components/content/service-catalogue";
import { SitemapLinks } from "../src/components/content/sitemap-links";
import { Breadcrumbs } from "../src/components/layout/breadcrumbs";
import { services } from "../src/data/services";
import { seedCompositions } from "../src/lib/blocks/seeds";
import type { BlockContent } from "../src/lib/blocks/schema";
import { canonicalOrigin } from "../src/lib/canonical-url";
import { historicalRedirect, legacyRequestUrl } from "../src/lib/historical-redirects";
import { productionIndexingEnabled, publishedRouteIndex, requestCanBeIndexed, sitemapEntries } from "../src/lib/public-routes";
import { defaultSiteSettings } from "../src/lib/site-settings/schema";

test("legacy redirects are host scoped, retain campaigns, and preserve an existing owner", () => {
  const existing = new Map<string, unknown>();
  const query = "?utm_source=a&utm_source=b&campaign=H%2008";
  const internal = "http://localhost:3020/general-cleaning/" + query;
  const request = legacyRequestUrl(internal, "instantcleaningexperts.com.au");
  assert.equal(historicalRedirect(request, existing)?.href, canonicalOrigin + "/services/house-cleaning/" + query);
  for (const host of ["localhost:3020", "evil.example", "instantcleaningexperts.com.au.evil.example"]) {
    assert.equal(historicalRedirect(legacyRequestUrl(internal, host), existing), undefined);
  }
  const sydney = "https://sydney.instantcleaningexperts.com.au";
  assert.equal(historicalRedirect(new URL(sydney + "/privacy-policy.html" + query), existing)?.href, canonicalOrigin + "/privacy-policy/" + query);
  assert.equal(historicalRedirect(new URL(canonicalOrigin + "/privacy-policy.html"), existing), undefined);
  assert.equal(historicalRedirect(new URL(canonicalOrigin + "/"), existing), undefined);
  existing.set("/general-cleaning/", true);
  assert.equal(historicalRedirect(request, existing), undefined);
});

test("XML and HTML sitemap share published canonical routes and fail closed on ambiguous owners", () => {
  const store = seedCompositions();
  const home = store.pages.homepage;
  function add(id: string, path: string, publishedRevision: number) {
    const page = { ...home.published, id, path, title: id };
    store.pages[id] = { ...home, publishedRevision, draft: page, published: page };
  }
  add("Approved guide", "/guides/example", 1);
  add("Private guide", "/guides/unapproved", 0);
  add("First conflicting service", "/services/tile-grout-cleaning", 1);
  add("Second conflicting service", "/services/tile-and-grout-cleaning/", 1);
  add("First historical path owner", "/general-cleaning", 1);
  add("Second historical path owner", "/general-cleaning/", 1);
  add("Paid ad", "/end-of-lease-cleaning-comparison", 1);
  add("Quote recovery", "/get-a-free-quote/recover", 1);
  add("Search", "/search", 1);
  add("Not found", "/404", 1);
  const routes = publishedRouteIndex(store, services);
  assert.equal(routes.get("/general-cleaning/"), null);
  assert.equal(historicalRedirect(new URL(canonicalOrigin + "/general-cleaning/"), routes), undefined);
  const entries = sitemapEntries(routes);
  const paths = entries.map(entry => entry.path);
  for (const path of ["/", "/get-a-free-quote/", "/guides/example/", "/services/house-cleaning/", "/locations/nsw/regions/sydney/end-of-lease-cleaning/"]) assert.ok(paths.includes(path), path);
  for (const path of ["/guides/unapproved/", "/services/tile-and-grout-cleaning/", "/end-of-lease-cleaning-comparison/", "/get-a-free-quote/recover/", "/search/", "/404/"]) assert.ok(!paths.includes(path), path);
  assert.ok(routes.has("/end-of-lease-cleaning-comparison/"), "paid ad may be public but stays outside sitemap");
  const block: BlockContent = { ...store.blocks[home.published.placements[0].ref].published, type: "B38", title: "Website sitemap" };
  const html = renderToStaticMarkup(<SitemapLinks block={block} entries={entries}/>);
  assert.match(html, /"@type":"WebPage"/);
  assert.match(html, /href="\/guides\/example\/">Approved guide/);
  assert.match(html, /href="\/services\/house-cleaning\/"/);
  assert.doesNotMatch(html, /unapproved|Paid ad|Quote recovery/);
});

test("production crawling requires the exact HTTPS origin and explicit gate", () => {
  const path = "/get-a-free-quote/";
  assert.equal(productionIndexingEnabled(canonicalOrigin, "0"), false);
  assert.equal(productionIndexingEnabled("https://ice-staging.example", "1"), false);
  assert.equal(productionIndexingEnabled("http://www.instantcleaningexperts.com.au", "1"), false);
  assert.equal(requestCanBeIndexed(new URL(canonicalOrigin + path), path, "1"), true);
  for (const excluded of ["/search/", "/404/", "/get-a-free-quote/review/", "/end-of-lease-cleaning-comparison/", "/property-handover-cleaning/", "/urgent-availability-for-end-of-lease-cleaning-in-sydney/", "/end-of-lease-cleaning-polished/"]) {
    assert.equal(requestCanBeIndexed(new URL(canonicalOrigin + excluded), excluded, "1"), false);
  }
  assert.equal(requestCanBeIndexed(new URL(canonicalOrigin + path + "?selection=private"), path, "1"), false);
  assert.equal(requestCanBeIndexed(new URL(canonicalOrigin + "/checklist/?print=1"), "/checklist/", "1"), false);
});

test("structured data reflects visible breadcrumbs, published facts and eligible FAQs", () => {
  const store = seedCompositions();
  const intro = store.blocks[store.pages.homepage.published.placements[0].ref].published;
  const block: BlockContent = { ...intro, type: "B15", authored: { schema: 1, groups: [
    { id: "questions", title: "", introduction: "", items: [
      { id: "shown", title: "Visible question?", text: "Show the exact answer </script>.", serviceId: "", links: [] },
      { id: "omitted", title: "Hidden question?", text: "Hidden answer.", serviceId: "missing-service", links: [] },
    ] },
  ] } };
  const trail = renderToStaticMarkup(<Breadcrumbs seoPath="/services/house-cleaning" items={[
    { label: "Services", href: "/services" }, { label: "House Cleaning" },
  ]}/>);
  assert.match(trail, /aria-current="page">House Cleaning/);
  assert.match(trail, /"position":3,"name":"House Cleaning","item":"https:\/\/www\.instantcleaningexperts\.com\.au\/services\/house-cleaning\/"/);
  const org = renderToStaticMarkup(<OrganizationData settings={defaultSiteSettings}/>);
  assert.match(org, /"@type":"Organization"/);
  assert.ok(org.includes(defaultSiteSettings.phone));
  assert.doesNotMatch(org, /"address"|"aggregateRating"|"offer"/i);
  const faq = renderToStaticMarkup(<FaqData blocks={[block]} services={services}/>);
  assert.match(faq, /Visible question\?/);
  assert.match(faq, /\\u003c\/script>/);
  assert.doesNotMatch(faq, /Hidden question|Hidden answer/);
  const page = { ...store.pages.homepage.published, path: "/blog/example/", article: { kind: "blog" as const, publishedOn: "", updatedOn: "", focusKeyword: "" } };
  const author = { author: "Named author", authorRole: "Editor", reviewer: "", reviewerRole: "", reviewedOn: "" };
  assert.equal(renderToStaticMarkup(<ArticleData page={page} intro={intro} author={author}/>), "");
  page.article.publishedOn = "2026-11-12";
  const article = renderToStaticMarkup(<ArticleData page={page} intro={intro} author={author}/>);
  assert.match(article, /"datePublished":"2026-11-12"/);
  assert.match(article, /"publisher":\{"@id":"https:\/\/www\.instantcleaningexperts\.com\.au\/#organization"\}/);
  assert.doesNotMatch(article, /"dateModified"/);
});

test("location cards keep an eligible source link and fall back to the quote while the route is private", () => {
  const service = services.find(entry => entry.id === "end-of-lease-cleaning")!;
  const destination = "/locations/nsw/regions/sydney/end-of-lease-cleaning/";
  const settings = { limit: 0, actionLabel: "Discuss This Service", emptyText: "", actionHref: "/get-a-free-quote", appendServiceName: false,
    actionOverrides: [{ serviceId: service.id, label: "Explore End-of-Lease Cleaning in Sydney", href: "/locations/nsw/suburbs/sydney/end-of-lease-cleaning" }] };
  const render = (publicPaths?: string[]) => renderToStaticMarkup(<ServiceCatalogue services={[service]} settings={settings} publicPaths={publicPaths} />);
  assert.match(render(["/get-a-free-quote/"]), /get-a-free-quote/);
  assert.doesNotMatch(render(["/get-a-free-quote/"]), /Explore End-of-Lease Cleaning in Sydney/);
  for (const value of [undefined, [destination]]) {
    const html = render(value);
    assert.match(html, /href="\/locations\/nsw\/regions\/sydney\/end-of-lease-cleaning\/?"/);
    assert.match(html, /Explore End-of-Lease Cleaning in Sydney/);
  }
});
