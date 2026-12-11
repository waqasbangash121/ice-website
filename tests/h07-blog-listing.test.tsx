import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticleResults, articleResultPage, type ArticleCard } from "../src/components/content/article-results";

function blogCards(count: number): ArticleCard[] {
  return Array.from({ length: count }, (_, index) => {
    const number = String(index + 1).padStart(3, "0");
    return {
      id: `blog-${number}`, path: `/blog/fixture-${number}/`, title: `Fixture article ${number}`,
      description: index % 2 ? "Carpet care" : "Window care",
      serviceId: index % 2 ? "carpet-cleaning" : "window-cleaning",
      kind: "blog", publishedOn: "2026-12-05",
    };
  });
}

const all = { group: "", service: "", query: "", page: 1 };

test("the 200-blog listing paginates 25 stable results at a time and filters before paging", () => {
  const articles = blogCards(200).reverse();
  const page = (page: number) => articleResultPage(articles, "blog", [], { ...all, page });
  const expected = blogCards(200).map(article => article.id);
  assert.deepEqual(Array.from({ length: 8 }, (_, index) => page(index + 1).cards.map(article => article.id)).flat(), expected);
  assert.equal(page(1).total, 200);
  assert.equal(page(1).pages, 8);
  assert.equal(page(9).page, 8);
  assert.equal(new Set(articles.map(article => article.id)).size, 200);
  assert.equal(articles[0].id, "blog-200", "sorting is non-mutating");

  const filtered = articleResultPage(articles, "blog", [
    { id: "windows", label: "Windows", serviceIds: ["window-cleaning"], keywords: [] },
  ], { ...all, group: "windows", query: "199", page: 8 });
  assert.equal(filtered.total, 1);
  assert.equal(filtered.page, 1);
  assert.equal(filtered.cards[0].id, "blog-199");
  const noMatch = articleResultPage(articles, "blog", [], { ...all, query: "unmapped article" });
  assert.equal(noMatch.total, 0);
  assert.equal(noMatch.pages, 1);
  assert.deepEqual(noMatch.cards, []);
});

test("public blog listing retains curated overrides and adds the supplied handoff articles", () => {
  const articles = blogCards(26).map(article => ({ ...article, handoff: true }));
  articles[1] = { ...articles[1], serviceId: "" };
  const unrelated = { ...articles[0], id: "outside-the-handoff", path: "/blog/outside-the-handoff/", title: "Outside the handoff", handoff: false };
  const html = renderToStaticMarkup(<ArticleResults kind="blog" articles={[...articles, unrelated]} authoredCards={[
    { title: "Authored feature", text: "Source-written description", href: articles[0].path, links: [] },
    { title: "Unpublished feature", text: "Private curated copy", href: "/blog/pending-only/", links: [] },
  ]}/>);
  assert.match(html, /26 results · Page 1 of 2/);
  assert.match(html, /Authored feature/);
  assert.match(html, /Source-written description/);
  assert.match(html, /Fixture article 025/);
  assert.doesNotMatch(html, /Fixture article 026|Private curated copy|Unpublished feature|Outside the handoff/);
  assert.match(html, /aria-label="Blog pagination"/);
  assert.match(html, /<button[^>]*disabled=""[^>]*>Previous page<\/button>/);
  assert.match(html, /<button[^>]*>Next page<\/button>/);
  assert.equal(html.match(/<option value=""/g)?.length, 1, "uncategorized articles do not create an empty second service filter");
});

test("authored guide listings keep their existing whitelist and have no blog paging", () => {
  const articles = blogCards(30).map(article => ({ ...article, kind: "guide" as const }));
  const standard = renderToStaticMarkup(<ArticleResults kind="guide" articles={articles}/>);
  assert.match(standard, /30 results/);
  assert.match(standard, /Fixture article 030/);
  assert.doesNotMatch(standard, /Blog pagination/);
  const curated = renderToStaticMarkup(<ArticleResults kind="guide" articles={articles} authoredCards={[
    { title: "Authored guide", text: "Source-written guide", href: articles[0].path, links: [] },
  ]}/>);
  assert.match(curated, /1 result/);
  assert.match(curated, /Authored guide/);
  assert.doesNotMatch(curated, /Fixture article 002|Blog pagination/);
});
