"use client";

import Link from "next/link";
import { useState } from "react";
import type { ManagedService } from "@/lib/admin/content-store";
import type { Service } from "@/types/content";
import { useSave } from "./composition-editor";
import { BuilderIcon } from "./builder-icon";

const categories = ["Home and moving", "Floors and furnishings", "Property and specialist"] as const;
const stages = ["draft", "review", "approved", "published"] as const;

export function ServiceEditor({ record, owner }: { record?: ManagedService; owner: string }) {
  const [draft, setDraft] = useState<Service>(record?.draft ?? { id: "", slug: "", name: "", summary: "", category: "Home and moving" });
  const [responsible, setResponsible] = useState(record?.owner || owner);
  const [source, setSource] = useState(record?.source || "");
  const [preview, setPreview] = useState<"page" | "card">("page");
  const [narrow, setNarrow] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<"details" | "preview">("details");
  const { error, pending, save } = useSave();
  const dirty = !record || JSON.stringify(draft) !== JSON.stringify(record.draft) || responsible !== record.owner || source !== record.source;
  const status = record?.status || "draft";
  const next = record && ({ draft: ["review", "Request review"], review: ["approve", "Approve revision"], approved: ["publish", "Publish approved revision"], published: null }[record.status]);
  const endpoint = `/api/admin/services/${record?.draft.id || "new"}`;
  const publicPath = `/services/${draft.slug || "your-service"}`;

  return <div className="service-studio" data-mobile-panel={mobilePanel}>
    <nav className="service-breadcrumb" aria-label="Service editor breadcrumb"><Link href="/admin/services"><BuilderIcon name="arrow"/>Services</Link><span>/</span><span>{record ? "Edit service" : "New service"}</span><Link href="/admin/guide">How services connect to pages</Link></nav>
    <header className="service-heading">
      <div className="service-heading-copy"><span className="service-heading-icon"><BuilderIcon name="layers"/></span><div><p className="service-kicker">SERVICE WORKSPACE</p><h1>{record?.draft.name || "Create a service"}</h1><p>Shape your service. See every change come to life.</p></div></div>
      <div className="service-heading-actions"><span className={`service-save-state ${dirty ? "is-dirty" : ""}`} role="status"><i/>{pending ? "Saving changes…" : dirty ? "Unsaved changes" : "No unsaved changes"}</span><button form="service-details" type="submit" className="button button-primary" disabled={pending}><BuilderIcon name="save"/>{pending ? "Saving…" : record ? "Save draft" : "Create service draft"}</button></div>
    </header>
    {error && <p role="alert" className="error-summary">{error}</p>}
    <div className="service-mobile-nav" role="group" aria-label="Editor view"><button type="button" aria-pressed={mobilePanel === "details"} onClick={() => setMobilePanel("details")}><BuilderIcon name="text"/>Edit service</button><button type="button" aria-pressed={mobilePanel === "preview"} onClick={() => setMobilePanel("preview")}><BuilderIcon name="eye"/>Live preview</button></div>
    <div className="service-workspace-grid">
      <div className="service-edit-column">
        <form id="service-details" action={endpoint} method="post" onSubmit={save}>
          <fieldset disabled={pending} className="admin-editor-fields">
            <input type="hidden" name="version" value={record?.version || 0}/><input type="hidden" name="action" value={record ? "save" : "create"}/>
            <section className="service-editor-panel service-details-panel">
              <div className="service-editor-panel-heading"><span className="service-section-number">01</span><div><h2>Service details</h2><p>The essentials your customers will see.</p></div><BuilderIcon name="text"/></div>
              <div className="service-editor-panel-content">
                {!record && <label className="service-field">Service ID / URL slug<input name="newId" required maxLength={64} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={draft.id} onChange={e => setDraft({ ...draft, id: e.target.value, slug: e.target.value })} placeholder="e.g. window-cleaning"/><small>Lowercase words and hyphens. Fixed after creation.</small></label>}
                <label className="service-field">Service name<input name="name" required maxLength={100} value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} placeholder="Give your service a clear name"/></label>
                <label className="service-field">Category<select name="category" value={draft.category} onChange={e => setDraft({ ...draft, category: e.target.value as Service["category"] })}>{categories.map(category => <option key={category}>{category}</option>)}</select><small>Groups this service in your website catalogue.</small></label>
                <label className="service-field">Summary<textarea name="summary" required rows={5} maxLength={600} value={draft.summary} onChange={e => setDraft({ ...draft, summary: e.target.value })} placeholder="Describe what this service helps your customers with."/><span className="service-field-meta"><span>Keep it clear, useful and easy to scan.</span><span>{draft.summary.length}/600</span></span></label>
                <div className="service-url"><BuilderIcon name="link"/><div><span>PUBLIC URL</span><code>{publicPath}</code></div>{record?.published && <Link href={publicPath} target="_blank" aria-label="Open published service"><BuilderIcon name="external"/></Link>}</div>
              </div>
            </section>
            <section className="service-editor-panel">
              <div className="service-editor-panel-heading"><span className="service-section-number">02</span><div><h2>Ownership & sources</h2><p>A little context behind your content.</p></div><BuilderIcon name="check"/></div>
              <div className="service-editor-panel-content"><label className="service-field">Responsible owner<input name="owner" required maxLength={100} value={responsible} onChange={e => setResponsible(e.target.value)}/></label><label className="service-field">Source reference<textarea name="source" required rows={2} maxLength={1000} value={source} onChange={e => setSource(e.target.value)} placeholder="Where does this information come from?"/><small>Add a reference so the wording can be checked before publishing.</small></label></div>
            </section>
          </fieldset>
        </form>
        <section className="service-editor-panel service-publishing">
          <div className="service-editor-panel-heading"><span className="service-section-number">03</span><div><h2>Ready when you are</h2><p>Your draft stays private until you publish.</p></div><span className={`admin-badge ${status}`}>{status}</span></div>
          <div className="service-editor-panel-content"><ol className="service-workflow" aria-label="Publication progress">{stages.map((stage, index) => <li key={stage} aria-current={stage === status ? "step" : undefined} className={index <= stages.indexOf(status) ? "is-reached" : ""}><span>{index < stages.indexOf(status) ? <BuilderIcon name="check"/> : index + 1}</span>{stage === "approved" ? "Approve" : stage.charAt(0).toUpperCase() + stage.slice(1)}</li>)}</ol>{next ? <form action={endpoint} method="post" onSubmit={save} className="service-workflow-action"><input type="hidden" name="version" value={record!.version}/><input type="hidden" name="action" value={next[0]}/><p>{dirty ? "Save your changes to continue." : "Check your wording and sources before moving forward."}</p><button className="button button-secondary" disabled={pending || dirty}>{next[1]}<BuilderIcon name="chevron"/></button></form> : <p className="service-publish-note">{record ? "This revision is published. Save an edit to start a new draft." : "Create your service draft to start the review process."}</p>}</div>
        </section>
        {record && <details className="service-editor-panel service-history"><summary><span><BuilderIcon name="list"/>Revision history <small>{record.history.length} updates</small></span><BuilderIcon name="down"/></summary><ol>{record.history.length ? [...record.history].reverse().map(event => <li key={event.version}><span className="service-history-dot"/><div><strong>{event.action.charAt(0).toUpperCase() + event.action.slice(1)}<span>Revision {event.version}</span></strong><p>{event.actor} · <time dateTime={event.at}>{new Date(event.at).toLocaleString("en-AU", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" })} PKT</time></p></div></li>) : <li>No saved revisions yet.</li>}</ol></details>}
      </div>
      <aside className="service-preview-column" aria-label="Live preview">
        <section className="service-preview-shell">
          <div className="service-preview-heading"><div><BuilderIcon name="eye"/><h2>Live preview</h2></div><span><i/>Updates as you type</span></div>
          <div className="service-preview-controls"><div className="service-segmented" role="group" aria-label="Preview layout"><button type="button" aria-pressed={preview === "page"} onClick={() => setPreview("page")}>Service page</button><button type="button" aria-pressed={preview === "card"} onClick={() => setPreview("card")}>Catalogue card</button></div><div className="service-device-controls" role="group" aria-label="Preview width"><button type="button" title="Wide preview" aria-label="Wide preview" aria-pressed={!narrow} onClick={() => setNarrow(false)}><BuilderIcon name="monitor"/></button><button type="button" title="Narrow preview" aria-label="Narrow preview" aria-pressed={narrow} onClick={() => setNarrow(true)}><BuilderIcon name="phone"/></button></div></div>
          <div className={`service-preview-stage ${narrow ? "is-narrow" : ""}`}>
            <div className={`service-preview-browser ${preview === "card" ? "is-card" : ""}`}>
              <div className="service-browser-bar"><span><i/><i/><i/></span><span><BuilderIcon name="link"/>{preview === "card" ? "/services" : publicPath}</span></div>
              {preview === "page" ? <div className="service-page-sample"><div className="service-sample-brand"><span>ICE<span/></span><small>INSTANT CLEANING EXPERTS</small></div><div className="service-sample-hero"><span className="service-sample-eyebrow">{draft.category}</span><h2>{draft.name || "Your next great service"}</h2><p>{draft.summary || "Tell your customers how you can help. Your service description will appear right here."}</p><span className="service-sample-cta">Get a Free Quote<BuilderIcon name="chevron"/></span></div><div className="service-sample-bottom"><BuilderIcon name="check"/><span>Your space. Your requirements.</span></div></div> : <div className="service-card-stage"><article className="service-catalogue-sample" aria-label="Live service preview"><span className="service-sample-symbol"><BuilderIcon name="layers"/></span><span className="service-sample-eyebrow">{draft.category}</span><h3>{draft.name || "Your service name"}</h3><p>{draft.summary || "A clear description makes it easier for customers to find the right service."}</p><span className="service-sample-explore">Explore {draft.name || "service"}<BuilderIcon name="chevron"/></span></article></div>}
            </div>
          </div>
          <p className="service-preview-caption"><BuilderIcon name="eye"/>Private preview · Includes unsaved changes</p>
        </section>
        <div className="service-preview-note"><span><BuilderIcon name="help"/></span><p><strong>Make a great first impression.</strong>Use a specific name and a short, helpful summary. Custom page layouts are managed in Pages.</p></div>
      </aside>
    </div>
  </div>;
}
