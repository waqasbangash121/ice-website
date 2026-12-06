import {EvidenceBlock}from "./evidence-block";
import {isEvidenceType,visibleEvidence}from "@/lib/blocks/evidence";
import {LinkedText,LinkedParagraphs} from "./rich-content";
import { EditorialListing } from "./editorial-listing";
import { LocationPage } from "./location-page";
import { ServicesDirectory } from "./services-directory";
import { ServiceCatalogue } from "./service-catalogue";
import { BlockActions } from "./block-actions";
import { StructuredBlock } from "./structured-block";
import { ScopeBlock } from "./scope-block";
import { resolveChecklist, type ScopeSources } from "@/lib/blocks/scope";
import { blockSectionId } from "@/lib/blocks/structured";
import type { Service } from "@/types/content";
import Link from "@/components/ui/public-link";
import Image from "next/image";
import { ButtonLink, Container, PageIntro, Section } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { QuoteLink } from "@/components/quote/quote-link";
import { LocationFinder } from "@/components/content/location-finder";
import { endOfLeaseContent } from "@/data/end-of-lease";
import { sydneyLabel } from "@/data/locations";
import type { BlockContent, PageComposition } from "@/lib/blocks/schema";
import { site } from "@/config/site";
import type { ReactNode } from "react";
import { builderDragType, readBuilderDrag, type BuilderCommand } from "@/lib/blocks/builder-model";
import { BuilderIcon } from "@/components/admin/builder-icon";
import { EditorialBlock, EditorialPage } from "./editorial-page";
import type { ArticleCard } from "./article-results";
type CanvasEditor = { slots: string[]; selected: string; onCommand: (command: BuilderCommand) => void };
function EditorSection({ children, editor, slot, pageId, title, pinned }: { children: ReactNode; editor?: CanvasEditor; slot: string; pageId: string; title: string; pinned: boolean }) {
  if (!editor) return children;
  return <div className={`builder-canvas-section ${editor.selected === slot ? "is-selected" : ""}`} data-canvas-slot={slot} onClick={() => editor.onCommand({ action: "select", slot })} onDragOver={(event) => {
    if (event.dataTransfer.types.includes(builderDragType)) { event.preventDefault(); event.currentTarget.dataset.dragOver = "true"; }
  }} onDragLeave={(event) => { delete event.currentTarget.dataset.dragOver; }} onDrop={(event) => {
    event.preventDefault(); delete event.currentTarget.dataset.dragOver;
    const payload = readBuilderDrag(event.dataTransfer.getData(builderDragType), pageId);
    if (payload) editor.onCommand({ action: "drop", target: slot, payload });
  }}><div className="builder-canvas-section-tools"><button type="button" draggable={!pinned} disabled={pinned} aria-label={`Drag ${title}`} title={pinned ? "Fixed page section" : "Drag to reorder · arrow keys to move"} onDragStart={(event) => {
    event.dataTransfer.setData(builderDragType, JSON.stringify({ pageId, kind: "slot", id: slot })); event.dataTransfer.effectAllowed = "move";
  }} onKeyDown={(event) => {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") { event.preventDefault(); editor.onCommand({ action: "move", slot, delta: event.key === "ArrowUp" ? -1 : 1 }); }
  }}><BuilderIcon name={pinned ? "layers" : "grip"}/></button><button type="button" aria-label={`Edit ${title}`} onClick={() => editor.onCommand({ action: "select", slot })}>{title}</button></div>{children}</div>;
}
type CompositionProps = { draftPreview?: boolean; scopeSources?: ScopeSources; locationLabel?: string; page: PageComposition; blocks: BlockContent[]; editor?: CanvasEditor; services?: Service[]; articles?: ArticleCard[]; contentStamp?: string; family?: string; publicPaths?: string[] };
export function ComposedServicePage(props: CompositionProps) { return props.contentStamp && !props.editor ? <div data-content-stamp={props.contentStamp}><CompositionContents {...props}/></div> : <CompositionContents {...props}/>; }
function CompositionContents({ page, blocks: inputBlocks, editor, services = [], articles = [], family = page.template, publicPaths = [], locationLabel, scopeSources = {}, draftPreview = false }: CompositionProps) {
  const blocks=editor||draftPreview?inputBlocks:inputBlocks.filter(block=>(!isEvidenceType(block.type)||visibleEvidence(block.type,block.evidence,page).length>0)&&(block.type!=="B19" || resolveChecklist(block,scopeSources,page.serviceId)) && (!block.scope || block.scope.serviceId===page.serviceId));
  if (/^(guides-index|blog-index)/.test(page.id)) return <EditorialListing services={services} page={page} blocks={blocks} articles={articles} wrap={editor ? (block,index,content) => <EditorSection editor={editor} slot={editor.slots[index] || ""} pageId={page.id} title={block.title} pinned={block.type==="B01"}>{content}</EditorSection> : undefined}/>;
  if (page.article || ["A09", "A10", "A11", "A12"].includes(family)) return <EditorialPage scopeSources={scopeSources} publicPaths={publicPaths} page={{ ...page, template: family }} blocks={blocks} articles={articles} wrapBlock={editor ? (block, index, content) => <EditorSection key={`${block.id}-${index}`} editor={editor} slot={editor.slots[index] || ""} pageId={page.id} title={block.title} pinned={["B01", "B17"].includes(block.type)}>{content}</EditorSection> : undefined}/>;
  if (["locations-directory", "locations-nsw", "locations-sydney"].includes(page.id)) return <LocationPage page={page} blocks={blocks} services={services} locationLabel={locationLabel} wrap={editor ? (block,index,content) => <EditorSection editor={editor} slot={editor.slots[index] || ""} pageId={page.id} title={block.title} pinned={["B01","B17"].includes(block.type)}>{content}</EditorSection> : undefined}/>;
  if (page.id === "services-directory" && page.path === "/services") return <ServicesDirectory page={page} blocks={blocks} services={services} wrap={editor ? (block,index,content) => <EditorSection editor={editor} slot={editor.slots[index] || ""} pageId={page.id} title={block.title} pinned={block.type === "B01"}>{content}</EditorSection> : undefined}/>;
  if (page.id === "homepage" && page.path === "/") return <HomepageComposition page={page} blocks={blocks} editor={editor} services={services}/>;
  const local = Boolean(page.localityId);
  const lease = page.serviceId === "end-of-lease-cleaning";
  const quoteLabel = lease ? "Get My End-of-Lease Quote" : "Get a Free Quote";
  const context = { serviceId: page.serviceId, location: local ? sydneyLabel : undefined, sourcePath: page.path };
  return <><div className="tinted"><Container><Breadcrumbs items={lease ? local ? [{ label: "Locations", href: "/locations" }, { label: "New South Wales", href: "/locations/nsw" }, { label: "Sydney", href: "/locations/nsw/suburbs/sydney" }, { label: page.title }] : [{ label: "Services", href: "/services" }, { label: page.title }] : [{ label: page.title }]} /></Container></div>{blocks.map((block, position) => {

    const sectionId = blockSectionId(blocks, position);
    if (block.type === "B01") return <EditorSection key={`${block.id}-${position}`} editor={editor} slot={editor?.slots[position] || ""} pageId={page.id} title={block.title} pinned><Section className="tinted"><PageIntro eyebrow={block.eyebrow} title={block.title}><p>{<LinkedText block={block} field="/body"/>}</p>{block.actions !== undefined ? <BlockActions block={block} context={context}/> : page.serviceId && <div className="actions"><QuoteLink {...context}>{quoteLabel}</QuoteLink>{blocks.some((item) => item.type === "B06") && <Link href="#scope">Discuss the Scope</Link>}</div>}</PageIntro></Section></EditorSection>;
    return <EditorSection key={`${block.id}-${position}`} editor={editor} slot={editor?.slots[position] || ""} pageId={page.id} title={block.title} pinned={block.type === "B17"}><Section id={sectionId} className={["B07", "B15"].includes(block.type) ? "tinted" : block.type === "B17" ? "green" : undefined}>
      {block.eyebrow && <p className="eyebrow">{block.eyebrow}</p>}<h2>{block.title}</h2>{block.body && <p className="intro-copy block-copy">{<LinkedText block={block} field="/body"/>}</p>}
      {block.type === "B03" && <ServiceCatalogue services={services} settings={block.serviceCards}/>}
      {block.type === "B04" && <LocationFinder content={block.finder} sourcePath={page.path}/>}
      <EvidenceBlock block={block} context={page}/><EditorialBlock block={block}/><StructuredBlock block={block} blocks={blocks} publicPaths={publicPaths} path={page.path}/>
      <ScopeBlock block={block} sources={scopeSources} serviceId={page.serviceId} preview={!!editor||draftPreview}/>
      {block.type === "B15" ? <div className="faq-list">{block.items.map((item, index) => <details key={index}><summary>{<LinkedText block={block} field={`/items/${index}/title`}/>}</summary><p>{<LinkedText block={block} field={`/items/${index}/text`}/>}</p></details>)}</div>
        : block.type === "B10" ? <ol className="steps">{block.items.map((item, index) => <li key={index}><span className="step-number" aria-hidden="true">{index + 1}</span><div><h3>{<LinkedText block={block} field={`/items/${index}/title`}/>}</h3><p>{<LinkedText block={block} field={`/items/${index}/text`}/>}</p></div></li>)}</ol>
        : !block.scope && block.items.length > 0 && <div className="service-grid">{block.items.map((item, index) => {
          const original = block.type === "B06" ? endOfLeaseContent.scopeTopics.find((topic) => topic.title === item.title) : undefined;
          return <article className="service-card" key={index}>{original && "icon" in original && <Image src={original.icon} alt="" width={64} height={64} className="scope-icon" />}<h3>{<LinkedText block={block} field={`/items/${index}/title`}/>}</h3><p className="block-copy">{<LinkedText block={block} field={`/items/${index}/text`}/>}</p></article>;
        })}</div>}
      {!["B05", "B27", "B36", "B38"].includes(block.type) && block.links.length > 0 && <ul className="block-links">{block.links.map((link) => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul>}
      {block.actions !== undefined && <BlockActions block={block} context={context}/>}{block.type === "B17" && block.actions === undefined && <div className="actions"><QuoteLink {...context}>{quoteLabel}</QuoteLink><a href={site.phoneHref}>Call {site.phone}</a></div>}
    </Section></EditorSection>;
  })}</>;
}


function HomepageComposition({ page, blocks, editor, services }: { page: PageComposition; blocks: BlockContent[]; editor?: CanvasEditor; services: Service[] }) {
  return <>{blocks.map((block,index)=>{
    let content: ReactNode;
    const actions = (fallback: ReactNode) => block.actions === undefined ? fallback : <BlockActions block={block} context={{ sourcePath: page.path }}/>;
    const media = block.media === undefined ? { src: "/images/cleaning-kitchen.jpg", alt: "Person holding cleaning tools in a kitchen", caption: "Cleaning Around Your Needs", description: "Home, moving and specialist services." } : block.media;
    if(block.type === "B01") {
      const split=block.title.indexOf(". ");
      content=<section className="hero"><Container className="hero-grid"><div><p className="eyebrow">{block.eyebrow}</p><h1>{split<0 ? block.title : <>{block.title.slice(0,split+1)}<span>{block.title.slice(split+2)}</span></>}</h1><p className="intro-copy">{<LinkedText block={block} field="/body"/>}</p>{actions(<div className="actions"><ButtonLink href="/get-a-free-quote">Get a Free Quote</ButtonLink><ButtonLink href="/services" variant="secondary">Explore Our Services</ButtonLink></div>)}<p className="hero-note">{block.note ?? "Tell us what you need. Our team confirms the scope, price and availability before booking."}</p></div>{media && <figure className="hero-photo"><Image unoptimized={media.src.startsWith("/api/media/")} src={media.src} alt={media.alt} width={1000} height={667} sizes="(max-width: 900px) 100vw, 45vw" priority/>{(media.caption || media.description) && <figcaption><strong>{media.caption}</strong><span>{media.description}</span></figcaption>}</figure>}</Container></section>;
    } else if(block.type === "B03") content=<Section id="services"><div className="section-heading"><div><p className="eyebrow">{block.eyebrow}</p><h2>{block.title}</h2></div><p>{<LinkedText block={block} field="/body"/>}</p></div><ServiceCatalogue services={services} settings={block.serviceCards}/>{actions(<div className="actions"><ButtonLink href="/services" variant="secondary">View All Cleaning Services</ButtonLink></div>)}</Section>;
    else if(block.type === "B10") content=<Section id="how-it-works" className="tinted"><div className="split"><div><p className="eyebrow">{block.eyebrow}</p><h2>{block.title}</h2><p className="intro-copy">{<LinkedText block={block} field="/body"/>}</p></div><ol className="steps">{block.items.map((item,i)=><li key={i}><span className="step-number" aria-hidden="true">{i+1}</span><div><h3>{<LinkedText block={block} field={`/items/${i}/title`}/>}</h3><p>{<LinkedText block={block} field={`/items/${i}/text`}/>}</p></div></li>)}</ol></div>{block.actions !== undefined && <BlockActions block={block} context={{ sourcePath: page.path }}/>}</Section>;
    else if(block.type === "B21") content=<Section id="coverage"><div className="split"><div><p className="eyebrow">{block.eyebrow}</p><h2>{block.title}</h2></div><div><LinkedParagraphs block={block}/><EvidenceBlock block={block} context={page}/><EditorialBlock block={block}/>{actions(<ButtonLink href="/get-a-free-quote">Discuss My Location</ButtonLink>)}</div></div></Section>;
    else if(block.type === "B17") content=<Section id="about" className="green"><div className="split"><div><p className="eyebrow">{block.eyebrow}</p><h2>{block.title}</h2></div><div><p className="intro-copy">{<LinkedText block={block} field="/body"/>}</p>{actions(<div className="actions"><ButtonLink href="/get-a-free-quote">Get a Free Quote</ButtonLink><ButtonLink href={site.phoneHref} variant="secondary">Call {site.phone}</ButtonLink></div>)}</div></div></Section>;
    else return null;
    return <EditorSection key={`${block.id}-${index}`} editor={editor} slot={editor?.slots[index] || ""} pageId={page.id} title={block.title} pinned={["B01","B17"].includes(block.type)}>{content}</EditorSection>;
  })}</>;
}
