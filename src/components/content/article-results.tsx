"use client";
import { defaultListing, type ListingContent } from "@/lib/blocks/listing";

import Link from "@/components/ui/public-link";
import { useState } from "react";
export interface ArticleCard { id: string; path: string; title: string; description: string; serviceId: string; kind: "guide" | "blog"; publishedOn: string }
export function ArticleResults({ articles, kind, serviceId = "", copy = defaultListing(kind), serviceNames = {} }: { articles: ArticleCard[]; kind: "guide" | "blog"; serviceId?: string; copy?: ListingContent; serviceNames?: Record<string,string> }) {
  const [query, setQuery] = useState(""); const [service, setService] = useState(serviceId);
  const candidates = articles.filter(a => a.kind === kind && (!serviceId || a.serviceId === serviceId));
  const results = candidates.filter(a => (!service || a.serviceId === service) && `${a.title} ${a.description}`.toLowerCase().includes(query.toLowerCase()));
  return <><form className="editorial-filters" onSubmit={event => event.preventDefault()}><label className="field">{copy.searchLabel}<input type="search" value={query} onChange={e => setQuery(e.target.value)} maxLength={120}/></label>{!serviceId && <label className="field">{copy.serviceLabel}<select value={service} onChange={e => setService(e.target.value)}><option value="">{copy.allServices}</option>{[...new Set(candidates.map(a => a.serviceId))].map(id => <option key={id} value={id}>{serviceNames[id] || id.replaceAll("-", " ")}</option>)}</select></label>}<button type="button" className="button button-secondary" onClick={() => { setQuery(""); setService(serviceId); }}>{copy.clearLabel}</button></form><p role="status">{results.length} {results.length === 1 ? copy.singular : copy.plural}</p><div className="service-grid">{results.map(article => <article className="service-card" key={article.id}><p className="eyebrow">{copy.kindLabel} · {serviceNames[article.serviceId] || article.serviceId.replaceAll("-", " ")}</p><h3><Link href={article.path}>{article.title}</Link></h3><p>{article.description}</p><time dateTime={article.publishedOn}>{article.publishedOn}</time></article>)}</div>{!results.length && <p>{copy.emptyText}</p>}</>;
}
