"use client";
import { useState } from "react";
import Link from "next/link";
import { SiteSettingsPreview } from "./site-settings-preview";
import { ImageUpload } from "./image-upload";
import { BuilderIcon } from "./builder-icon";
import type { Revision } from "@/lib/blocks/schema";
import type { SiteSettings, SiteLink } from "@/lib/site-settings/schema";
const groups = ["Brand & contact", "Header & navigation", "Footer", "Accessibility"] as const;
export function SiteSettingsEditor({ initial, actor, paths }: { initial: Revision<SiteSettings>; actor: string; paths: string[] }) {
  const [record, setRecord] = useState(initial);
  const [content, setContent] = useState(initial.draft);
  const [owner, setOwner] = useState(initial.owner || actor);
  const [source, setSource] = useState(initial.source || "Existing website header and footer");
  const [tab, setTab] = useState<typeof groups[number]>(groups[0]);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [notice, setNotice] = useState("");
  const dirty = JSON.stringify(content) !== JSON.stringify(record.draft) || owner !== record.owner || source !== record.source;
  const change = (patch: Partial<SiteSettings>) => { setContent(current => ({ ...current, ...patch })); setNotice(""); };
  function field(key: keyof SiteSettings, label: string, multiline = false) {
    return <label className="inspector-field" key={key}>{label}{multiline ? <textarea rows={3} maxLength={1000} value={String(content[key])} onChange={e => change({ [key]: e.target.value })}/> : <input maxLength={300} value={String(content[key])} onChange={e => change({ [key]: e.target.value })}/>}</label>;
  }
  function action(key: "headerAction" | "footerAction", label: string) {
    return <fieldset className="website-link"><legend>{label}</legend><label className="inspector-field">Button text<input maxLength={120} value={content[key].label} onChange={e => change({ [key]: { ...content[key], label: e.target.value } })}/></label><label className="inspector-field">Destination<input list="website-paths" value={content[key].href} onChange={e => change({ [key]: { ...content[key], href: e.target.value } })}/></label></fieldset>;
  }
  function links(key: "navigation" | "footerLinks", limit: number) {
    const items = content[key];
    const update = (index: number, patch: Partial<SiteLink>) => change({ [key]: items.map((item,i) => i === index ? { ...item, ...patch } : item) });
    const move = (index: number, delta: number) => { const next = [...items]; const target = index + delta; if (target < 0 || target >= items.length) return; [next[index],next[target]] = [next[target],next[index]]; change({ [key]: next }); };
    return <section><h3>{key === "navigation" ? "Navigation links" : "Footer links"}</h3>{items.map((item,index) => <div className="inspector-action" key={index}><div className="website-link-tools"><strong>Link {index + 1}</strong><button type="button" className="inspector-add" disabled={!index} aria-label={`Move ${key} link ${index + 1} up`} onClick={() => move(index,-1)}><BuilderIcon name="up"/></button><button type="button" className="inspector-add" disabled={index === items.length-1} aria-label={`Move ${key} link ${index + 1} down`} onClick={() => move(index,1)}><BuilderIcon name="down"/></button><button type="button" className="inspector-remove" aria-label={`Remove ${key} link ${index + 1}`} onClick={() => change({ [key]: items.filter((_,i) => i !== index) })}><BuilderIcon name="close"/></button></div><label className="inspector-field">Link text<input value={item.label} maxLength={120} onChange={e => update(index,{ label: e.target.value })}/></label><label className="inspector-field">Destination<input list="website-paths" value={item.href} maxLength={220} onChange={e => update(index,{ href: e.target.value })}/></label></div>)}<button type="button" className="inspector-add" disabled={items.length >= limit} onClick={() => change({ [key]: [...items,{ label: "", href: "/services" }] })}><BuilderIcon name="plus"/>Add link</button><p className="inspector-hint">Choose published pages. Add #section to link to a page section.</p></section>;
  }
  async function send(action: string) {
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/site-settings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, version: record.version, content, owner, source }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to update settings.");
      setRecord(result.record); setContent(result.record.draft); setOwner(result.record.owner); setSource(result.record.source);
      setNotice(action === "publish" ? "Header and footer published across the website." : action === "save" ? "Draft saved. The public website has not changed." : "Workflow updated.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to save settings."); }
    finally { setBusy(false); }
  }
  return <div className="website-settings inspector-controls">
    <header className="admin-heading"><Link href="/admin/settings">← Settings</Link><p className="eyebrow">Shared website content</p><h1>Header &amp; footer</h1><p>Manage your brand, contact information and shared links. Publishing updates every public page.</p></header>
    <div className="website-settings-toolbar"><span className={`admin-badge ${record.status}`}>{record.version ? `${record.status} · Revision ${record.version}` : "Current website · Create a draft to edit"}</span><span>{dirty ? "Unsaved changes" : "All changes saved"}</span><button className="builder-button builder-save" type="button" disabled={busy || !dirty} onClick={() => void send("save")}>{busy ? "Working…" : "Save draft"}</button></div>
    {error && <p className="admin-notice" role="alert">{error}</p>}{notice && <p className="admin-notice" role="status">{notice}</p>}
    <div className="website-settings-layout"><section className="admin-card"><nav className="website-settings-tabs" aria-label="Website settings sections">{groups.map(group => <button type="button" key={group} aria-pressed={tab === group} onClick={() => setTab(group)}>{group}</button>)}</nav>
      <fieldset disabled={busy} className="website-settings-fields"><legend className="sr-only">{tab}</legend>
        {tab === "Brand & contact" && <>{field("name","Business name")}{field("logoAlt","Logo alternative text")}{field("homeLabel","Logo link accessible label")}<h3>Logo</h3><ImageUpload saveLabel="Save the settings draft to keep this selection." media={{ src: content.logo, alt: content.logoAlt, caption: "", description: "" }} change={media => change({ logo: media.src })}/>{field("logo","Logo image path")}{field("phone","Phone display text")}{field("phoneHref","Phone destination (tel:)")}</>}
        {tab === "Header & navigation" && <>{field("utilityText","Utility bar text")}{field("utilityContactLabel","Utility contact label")}{action("headerAction","Header button")}{links("navigation",8)}</>}
        {tab === "Footer" && <>{field("footerDescription","Business description",true)}{field("footerLinksTitle","Links heading")}{links("footerLinks",12)}{field("footerContactTitle","Contact heading")}{action("footerAction","Footer button")}{field("footerNote","Contact note",true)}{field("copyright","Copyright text")}{field("tagline","Tagline")}</>}
        {tab === "Accessibility" && <>{field("skipLabel","Skip link text")}{field("navigationLabel","Desktop navigation label")}{field("mobileNavigationLabel","Mobile navigation label")}{field("menuLabel","Open menu text")}{field("closeLabel","Close menu text")}{field("mobilePhoneLabel","Mobile call label")}</>}
      </fieldset>
      <details className="inspector-group inspector-disclosure"><summary>Owner &amp; source<BuilderIcon name="chevron"/></summary><div className="inspector-disclosure-body"><label className="inspector-field">Responsible owner<input value={owner} maxLength={100} onChange={e => setOwner(e.target.value)}/></label><label className="inspector-field">Source reference<textarea value={source} maxLength={1000} onChange={e => setSource(e.target.value)}/></label></div></details>
      <section className="inspector-group"><h3>Publication</h3><p className="inspector-hint">Save first, then review and approve. Only Publish changes the public website.</p><div className="website-workflow">{[["review","Request review","draft"],["approve","Approve","review"],["publish","Publish","approved"]].map(([value,label,status]) => <button type="button" className="inspector-add" key={value} disabled={busy || dirty || record.status !== status} onClick={() => void send(value)}>{label}</button>)}</div><Link href="/admin/preview/site-settings" target="_blank">Open saved draft preview ↗</Link></section>
      <details className="inspector-group inspector-disclosure"><summary>Revision history<BuilderIcon name="chevron"/></summary><ol>{record.history.slice(-12).reverse().map(event => <li key={event.version}>#{event.version} · {event.action} · {event.actor} · {event.at}</li>)}</ol></details>
    </section><SiteSettingsPreview settings={content}/></div>
    <datalist id="website-paths">{paths.map(path => <option key={path} value={path}/>)}</datalist>
  </div>;
}
