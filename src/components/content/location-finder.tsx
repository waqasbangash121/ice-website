"use client";
import {CoverageFinder} from "./coverage-finder";
import type {CoverageCopy} from "@/lib/geography/coverage-model";
import { useId, useState, useRef } from "react";
import Link from "@/components/ui/public-link";
import { QuoteLink } from "@/components/quote/quote-link";
import { defaultFinder, type FinderContent, type FinderLocality } from "@/lib/geography/model";
function PublishedLocalityFinder({ content = defaultFinder, sourcePath = "/locations" }: { content?: FinderContent; sourcePath?: string }) {
  const inputId = useId(); const requestId = useRef(0);
  const [query,setQuery] = useState(""); const [matches,setMatches] = useState<FinderLocality[] | null>(null);
  const [busy,setBusy] = useState(false); const [error,setError] = useState(false);
  async function search() {
    const id = ++requestId.current; setBusy(true); setError(false); setMatches(null);
    try { const response = await fetch(`/api/locations/search?q=${encodeURIComponent(query.trim())}`); if (!response.ok) throw new Error(); const result = await response.json(); if (id === requestId.current) setMatches(result.matches); }
    catch { if (id === requestId.current) setError(true); }
    finally { if (id === requestId.current) setBusy(false); }
  }
  return <form className="location-finder" onSubmit={event => {event.preventDefault();void search();}}>
    <label className="field" htmlFor={inputId}>{content.label}<input id={inputId} required maxLength={120} value={query} onChange={event => {requestId.current++;setQuery(event.target.value);setMatches(null);setError(false);setBusy(false);}} placeholder={content.placeholder}/></label>
    <button className="button button-primary" type="submit" disabled={busy} aria-busy={busy}>{content.button}</button>
    {error && <div className="finder-result" role="alert"><p>{content.errorText}</p><QuoteLink sourcePath={sourcePath}>{content.emptyAction}</QuoteLink></div>}
    {matches && <div className="finder-result" role="status">{matches.length ? matches.map(entry => <div key={entry.id}><h3>{entry.label}</h3><p>{content.resultText}</p><Link href={entry.path}>{content.resultAction.replaceAll("{name}",entry.name)}</Link></div>) : <><h3>{content.emptyTitle}</h3><p>{content.emptyText}</p><QuoteLink sourcePath={sourcePath}>{content.emptyAction}</QuoteLink></>}</div>}
  </form>;
}

export function LocationFinder(props:{content?:FinderContent;checker?:CoverageCopy;sourcePath?:string;serviceId?:string;publicPaths?:string[]}){return props.checker?<CoverageFinder content={props.checker} sourcePath={props.sourcePath||"/locations"} serviceId={props.serviceId} publicPaths={props.publicPaths}/>:<PublishedLocalityFinder content={props.content} sourcePath={props.sourcePath}/>;}
