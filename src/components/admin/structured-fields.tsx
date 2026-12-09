"use client";
import {AuthoredFieldsEditor} from "./authored-fields";
import {MediaSlotFieldsEditor} from "./media-slot-fields";
import { RecoveryFieldsEditor } from "./recovery-fields";
import { ScopeFieldsEditor } from "./scope-fields";
import type { ScopeSources } from "@/lib/blocks/scope";
import { ListingFields } from "./listing-fields";
import {EstimatorFields} from "./estimator-fields";
import { FinderFields } from "./finder-fields";
import { PresentationFieldsEditor } from "./presentation-fields";
import type { BlockContent } from "@/lib/blocks/schema";
export function StructuredFieldsEditor({ block, change, scopeSources = {} }: { scopeSources?: ScopeSources; block: BlockContent; change: (patch: Partial<BlockContent>) => void }) {
  const table = block.comparison || { columns: ["Option A", "Option B"], rows: [] };
  return <><AuthoredFieldsEditor block={block} change={change}/><MediaSlotFieldsEditor block={block} change={change}/><RecoveryFieldsEditor block={block} change={change}/><ScopeFieldsEditor block={block} change={change} sources={scopeSources}/><PresentationFieldsEditor block={block} change={change}/><FinderFields block={block} change={change}/><EstimatorFields block={block} change={change}/><ListingFields block={block} change={change}/>
    {block.type === "B27" && <p>Add the published pages of this sequence in reading order, including this page once published. This creates crawlable page links and previous/next navigation; it does not split a collection automatically.</p>}
    {block.type === "B20" && <p>Contents links are generated from the enabled sections on this page. Repeated sections receive distinct anchors.</p>}
    {block.type === "B05" && <p>Select existing location pages. Keep the published hierarchy and locality identity; this directory does not establish appointment availability.</p>}
    {block.type === "B36" && <p>Add separate pathways for a new quote, an existing enquiry and a service concern. Link only to published destinations; do not enter customer details.</p>}
    {block.type === "B38" && <p>Choose canonical published destinations. Links are grouped by their route hierarchy; private and unpublished pages cannot be selected.</p>}
    {block.type === "B22" && <><h3>Comparison criteria</h3><p>Compare scope or methods using the same criteria. Include suitability and limitations in the cells.</p>{table.columns.map((column, i) => <label className="field" key={i}>Column {i + 1}<input maxLength={120} value={column} onChange={e => change({ comparison: { ...table, columns: table.columns.map((v, n) => n === i ? e.target.value : v) } })}/></label>)}<button type="button" disabled={table.columns.length >= 5} onClick={() => change({ comparison: { columns: [...table.columns, ""], rows: table.rows.map(row => ({ ...row, cells: [...row.cells, ""] })) } })}>Add column</button><button type="button" disabled={table.columns.length <= 2} onClick={() => change({ comparison: { columns: table.columns.slice(0, -1), rows: table.rows.map(row => ({ ...row, cells: row.cells.slice(0, -1) })) } })}>Remove last column</button>{table.rows.map((row, i) => <fieldset key={i}><legend>Criterion {i + 1}</legend><label className="field">Criterion<input maxLength={150} value={row.label} onChange={e => change({ comparison: { ...table, rows: table.rows.map((r, n) => n === i ? { ...r, label: e.target.value } : r) } })}/></label>{row.cells.map((cell, j) => <label className="field" key={j}>{table.columns[j] || `Column ${j + 1}`}<textarea maxLength={1000} value={cell} onChange={e => change({ comparison: { ...table, rows: table.rows.map((r, n) => n === i ? { ...r, cells: r.cells.map((c, k) => k === j ? e.target.value : c) } : r) } })}/></label>)}<button type="button" onClick={() => change({ comparison: { ...table, rows: table.rows.filter((_, n) => n !== i) } })}>Remove criterion</button></fieldset>)}<button type="button" disabled={table.rows.length >= 30} onClick={() => change({ comparison: { ...table, rows: [...table.rows, { label: "", cells: table.columns.map(() => "") }] } })}>Add criterion</button></>}
  </>;
}
