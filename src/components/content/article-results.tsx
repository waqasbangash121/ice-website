"use client";

import { useRef, useState, type ReactNode } from "react";
import { defaultListing, matchesListingFilter, type ListingContent } from "@/lib/blocks/listing";
import Link from "@/components/ui/public-link";

export interface ArticleCard { id: string; path: string; title: string; description: string; serviceId: string; kind: "guide" | "blog"; publishedOn: string; handoff?: boolean }

type AuthoredCard = {
  title: string;
  text: string;
  href: string;
  links: { href: string; label: string; summary: string }[];
  media?: ReactNode;
};

type Selection = { query: string; group: string; service: string; page: number };
const emptySelection: Selection = { query: "", group: "", service: "", page: 1 };
const blogPageSize = 25;
const pathKey = (path: string) => path.replace(/\/$/, "");

export function articleResultPage<Card extends ArticleCard>(articles: readonly Card[], kind: ArticleCard["kind"],
  filters: ListingContent["filters"], selection: Selection) {
  const filter = filters?.find(item => item.id === selection.group);
  const query = selection.query.toLowerCase();
  const results = articles.filter(article => (!selection.service || article.serviceId === selection.service) &&
    (!selection.group || (filter && matchesListingFilter(article, filter))) &&
    `${article.title} ${article.description}`.toLowerCase().includes(query));

  if (kind === "guide") return { cards: results, total: results.length, page: 1, pages: 1 };
  results.sort((a, b) => b.publishedOn.localeCompare(a.publishedOn) ||
    (a.publishedOn ? a.path.localeCompare(b.path) : 0));
  const pages = Math.max(1, Math.ceil(results.length / blogPageSize));
  const page = Math.max(1, Math.min(selection.page, pages));
  const start = (page - 1) * blogPageSize;
  return { cards: results.slice(start, start + blogPageSize), total: results.length, page, pages };
}

export function ArticleResults({ articles, kind, serviceId = "", copy = defaultListing(kind), serviceNames = {}, authoredCards = [] }: {
  articles: ArticleCard[];
  kind: ArticleCard["kind"];
  serviceId?: string;
  copy?: ListingContent;
  authoredCards?: AuthoredCard[];
  serviceNames?: Record<string, string>;
}) {
  const [selection, setSelection] = useState(emptySelection);
  const status = useRef<HTMLParagraphElement>(null);
  const candidates = articles.filter(article => article.kind === kind && (!serviceId || article.serviceId === serviceId));
  const displayed = candidates.flatMap(article => {
    const card = authoredCards.find(authored => pathKey(authored.href) === pathKey(article.path));
    if (card) return [{ ...article, title: card.title, description: card.text, authoredLinks: card.links, media: card.media }];
    if (authoredCards.length && !(kind === "blog" && article.handoff)) return [];
    return [{ ...article, authoredLinks: [], media: undefined }];
  });
  const { cards, total, page, pages } = articleResultPage(displayed, kind, copy.filters,
    { ...selection, service: serviceId || selection.service });

  function updateFilters(change: Partial<Omit<Selection, "page">>) {
    setSelection(previous => ({ ...previous, ...change, page: 1 }));
  }

  function changePage(next: number) {
    setSelection(previous => ({ ...previous, page: next }));
    status.current?.focus();
  }

  return <>
    <form className="editorial-filters" onSubmit={event => event.preventDefault()}>
      <label className="field">{copy.searchLabel}<input type="search" placeholder={copy.searchPlaceholder} value={selection.query} onChange={event => updateFilters({ query: event.target.value })} maxLength={120}/></label>
      {copy.filters?.length ? <label className="field">{copy.serviceLabel}<select value={selection.group} onChange={event => updateFilters({ group: event.target.value })}>
        <option value="">{copy.allServices}</option>
        {copy.filters.map(filter => <option key={filter.id} value={filter.id}>{filter.label}</option>)}
      </select></label> : !serviceId && <label className="field">{copy.serviceLabel}<select value={selection.service} onChange={event => updateFilters({ service: event.target.value })}>
        <option value="">{copy.allServices}</option>
        {[...new Set(displayed.map(article => article.serviceId).filter(Boolean))].map(id => <option key={id} value={id}>{serviceNames[id] || id.replaceAll("-", " ")}</option>)}
      </select></label>}
      <button type="button" className="button button-secondary" onClick={() => setSelection(emptySelection)}>{copy.clearLabel}</button>
    </form>
    <p ref={status} tabIndex={-1} role="status">{total} {total === 1 ? copy.singular : copy.plural}{pages > 1 && ` · Page ${page} of ${pages}`}</p>
    <div className="service-grid">{cards.map(article => <article className="service-card" key={article.id}>
      {article.media}
      <p className="eyebrow">{copy.kindLabel}{article.serviceId && ` · ${serviceNames[article.serviceId] || article.serviceId.replaceAll("-", " ")}`}</p>
      <h3><Link href={article.path}>{article.title}</Link></h3>
      <p className="block-copy">{article.description}</p>
      {article.authoredLinks.map((link, i) => <div key={i}><Link href={link.href}>{link.label}</Link>{link.summary && <p className="block-copy">{link.summary}</p>}</div>)}
      {article.publishedOn && <time dateTime={article.publishedOn}>{article.publishedOn}</time>}
    </article>)}</div>
    {!total && <p>{copy.emptyText}</p>}
    {pages > 1 && <nav className="actions" aria-label="Blog pagination">
      <button type="button" className="button button-secondary" disabled={page === 1} onClick={() => changePage(page - 1)}>Previous page</button>
      <button type="button" className="button button-secondary" disabled={page === pages} onClick={() => changePage(page + 1)}>Next page</button>
    </nav>}
  </>;
}
