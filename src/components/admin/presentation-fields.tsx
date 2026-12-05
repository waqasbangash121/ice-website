"use client";
import { CatalogueFields } from "./catalogue-fields";
import { editableActions, type BlockAction } from "@/lib/blocks/presentation";
import { supportsBlock, type BlockContent } from "@/lib/blocks/schema";
import { ImageUpload } from "./image-upload";
import { BuilderIcon } from "./builder-icon";

export function PresentationFieldsEditor({ block, change }: { block: BlockContent; change: (patch: Partial<BlockContent>) => void }) {
  if (!supportsBlock(block.type)) return null;
  const actions = block.actions ?? editableActions(block);
  const updateAction = (index: number, patch: Partial<BlockAction>) => change({ actions: actions.map((action, i) => i === index ? { ...action, ...patch } : action) });
  const cards = block.serviceCards ?? { limit: 6, actionLabel: "Explore", emptyText: "Published services will appear here." };
  return <div className="inspector-controls">
    <section className="inspector-group" aria-label="Buttons">
      <div className="inspector-group-heading"><div><h3>Buttons <span>{actions.length}</span></h3><p>Edit what visitors click.</p></div><button className="inspector-add" type="button" disabled={actions.length >= 4} onClick={() => change({ actions: [...actions, { label: "", href: "/", secondary: false }] })}><BuilderIcon name="plus"/>Add button</button></div>
      {!actions.length && <div className="inspector-empty">No buttons yet. Add one to give visitors a next step.</div>}
      {actions.map((action, index) => <div className="inspector-action" key={index}>
        <div className="inspector-action-heading"><span className="inspector-number">{index + 1}</span><strong>{action.label || "New button"}</strong><button className="inspector-remove" type="button" aria-label={`Remove button ${index + 1}`} title="Remove button" onClick={() => change({ actions: actions.filter((_,i) => i !== index) })}><BuilderIcon name="close"/></button></div>
        <label className="inspector-field">Button text<input maxLength={120} placeholder="e.g. Get a Free Quote" value={action.label} onChange={e => updateAction(index, { label: e.target.value })}/></label>
        <label className="inspector-field">Link to<input value={action.href} maxLength={220} placeholder="/services" onChange={e => updateAction(index, { href: e.target.value })}/></label>
        <label className="inspector-field">Appearance<select value={action.secondary ? "secondary" : "primary"} onChange={e => updateAction(index, { secondary: e.target.value === "secondary" })}><option value="primary">Primary</option><option value="secondary">Secondary</option></select></label>
      </div>)}
      {actions.length > 0 && <p className="inspector-hint">Link to a published page, a page anchor, or a tel: number.</p>}
    </section>
    {block.type === "B01" && block.id === "home-introduction" && <>
      <section className="inspector-group"><div className="inspector-group-heading"><div><h3>Supporting note</h3><p>A short message below the hero buttons.</p></div></div><label className="inspector-field">Note<textarea rows={3} maxLength={1000} value={block.note ?? ""} placeholder="Add a helpful detail…" onChange={e => change({ note: e.target.value })}/></label></section>
      <details className="inspector-group inspector-disclosure"><summary>Hero image <span>{block.media === null ? "Hidden" : "Visible"}</span><BuilderIcon name="chevron"/></summary><div className="inspector-disclosure-body">
        <ImageUpload media={block.media} change={media => change({ media })}/>
        {block.media ? <>{(["src", "alt", "caption", "description"] as const).map(key => <label className="inspector-field" key={key}>{{ src: "Image path", alt: "Alternative text", caption: "Caption heading", description: "Caption text" }[key]}<input maxLength={key === "description" ? 500 : key === "caption" ? 200 : 300} value={block.media![key]} onChange={e => change({ media: { ...block.media!, [key]: e.target.value } })}/></label>)}<p className="inspector-hint">Upload an image or use an existing /images/ path. Describe the image for screen readers.</p></> : <button className="inspector-add" type="button" onClick={() => change({ media: { src: "/images/cleaning-kitchen.jpg", alt: "Cleaning tools in a kitchen", caption: "", description: "" } })}>{block.media === null ? "Show image" : "Edit current image"}</button>}
        {block.media !== null && <button className="inspector-text-action" type="button" onClick={() => change({ media: null })}>Hide image</button>}
      </div></details>
    </>}
    {block.type === "B03" && <details className="inspector-group inspector-disclosure"><summary>Service cards<BuilderIcon name="chevron"/></summary><div className="inspector-disclosure-body"><CatalogueFields block={block} change={change}/><label className="inspector-field">Maximum services<input type="number" min={0} max={100} value={cards.limit} onChange={e => change({ serviceCards: { ...cards, limit: Number(e.target.value) } })}/><small>Use 0 to show all published services.</small></label><label className="inspector-field">Card button text<input maxLength={100} value={cards.actionLabel} onChange={e => change({ serviceCards: { ...cards, actionLabel: e.target.value } })}/><small>The service name follows this text.</small></label><label className="inspector-field">Empty state message<textarea rows={2} maxLength={300} value={cards.emptyText} onChange={e => change({ serviceCards: { ...cards, emptyText: e.target.value } })}/></label></div></details>}
  </div>;
}
