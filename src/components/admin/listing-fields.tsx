"use client";
import type { BlockContent } from "@/lib/blocks/schema";
import { defaultListing } from "@/lib/blocks/listing";
const labels = { kindLabel: "Article type label", searchLabel: "Search input label", serviceLabel: "Service filter label", allServices: "All-services option", clearLabel: "Clear button text", singular: "Singular result label", plural: "Plural result label", emptyText: "No results message" };
export function ListingFields({ block, change }: { block: BlockContent; change: (patch: Partial<BlockContent>) => void }) {
  if (block.type !== "B26") return null;
  const copy = block.listing ?? defaultListing(block.id.startsWith("blog-") ? "blog" : "guide");
  return <section className="inspector-controls inspector-group" aria-label="Search and result wording">
    <div className="inspector-group-heading"><div><h3>Search &amp; results</h3><p>Labels visitors see when browsing articles.</p></div></div>
    {(Object.keys(labels) as (keyof typeof labels)[]).map(key => <label className="inspector-field" key={key}>
      <span>{labels[key]}</span>
      {key === "emptyText" ? <textarea rows={3} maxLength={500} value={copy[key]} onChange={e => change({ listing: { ...copy, [key]: e.target.value } })}/> : <input maxLength={500} value={copy[key]} onChange={e => change({ listing: { ...copy, [key]: e.target.value } })}/>}
    </label>)}
  </section>;
}
