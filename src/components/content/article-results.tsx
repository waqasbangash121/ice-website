"use client";
import Link from "next/link";
import { useState } from "react";
export interface ArticleCard { id: string; path: string; title: string; description: string; serviceId: string; kind: "guide" | "blog"; publishedOn: string }
export function ArticleResults({ articles, kind, serviceId = "" }: { articles: ArticleCard[]; kind: "guide" | "blog"; serviceId?: string }) {
  const [query, setQuery] = useState(""); const [service, setService] = useState(serviceId);
  const candidates = articles.filter(a => a.kind === kind && (!serviceId || a.serviceId === serviceId));
  const results = candidates.filter(a => (!service || a.serviceId === service) && `${a.title} ${a.description}`.toLowerCase().includes(query.toLowerCase()));
  return <><form className="editorial-filters" onSubmit={event => event.preventDefault()}><label className="field">Search {kind === "guide" ? "guides" : "articles"}<input type="search" value={query} onChange={e => setQuery(e.target.value)} maxLength={120}/></label>{!serviceId && <label className="field">Service<select value={service} onChange={e => setService(e.target.value)}><option value="">All services</option>{[...new Set(candidates.map(a => a.serviceId))].map(id => <option key={id} value={id}>{id.replaceAll("-", " ")}</option>)}</select></label>}<button type="button" className="button button-secondary" onClick={() => { setQuery(""); setService(serviceId); }}>Clear filters</button></form><p role="status">{results.length} result{results.length === 1 ? "" : "s"}</p><div className="service-grid">{results.map(article => <article className="service-card" key={article.id}><p className="eyebrow">{article.kind} · {article.serviceId.replaceAll("-", " ")}</p><h3><Link href={article.path}>{article.title}</Link></h3><p>{article.description}</p><time dateTime={article.publishedOn}>{article.publishedOn}</time></article>)}</div>{!results.length && <p>There are no published {kind === "guide" ? "guides" : "articles"} matching these filters.</p>}</>;
}
