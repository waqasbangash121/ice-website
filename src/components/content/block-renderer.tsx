import {PriceEstimator} from "./price-estimator";
import {recoveryDocument} from "@/lib/recovery-html";
import {EvidenceResults} from "./evidence-results";
import {ArticleResultsBlock} from "./article-results-block";
import {AuthoredBlock} from "./authored-block";
import {MediaSlots} from "./media-slots";
import { QuoteForm } from "@/components/quote/quote-form";
import { quoteCompositionCopy, isQuoteBlock } from "@/lib/blocks/quote-composition";
import {EvidenceBlock,PrivateEvidencePreview}from "./evidence-block";
import {isEvidenceType,visibleEvidence}from "@/lib/blocks/evidence";
import {LinkedText,LinkedParagraphs} from "./rich-content";
import { EditorialListing } from "./editorial-listing";
import { LocationPage } from "./location-page";
import { ServicesDirectory } from "./services-directory";
import { ServiceCatalogue } from "./service-catalogue";
import { BlockActions } from "./block-actions";
import { ReportProblemForm } from "./report-problem-form";
import { reportFormId, reportProblemPath } from "@/lib/report-problem";
import { canonicalPath } from "@/lib/canonical-url";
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
import { Fragment, type ReactNode } from "react";
import { builderDragType, readBuilderDrag, type BuilderCommand } from "@/lib/blocks/builder-model";
import { BuilderIcon } from "@/components/admin/builder-icon";
import { EditorialBlock, EditorialPage } from "./editorial-page";
import type { ArticleCard } from "./article-results";
import { FaqData, ServiceData } from "./structured-data";
import { SitemapLinks } from "./sitemap-links";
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
type CompositionProps = { quoteJourney?: ReactNode; draftPreview?: boolean; scopeSources?: ScopeSources; locationLabel?: string; page: PageComposition; blocks: BlockContent[]; editor?: CanvasEditor; services?: Service[]; articles?: ArticleCard[]; contentStamp?: string; family?: string; publicPaths?: string[]; publicSeo?: boolean; sitemap?: { path: string; title: string }[] };
export function ComposedServicePage(props: CompositionProps) { return props.contentStamp && !props.editor ? <div data-content-stamp={props.contentStamp}><CompositionContents {...props}/></div> : <CompositionContents {...props}/>; }
function CompositionContents({ quoteJourney, page, blocks: inputBlocks, editor, services = [], articles = [], family = page.template, publicPaths = [], locationLabel, scopeSources = {}, draftPreview = false, publicSeo = false, sitemap }: CompositionProps) {
  const seo = publicSeo && !draftPreview && !editor;
  const eligible=editor||draftPreview?inputBlocks:inputBlocks.filter(block=>(!isEvidenceType(block.type)||visibleEvidence(block.type,block.evidence,page).length>0)&&(block.type!=="B19" || resolveChecklist(block,scopeSources,page.serviceId)) && (!block.scope || block.scope.serviceId===page.serviceId));
  const blocks=editor||draftPreview?eligible:eligible.filter(block=>block.type!=="B25"||eligible.some(b=>b.type==="B26"||["B11","B13","B14"].includes(b.type)));
  const completeLayout = !!quoteJourney || blocks.some(block => block.authored || block.mediaSlots || block.contents || (block.type === "B25" && block.listing));
  const quotePreview = draftPreview && page.path.replace(/\/$/, "") === "/get-a-free-quote";
  // The supplied reporting fragment is available in staff preview while delivery is disabled.
  const reportFacts = draftPreview && family === "A18" && canonicalPath(page.path) === reportProblemPath
    ? blocks.find(block => block.type === "B02")
    : undefined;
  if (!completeLayout && /^(guides-index|blog-index)/.test(page.id)) return <EditorialListing publicSeo={seo} services={services} page={page} blocks={blocks} articles={articles} wrap={editor ? (block,index,content) => <EditorSection editor={editor} slot={editor.slots[index] || ""} pageId={page.id} title={block.title} pinned={block.type==="B01"}>{content}</EditorSection> : undefined}/>;
  if ((page.article || ["A09", "A10", "A11", "A12"].includes(family))) return <EditorialPage publicSeo={seo} draftPreview={draftPreview} scopeSources={scopeSources} publicPaths={publicPaths} page={{ ...page, template: family }} blocks={blocks} articles={articles} wrapBlock={editor ? (block, index, content) => <EditorSection key={`${block.id}-${index}`} editor={editor} slot={editor.slots[index] || ""} pageId={page.id} title={block.title} pinned={["B01", "B17"].includes(block.type)}>{content}</EditorSection> : undefined}/>;
  if (!completeLayout && ["locations-directory", "locations-nsw", "locations-sydney"].includes(page.id)) return <LocationPage publicSeo={seo} publicPaths={seo ? publicPaths : undefined} page={page} blocks={blocks} services={services} locationLabel={locationLabel} wrap={editor ? (block,index,content) => <EditorSection editor={editor} slot={editor.slots[index] || ""} pageId={page.id} title={block.title} pinned={["B01","B17"].includes(block.type)}>{content}</EditorSection> : undefined}/>;
  if (!completeLayout && family !== "A02" && page.id === "services-directory" && page.path === "/services") return <ServicesDirectory publicSeo={seo} page={page} blocks={blocks} services={services} wrap={editor ? (block,index,content) => <EditorSection editor={editor} slot={editor.slots[index] || ""} pageId={page.id} title={block.title} pinned={block.type === "B01"}>{content}</EditorSection> : undefined}/>;
  if (!completeLayout && page.id === "homepage" && page.path === "/") return <HomepageComposition draftPreview={draftPreview} page={page} blocks={blocks} editor={editor} services={services}/>;
  const proofFilters=!draftPreview&&!blocks.some(b=>b.type==="B26")?blocks.find(b=>b.type==="B25"):undefined;
  const local = Boolean(page.localityId);
  const lease = page.serviceId === "end-of-lease-cleaning";
  const quoteLabel = lease ? "Get My End-of-Lease Quote" : "Get a Free Quote";
  const context = { serviceId: page.serviceId, location: local ? sydneyLabel : undefined, sourcePath: page.path };
  const service = seo && ["A03", "A06"].includes(family) ? services.find(item => item.id === page.serviceId) : undefined;
  return <>
    {seo && <FaqData blocks={blocks} services={services}/>}
    {service && <ServiceData page={page} service={service} heading={blocks.find(block => block.type === "B01")?.title} locality={family === "A06" ? locationLabel : undefined}/>}
    <div className="tinted"><Container><Breadcrumbs seoPath={seo ? page.path : undefined} items={page.breadcrumbParents ? [...page.breadcrumbParents, {label:page.breadcrumbLabel||page.title}] : lease ? local ? [{ label: "Locations", href: "/locations" }, { label: "New South Wales", href: "/locations/nsw" }, { label: "Sydney", href: "/locations/nsw/suburbs/sydney" }, { label: page.title }] : [{ label: "Services", href: "/services" }, { label: page.title }] : [{ label: page.title }]} /></Container></div>{blocks.map((block, position) => {

    if(draftPreview&&block.type==="B39")return <EditorSection key={block.id} editor={editor} slot={editor?.slots[position]||""} pageId={page.id} title={block.title} pinned={false}><iframe title="Private not-found recovery preview" sandbox="" srcDoc={recoveryDocument(block.recovery)} style={{width:"100%",minHeight:650,border:0}}/></EditorSection>;
    if (isQuoteBlock(block.type)) {
      if ((!quotePreview && !quoteJourney) || block.type !== "B33" || blocks.find(item => item.type === "B33") !== block) return null;
      return <EditorSection key={block.id} editor={editor} slot={editor?.slots[position] || ""} pageId={page.id} title={block.title} pinned={false}><Section id={blockSectionId(blocks, position)}>{quoteJourney || <QuoteForm preview services={services} sourcePath="/get-a-free-quote" copy={quoteCompositionCopy(page, blocks)} />}</Section></EditorSection>;
    }
    if(proofFilters&&["B11","B13","B14"].includes(block.type))return null;
    const sectionId = blockSectionId(blocks, position);
    if (block.type === "B01") return <EditorSection key={`${block.id}-${position}`} editor={editor} slot={editor?.slots[position] || ""} pageId={page.id} title={block.title} pinned><Section className="tinted"><PageIntro eyebrow={block.eyebrow} title={block.title}><p>{<LinkedText block={block} field="/body"/>}</p>{block.actions !== undefined ? <BlockActions block={block} context={context}/> : page.serviceId && <div className="actions"><QuoteLink {...context}>{quoteLabel}</QuoteLink>{blocks.some((item) => item.type === "B06") && <Link href="#scope">Discuss the Scope</Link>}</div>}</PageIntro><MediaSlots block={block} slot="hero" preview={draftPreview}/></Section></EditorSection>;
    const content = <EditorSection key={`${block.id}-${position}`} editor={editor} slot={editor?.slots[position] || ""} pageId={page.id} title={block.title} pinned={block.type === "B17"}><Section id={sectionId} className={["B07", "B15"].includes(block.type) ? "tinted" : block.type === "B17" ? "green" : undefined}>
      {block.eyebrow && <p className="eyebrow">{block.eyebrow}</p>}{block.title && <h2>{block.title}</h2>}{block.body && <p className="intro-copy block-copy">{<LinkedText block={block} field="/body"/>}</p>}
      {block.type==="B25"&&proofFilters&&<EvidenceResults blocks={blocks} filters={proofFilters} context={page}/>}<MediaSlots block={block} preview={draftPreview}/>
      {block.type === "B38" && seo && sitemap ? <SitemapLinks block={block} entries={sitemap}/> : block.type !== "B26" && <AuthoredBlock block={block} services={services} preview={draftPreview}/>}
      {block.note&&<p className="block-copy">{block.note}</p>}
      {block.type === "B03" && !block.authored && <ServiceCatalogue services={services} settings={block.serviceCards} mediaBlock={block} preview={draftPreview} publicPaths={seo ? publicPaths : undefined}/> }
      {block.type==="B09"&&block.estimator&&lease&&<PriceEstimator inlineLinks={block.inlineLinks} handoffDisabled={!!editor} copy={block.estimator} sourcePath={page.path} location={context.location}/>}
      {block.type === "B26" && <ArticleResultsBlock block={block} filters={blocks.find(b=>b.type==="B25")} articles={articles} kind={page.article?.kind|| (page.path.startsWith("/blog")?"blog":"guide")} serviceId={page.listingServiceId||page.serviceId} preview={draftPreview}/>}{block.type === "B04" && <LocationFinder checker={block.checker} serviceId={page.serviceId} publicPaths={publicPaths} content={block.finder} sourcePath={page.path}/>}
      {draftPreview&&isEvidenceType(block.type)?<PrivateEvidencePreview block={block}/>:<EvidenceBlock block={block} context={page}/>}<EditorialBlock block={block}/>{!block.authored && !(block.type === "B38" && seo && sitemap) && <StructuredBlock block={block} blocks={blocks} publicPaths={publicPaths} path={page.path}/>}
      <ScopeBlock block={block} sources={scopeSources} serviceId={page.serviceId} preview={!!editor||draftPreview}/>
      {block.type === "B15" && !block.authored ? <div className="faq-list">{block.items.map((item, index) => <details key={index}><summary>{<LinkedText block={block} field={`/items/${index}/title`}/>}</summary><p>{<LinkedText block={block} field={`/items/${index}/text`}/>}</p></details>)}</div>
        : block.type === "B10" ? <ol className="steps">{block.items.map((item, index) => <li key={index}><span className="step-number" aria-hidden="true">{index + 1}</span><div><h3>{<LinkedText block={block} field={`/items/${index}/title`}/>}</h3><p>{<LinkedText block={block} field={`/items/${index}/text`}/>}</p></div></li>)}</ol>
        : !block.scope && block.items.length > 0 && <div className="service-grid">{block.items.map((item, index) => {
          const original = block.type === "B06" ? endOfLeaseContent.scopeTopics.find((topic) => topic.title === item.title) : undefined;
          return <article className="service-card" key={index}>{original && "icon" in original && <Image src={original.icon} alt="" width={64} height={64} className="scope-icon" />}<h3>{<LinkedText block={block} field={`/items/${index}/title`}/>}</h3><p className="block-copy">{<LinkedText block={block} field={`/items/${index}/text`}/>}</p></article>;
        })}</div>}
      {!["B05", "B27", "B36", "B38"].includes(block.type) && !block.authored && block.links.length > 0 && <ul className="block-links">{block.links.map((link) => <li key={link.href}><Link href={link.href}>{link.label}</Link>{link.summary&&<p className="block-copy">{link.summary}</p>}</li>)}</ul>}
      {block.actions !== undefined && <BlockActions block={block} context={context}/>}{block.type === "B17" && block.actions === undefined && <div className="actions"><QuoteLink {...context}>{quoteLabel}</QuoteLink><a href={site.phoneHref}>Call {site.phone}</a></div>}
    </Section></EditorSection>;
    return block === reportFacts ? <Fragment key={`${block.id}-${position}`}>
      {content}
      <Section id={reportFormId}><ReportProblemForm showSuggestedReasons /></Section>
    </Fragment> : content;
  })}</>;
}


