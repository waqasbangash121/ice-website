"use client";
import { useEffect, useRef } from "react";
import type { DraftBundle } from "@/lib/blocks/draft-import";
import type { BlockContent } from "@/lib/blocks/schema";
import { BuilderIcon } from "./builder-icon";

function ProposalBlock({ block }: { block: BlockContent }) {
  return <section className="ops-proposal-block">
    {block.eyebrow && <p className="ops-overline">{block.eyebrow}</p>}
    <h3>{block.title || ({B23:"Author & reviewer",B24:"Sources & limitations"} as Record<string,string>)[block.type] || "Article section"}</h3>
    {block.body && <p className="ops-preserve">{block.body}</p>}
    {block.sections?.map(section => <section key={section.id}>
      <h4>{section.heading}</h4>
      {section.paragraphs.map((text,i) => <p key={i}>{text}</p>)}
      {section.list && (section.list.ordered ? <ol>{section.list.items.map((item,i) => <li key={i}>{item}</li>)}</ol> : <ul>{section.list.items.map((item,i) => <li key={i}>{item}</li>)}</ul>)}
      {!!section.links?.length && <ul className="ops-proposal-links">{section.links.map((link,i) => <li key={i}><a href={link.href} target="_blank" rel="noreferrer">{link.label}<BuilderIcon name="external"/></a></li>)}</ul>}
    </section>)}
    {block.items?.map((item,i) => <section key={i}><h4>{item.title}</h4><p>{item.text}</p></section>)}
    {!!block.links?.length && <ul className="ops-proposal-links">{block.links.map((link,i) => <li key={i}><a href={link.href} target="_blank" rel="noreferrer">{link.label}<BuilderIcon name="external"/></a></li>)}</ul>}
    {block.authorReview && <dl className="ops-definition">
      <div><dt>Author</dt><dd>{block.authorReview.author || "Awaiting review"}{block.authorReview.authorRole && ` · ${block.authorReview.authorRole}`}</dd></div>
      <div><dt>Reviewer</dt><dd>{block.authorReview.reviewer || "Awaiting review"}{block.authorReview.reviewerRole && ` · ${block.authorReview.reviewerRole}`}</dd></div>
      <div><dt>Reviewed on</dt><dd>{block.authorReview.reviewedOn || "Not yet reviewed"}</dd></div>
    </dl>}
    {block.sources?.map(source => <article className="ops-source" key={source.id}><div className="ops-card-heading"><h4><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></h4><span className={`ops-badge ops-badge-${source.reviewed ? "green" : "amber"}`}>{source.reviewed ? "Reviewed" : "Review required"}</span></div><p className="ops-muted">{source.publisher}</p><p>{source.applicability}</p>{!!source.claims.length && <ul>{source.claims.map((claim,i) => <li key={i}>{claim}</li>)}</ul>}<small className="ops-muted">Retrieved: {source.retrievedOn || "Not recorded"}</small></article>)}
  </section>;
}

export function ProposalReview({ bundle, onClose }: { bundle: DraftBundle; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { const element = dialog.current; element?.showModal(); return () => element?.close(); }, []);
  return <dialog ref={dialog} className="ops-dialog content-ops" aria-labelledby="proposal-title" onClose={onClose}>
    <header className="ops-dialog-header"><div><p className="ops-overline">Private proposal · Human review required</p><h2 id="proposal-title">{bundle.page.title}</h2></div><button type="button" className="ops-icon-button" aria-label="Close proposal" onClick={() => dialog.current?.close()}><BuilderIcon name="close"/></button></header>
    <div className="ops-proposal"><p className="ops-lede">{bundle.page.description}</p><p className="ops-muted">{bundle.page.path}</p>{bundle.blocks.map((block,i) => <ProposalBlock key={`${block.type}-${i}`} block={block}/>)}<p className="ops-callout">Importing creates a private page draft. Complete source and author review in the page editor before approval or publication.</p></div>
    <footer className="ops-dialog-footer"><span className="ops-muted">Nothing is published from this preview.</span><button type="button" className="button button-secondary" onClick={() => dialog.current?.close()}>Close review</button></footer>
  </dialog>;
}
