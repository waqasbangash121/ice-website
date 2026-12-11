import {ArticleResultsBlock} from "./article-results-block";
import {AuthoredBlock} from "./authored-block";
import {MediaSlots} from "./media-slots";
import {OrganisationBlock}from "./organisation-block";
import {isEvidenceType} from "@/lib/blocks/evidence";
import {EvidenceBlock,PrivateEvidencePreview}from "./evidence-block";
import {PolicyBlock}from "./policy-block";
import {LinkedText,RichDocument} from "./rich-content";
import { ScopeBlock } from "./scope-block";
import type { ScopeSources } from "@/lib/blocks/scope";
import { BlockActions } from "./block-actions";
import { StructuredBlock } from "./structured-block";
import { blockSectionId } from "@/lib/blocks/structured";
import type { ReactNode } from "react";
import Link from "@/components/ui/public-link";
import type { BlockContent, PageComposition } from "@/lib/blocks/schema";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { QuoteLink } from "@/components/quote/quote-link";
import { Container, PageIntro, Section } from "@/components/ui/primitives";
import { type ArticleCard } from "./article-results";
import { ArticleData, FaqData } from "./structured-data";
import { validDate } from "@/lib/blocks/editorial";

export function EditorialBlock({ block }: { block: BlockContent }) {
  return <><OrganisationBlock block={block}/><PolicyBlock block={block}/>
    {block.richBody && <RichDocument body={block.richBody}/>}
    {block.sections?.map((section, sectionIndex) => {
      const Heading = block.title ? "h3" : "h2";
      const List = section.list?.ordered ? "ol" : "ul";
      const prefix = "/sections/" + sectionIndex;
      const paragraphs = section.paragraphs.map((_, i) =>
        <p key={i}><LinkedText block={block} field={prefix + "/paragraphs/" + i}/></p>);
      const at = section.list?.afterParagraphs ?? paragraphs.length;
      return <section id={section.id} key={section.id} className="editorial-section">
        <Heading><LinkedText block={block} field={prefix + "/heading"}/></Heading>
        {paragraphs.slice(0, at)}
        {section.list?.items.length ? <List>{section.list.items.map((_, i) =>
          <li key={i}><LinkedText block={block} field={prefix + "/list/items/" + i}/></li>)}</List> : null}
        {paragraphs.slice(at)}
        {section.links?.map(link => <p key={link.href}><Link href={link.href}>{link.label}</Link></p>)}
      </section>;
    })}
    {block.type === "B23" && block.authorReview && <dl className="editorial-byline"><dt>Written by</dt><dd>{block.authorReview.author || "Author pending"}{block.authorReview.authorRole && ` — ${block.authorReview.authorRole}`}</dd><dt>Reviewed by</dt><dd>{block.authorReview.reviewer || "Review pending"}{block.authorReview.reviewerRole && ` — ${block.authorReview.reviewerRole}`}</dd>{block.authorReview.reviewedOn && <><dt>Reviewed</dt><dd><time dateTime={block.authorReview.reviewedOn}>{block.authorReview.reviewedOn}</time></dd></>}</dl>}
    {block.type === "B24" && <ol className="editorial-sources">{block.sources?.map(source => <li key={source.id}><a href={source.url} rel="noopener noreferrer">{source.title}</a><p>{source.publisher}{source.retrievedOn && ` · Retrieved ${source.retrievedOn}`}</p><p>{source.applicability}</p>{source.claims.length > 0 && <ul>{source.claims.map((claim, i) => <li key={i}>{claim}</li>)}</ul>}</li>)}</ol>}
  </>;
}
export function EditorialPage({ draftPreview = false, publicSeo = false, scopeSources = {}, page, blocks, articles = [], publicPaths = [], wrapBlock }: { draftPreview?:boolean; publicSeo?: boolean; scopeSources?: ScopeSources; page: PageComposition; blocks: BlockContent[]; articles?: ArticleCard[]; publicPaths?: string[]; wrapBlock?: (block: BlockContent, index: number, content: ReactNode) => ReactNode }) {
  if (page.article?.handoff) {
    const { handoff, publishedOn, updatedOn } = page.article;
    const body = blocks.find(block => block.type === "B21" && block.richBody);
    const verifiedDates = validDate(publishedOn) && validDate(updatedOn) && publishedOn <= updatedOn;
    const seo = publicSeo && !draftPreview && verifiedDates;
    const content = body?.richBody && <Section id="block-b21"><RichDocument body={body.richBody}/>
      <div className="editorial-byline"><p>Written by {handoff.author} — {handoff.authorRole}</p>
        {verifiedDates && <p>Published <time dateTime={publishedOn}>{publishedOn}</time> · Updated <time dateTime={updatedOn}>{updatedOn}</time></p>}
      </div>
    </Section>;
    return <article className="editorial-page" data-content-id={page.id}>
      {seo && <ArticleData page={page} intro={body} author={body?.authorReview}/>}
      <Container><Breadcrumbs seoPath={publicSeo && !draftPreview ? page.path : undefined} items={[{ label: "Blog", href: "/blog" }, { label: handoff.title }]}/></Container>
      {body && wrapBlock ? wrapBlock(body, blocks.indexOf(body), content) : content}
    </article>;
  }
  const kind = page.article?.kind || (page.template === "A11" ? "blog" : "guide");
  const intro = blocks.find(block => block.type === "B01");
  const author = blocks.find(block => block.type === "B23")?.authorReview;
  return <article className="editorial-page" data-content-id={page.id}>
    {publicSeo && <><ArticleData page={page} intro={intro} author={author}/><FaqData blocks={blocks} services={[]}/></>}
    <Container><Breadcrumbs seoPath={publicSeo ? page.path : undefined} items={[{ label: kind === "guide" ? "Guides" : "Blog", href: kind === "guide" ? "/guides" : "/blog" }, { label: page.title }]}/></Container>
    {blocks.map((block, index) => { const content = block.type === "B01" ? <Section key={block.id} className="tinted"><PageIntro eyebrow={block.eyebrow} title={block.title}><p>{<LinkedText block={block} field="/body"/>}</p><BlockActions block={block} context={{ serviceId: page.serviceId, sourcePath: page.path }}/></PageIntro><MediaSlots block={block} slot="hero" preview={draftPreview}/>{page.article?.publishedOn && <p>Published <time dateTime={page.article.publishedOn}>{page.article.publishedOn}</time> · Updated <time dateTime={page.article.updatedOn}>{page.article.updatedOn}</time></p>}</Section> : <Section key={block.id} id={blockSectionId(blocks, index)} className={block.type === "B17" ? "green" : undefined}>{block.title && <h2>{block.title}</h2>}{block.body && <p className="block-copy">{<LinkedText block={block} field="/body"/>}</p>}{block.type === "B23" && block.note && <p className="block-copy">{block.note}</p>}<MediaSlots block={block} preview={draftPreview}/>{block.type!=="B26"&&<AuthoredBlock block={block} preview={draftPreview}/>}{draftPreview&&isEvidenceType(block.type)?<PrivateEvidencePreview block={block}/>:<EvidenceBlock block={block} context={page}/>}<EditorialBlock block={block}/>{!block.authored&&<StructuredBlock block={block} blocks={blocks} publicPaths={publicPaths} path={page.path}/>}<ScopeBlock block={block} sources={scopeSources} serviceId={page.serviceId} preview={draftPreview}/>{block.type === "B15" && !block.authored && <div className="faq-list">{block.items.map((item, i) => <details key={i}><summary>{<LinkedText block={block} field={`/items/${i}/title`}/>}</summary><p>{<LinkedText block={block} field={`/items/${i}/text`}/>}</p></details>)}</div>}{block.type === "B02" && block.items.map((item, i) => <div key={i}><h3>{<LinkedText block={block} field={`/items/${i}/title`}/>}</h3><p>{<LinkedText block={block} field={`/items/${i}/text`}/>}</p></div>)}{block.type === "B26" && <ArticleResultsBlock block={block} filters={blocks.find(b=>b.type==="B25")} articles={articles} kind={kind} serviceId={page.serviceId} preview={draftPreview}/>}{!block.authored && !["B05", "B27", "B36", "B38"].includes(block.type) && <ul className="block-links">{block.links.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link>{link.summary&&<p className="block-copy">{link.summary}</p>}</li>)}</ul>}<BlockActions block={block} context={{ serviceId: page.serviceId, sourcePath: page.path }}/>{block.type === "B17" && block.actions === undefined && <QuoteLink serviceId={page.serviceId} sourcePath={page.path}/> }</Section>; return wrapBlock ? wrapBlock(block, index, content) : content; })}
  </article>;
}
