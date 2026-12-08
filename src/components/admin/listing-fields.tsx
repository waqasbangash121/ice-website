"use client";
import type { BlockContent } from "@/lib/blocks/schema";
import { defaultListing } from "@/lib/blocks/listing";
const labels = { kindLabel: "Article type label", searchLabel: "Search input label", serviceLabel: "Service filter label", allServices: "All-services option", clearLabel: "Clear button text", singular: "Singular result label", plural: "Plural result label", searchPlaceholder: "Search placeholder", emptyText: "No results message" };
export function ListingFields({ block, change }: { block: BlockContent; change: (patch: Partial<BlockContent>) => void }) {
  if (!["B25","B26"].includes(block.type)) return null;
  const copy = block.listing ?? defaultListing(block.id.startsWith("blog-") ? "blog" : "guide");
  return <section className="inspector-controls inspector-group" aria-label="Search and result wording">
    <div className="inspector-group-heading"><div><h3>Search &amp; results</h3><p>Labels visitors see when browsing articles.</p></div></div>
    {(Object.keys(labels) as (keyof typeof labels)[]).map(key => <label className="inspector-field" key={key}>
      <span>{labels[key]}</span>
      {key === "emptyText" ? <textarea rows={3} maxLength={500} value={copy[key]||""} onChange={e => change({ listing: { ...copy, [key]: e.target.value } })}/> : <input maxLength={500} value={copy[key]||""} onChange={e => change({ listing: { ...copy, [key]: e.target.value } })}/>}
    </label>)}
    {(copy.filters||[]).map((filter,i)=><fieldset key={filter.id}><legend>Filter {i+1}</legend><label className="field">Exact filter label<input value={filter.label} onChange={e=>change({listing:{...copy,filters:copy.filters!.map((f,n)=>n===i?{...f,label:e.target.value}:f)}})}/></label><label className="field">Existing service IDs (one per line)<textarea value={filter.serviceIds.join('\n')} onChange={e=>change({listing:{...copy,filters:copy.filters!.map((f,n)=>n===i?{...f,serviceIds:e.target.value.split('\n').filter(Boolean)}:f)}})}/></label><label className="field">Explicit topic terms (one per line)<textarea value={filter.keywords.join('\n')} onChange={e=>change({listing:{...copy,filters:copy.filters!.map((f,n)=>n===i?{...f,keywords:e.target.value.split('\n').filter(Boolean)}:f)}})}/></label><button type="button" onClick={()=>change({listing:{...copy,filters:copy.filters!.filter((_,n)=>n!==i)}})}>Remove filter</button></fieldset>)}
    <button type="button" disabled={(copy.filters?.length||0)>=20} onClick={()=>change({listing:{...copy,filters:[...(copy.filters||[]),{id:'filter-'+crypto.randomUUID().slice(0,8),label:'',serviceIds:[],keywords:[]}]}})}>Add filter group</button>
  </section>;
}