function HomepageComposition({ draftPreview=false, page, blocks, editor, services }: { draftPreview?:boolean; page: PageComposition; blocks: BlockContent[]; editor?: CanvasEditor; services: Service[] }) {
  return <>{blocks.map((block,index)=>{
    let content: ReactNode;
    const actions = (fallback: ReactNode) => block.actions === undefined ? fallback : <BlockActions block={block} context={{ sourcePath: page.path }}/>;
    const media = block.media === undefined ? { src: "/images/cleaning-kitchen.jpg", alt: "Person holding cleaning tools in a kitchen", caption: "Cleaning Around Your Needs", description: "Home, moving and specialist services." } : block.media;
    if(block.type === "B01") {
      const split=block.title.indexOf(". ");
      content=<section className="hero"><Container className="hero-grid"><div><p className="eyebrow">{block.eyebrow}</p><h1>{split<0 ? block.title : <>{block.title.slice(0,split+1)}<span>{block.title.slice(split+2)}</span></>}</h1><p className="intro-copy">{<LinkedText block={block} field="/body"/>}</p>{actions(<div className="actions"><ButtonLink href="/get-a-free-quote">Get a Free Quote</ButtonLink><ButtonLink href="/services" variant="secondary">Explore Our Services</ButtonLink></div>)}<p className="hero-note">{block.note ?? "Tell us what you need. Our team confirms the scope, price and availability before booking."}</p></div>{media && <figure className="hero-photo"><Image unoptimized={media.src.startsWith("/api/media/")} src={media.src} alt={media.alt} width={1000} height={667} sizes="(max-width: 900px) 100vw, 45vw" priority/>{(media.caption || media.description) && <figcaption><strong>{media.caption}</strong><span>{media.description}</span></figcaption>}</figure>}</Container></section>;
    } else if(block.type === "B03") content=<Section id="services"><div className="section-heading"><div><p className="eyebrow">{block.eyebrow}</p><h2>{block.title}</h2></div><p>{<LinkedText block={block} field="/body"/>}</p></div><ServiceCatalogue services={services} settings={block.serviceCards}/>{actions(<div className="actions"><ButtonLink href="/services" variant="secondary">View All Cleaning Services</ButtonLink></div>)}</Section>;
    else if(block.type === "B10") content=<Section id="how-it-works" className="tinted"><div className="split"><div><p className="eyebrow">{block.eyebrow}</p><h2>{block.title}</h2><p className="intro-copy">{<LinkedText block={block} field="/body"/>}</p></div><ol className="steps">{block.items.map((item,i)=><li key={i}><span className="step-number" aria-hidden="true">{i+1}</span><div><h3>{<LinkedText block={block} field={`/items/${i}/title`}/>}</h3><p>{<LinkedText block={block} field={`/items/${i}/text`}/>}</p></div></li>)}</ol></div>{block.actions !== undefined && <BlockActions block={block} context={{ sourcePath: page.path }}/>}</Section>;
    else if(block.type === "B21") content=<Section id="coverage"><div className="split"><div><p className="eyebrow">{block.eyebrow}</p><h2>{block.title}</h2></div><div><LinkedParagraphs block={block}/>{draftPreview&&isEvidenceType(block.type)?<PrivateEvidencePreview block={block}/>:<EvidenceBlock block={block} context={page}/>}<EditorialBlock block={block}/>{actions(<ButtonLink href="/get-a-free-quote">Discuss My Location</ButtonLink>)}</div></div></Section>;
    else if(block.type === "B17") content=<Section id="about" className="green"><div className="split"><div><p className="eyebrow">{block.eyebrow}</p><h2>{block.title}</h2></div><div><p className="intro-copy">{<LinkedText block={block} field="/body"/>}</p>{actions(<div className="actions"><ButtonLink href="/get-a-free-quote">Get a Free Quote</ButtonLink><ButtonLink href={site.phoneHref} variant="secondary">Call {site.phone}</ButtonLink></div>)}</div></div></Section>;
    else return null;
    return <EditorSection key={`${block.id}-${index}`} editor={editor} slot={editor?.slots[index] || ""} pageId={page.id} title={block.title} pinned={["B01","B17"].includes(block.type)}>{content}</EditorSection>;
  })}</>;
}
