"use client";
import { useEffect, useRef, useState } from "react";
import { BuilderIcon } from "./builder-icon";

const steps = ["Article idea", "Editorial direction", "Sources & approval"];
const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60).replace(/-$/, "");
export function BriefComposer({ services, ready, pending, error, onClose, onSave }: {
  services: { id: string; name: string }[]; ready: boolean; pending: boolean; error: string;
  onClose: () => void; onSave: (values: Record<string, unknown>) => Promise<boolean>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState("guide");
  const [service, setService] = useState("");
  const [customId, setCustomId] = useState<string | null>(null);
  const [customPath, setCustomPath] = useState<string | null>(null);
  const [sources, setSources] = useState([{ key: 0, title: "", publisher: "", url: "", applicability: "" }]);
  const sourceKey = useRef(0);
  const requestKey = useRef("");
  const id = customId ?? slug(title);
  const path = customPath ?? (kind === "guide" ? `/guides/${service}/${slug(title)}` : `/blog/${slug(title)}`);
  useEffect(() => { const element = dialog.current; element?.showModal(); element?.querySelector<HTMLInputElement>('input[name="title"]')?.focus(); return () => element?.close(); }, []);
  function validThrough(last: number) {
    const form = formRef.current;
    if (!form) return false;
    const fields = Array.from(form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("[data-step] input, [data-step] textarea, [data-step] select"));
    const invalid = fields.find(field => Number(field.closest("[data-step]")?.getAttribute("data-step")) <= last && !field.checkValidity());
    if (invalid) { setStep(Number(invalid.closest("[data-step]")?.getAttribute("data-step"))); const details = invalid.closest("details"); if (details) details.open = true; requestAnimationFrame(() => { invalid.focus(); invalid.reportValidity(); }); return false; }
    return true;
  }
  return <dialog ref={dialog} className="ops-dialog content-ops" aria-labelledby="brief-title" onCancel={event => { if (pending) event.preventDefault(); }} onClose={onClose}>
    <header className="ops-dialog-header"><div><p className="ops-overline">New content brief</p><h2 id="brief-title">Give your next article a clear direction.</h2></div><button type="button" className="ops-icon-button" aria-label="Close brief" disabled={pending} onClick={() => dialog.current?.close()}><BuilderIcon name="close"/></button></header>
    <ol className="ops-steps">{steps.map((label, index) => <li key={label} data-current={step === index} data-complete={step > index}><span>{step > index ? <BuilderIcon name="check"/> : index + 1}</span><b>{label}</b></li>)}</ol>
    <form ref={formRef} noValidate onChange={() => { requestKey.current = ""; }} onSubmit={async event => {
      event.preventDefault(); if (!validThrough(2)) return;
      const data = new FormData(event.currentTarget);
      const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
      const action = submitter?.value || "save-topic";
      if (action === "commission" && !ready) return;
      requestKey.current ||= crypto.randomUUID();
      const saved = await onSave({ action, requestKey: requestKey.current, refreshPageId: data.get("refreshPageId") || undefined, topic: { ...Object.fromEntries(data.entries()), briefApproved: data.get("briefApproved") === "on", sources: sources.map(source => ({title:source.title,publisher:source.publisher,url:source.url,applicability:source.applicability})) } });
      if (saved) dialog.current?.close();
    }}>
      <fieldset disabled={pending} className="ops-form-body">
        <section data-step="0" hidden={step !== 0}><div className="ops-section-intro"><h3>What are we writing?</h3><p>Start with a useful question your customers need answered.</p></div>
          <label className="field">Article title<input autoFocus name="title" required maxLength={150} value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. How to prepare for an end-of-lease clean"/></label>
          <div className="ops-form-grid"><label className="field">Content type<select name="kind" value={kind} onChange={e => setKind(e.target.value)}><option value="guide">Practical guide</option><option value="blog">Blog / insight</option></select></label><label className="field">Related service<select name="serviceId" required value={service} onChange={e => setService(e.target.value)}><option value="" disabled>Select a service</option>{services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label></div>
          <label className="field">Focus keyword<input name="focusKeyword" required maxLength={120} placeholder="The main search phrase this article answers"/></label><label className="field">Who is this for?<input name="audience" required maxLength={300} placeholder="e.g. Tenants preparing to hand back their rental"/></label>
          <details className="ops-details"><summary>URL & advanced options</summary><label className="field">Topic ID<input name="id" required maxLength={60} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={id} onChange={e => setCustomId(e.target.value)}/><small>A unique internal identifier, generated from the title.</small></label><label className="field">Article URL<input name="path" required maxLength={200} value={path} onChange={e => setCustomPath(e.target.value)}/><small>Guides use /guides/service-id/article; blogs use /blog/article.</small></label><label className="field">Refresh an existing page (optional)<input name="refreshPageId" maxLength={80} placeholder="Existing page ID"/><small>Use the existing page’s URL, service and article type. Newer editor changes are protected from automatic replacement.</small></label></details>
        </section>
        <section data-step="1" hidden={step !== 1}><div className="ops-section-intro"><h3>Make the article useful and specific.</h3><p>Give the writer approved facts, boundaries and a distinct perspective.</p></div><label className="field">Search intent<textarea name="intent" required maxLength={500} rows={2} placeholder="What should the reader know or be able to do?"/></label><label className="field">Distinct angle<textarea name="angle" required maxLength={500} rows={2} placeholder="How will this help beyond a generic answer?"/></label><label className="field">Editorial brief<textarea name="brief" required rows={5} maxLength={6000} placeholder="Outline the questions, practical steps and structure to cover."/></label><label className="field">Approved ICE facts & limitations<textarea name="approvedFacts" required rows={4} maxLength={6000} placeholder="Include only verified claims. State exclusions and anything the writer must not promise."/></label></section>
        <section data-step="2" hidden={step !== 2}><div className="ops-section-intro"><h3>Ground the draft in trusted sources.</h3><p>At least one reference is required. A person reviews every generated article.</p></div>{sources.map((source, index) => <div className="ops-source" key={source.key}><div className="ops-card-heading"><h4>Source {index + 1}</h4>{sources.length > 1 && <button type="button" className="ops-text-button" onClick={() => setSources(all => all.filter(s => s.key !== source.key))}>Remove<span className="sr-only"> source {index + 1}</span></button>}</div><div className="ops-form-grid">{(["title", "publisher", "url", "applicability"] as const).map(key => <label className="field" key={key}>{{title:"Source title",publisher:"Publisher",url:"Public HTTPS URL",applicability:"What does it support?"}[key]}<input required maxLength={key === "applicability" ? 800 : key === "publisher" ? 160 : key === "title" ? 200 : undefined} type={key === "url" ? "url" : "text"} pattern={key === "url" ? "https://.*" : undefined} value={source[key]} onChange={e => setSources(all => all.map(s => s.key === source.key ? {...s,[key]:e.target.value} : s))}/></label>)}</div></div>)}<button type="button" className="button button-secondary" disabled={sources.length >= 12} onClick={() => { const key = ++sourceKey.current; setSources(all => [...all, {key,title:"",publisher:"",url:"",applicability:""}]); }}> <BuilderIcon name="plus"/> Add source</button><div className="ops-form-grid ops-spaced"><label className="field">Article author<input name="author" defaultValue="Haider" required maxLength={120}/></label><label className="field">Article reviewer<input name="reviewer" defaultValue="Haider" required maxLength={120}/></label></div><label className="ops-checkbox"><input type="checkbox" name="briefApproved" required/><span>I checked this brief and its factual inputs.<small>Article sources and technical guidance still need review before publication.</small></span></label>{!ready && <p className="ops-callout">Generation is paused. You can save this approved brief and generate a proposal after OpenAI and spending limits are configured.</p>}</section>
      </fieldset>
      {error && <p className="ops-feedback ops-feedback-error" role="alert">{error}</p>}
      <footer className="ops-dialog-footer"><span className="ops-muted">Step {step + 1} of 3 · Private until published</span><div className="ops-actions">{step > 0 && <button type="button" disabled={pending} className="button button-secondary" onClick={() => setStep(s => s - 1)}>Back</button>}{step < 2 ? <button type="button" className="button button-primary" onClick={() => { if (validThrough(step)) { setStep(s => s + 1); requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[data-step="${step + 1}"] input, [data-step="${step + 1}"] textarea`)?.focus()); } }}>Continue <BuilderIcon name="chevron"/></button> : <><button type="submit" value="save-topic" disabled={pending} className="button button-secondary">{pending ? "Saving…" : "Save approved brief"}</button><button type="submit" value="commission" disabled={pending || !ready} className="button button-primary">Save & generate</button></>}</div></footer>
    </form>
  </dialog>;
}
