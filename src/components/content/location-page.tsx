import {RichDocument,LinkedText,LinkedParagraphs} from "./rich-content";
import type { ReactNode } from "react";
import Link from "@/components/ui/public-link";
import type { BlockContent,PageComposition } from "@/lib/blocks/schema";
import { blockSectionId } from "@/lib/blocks/structured";
import type { Service } from "@/types/content";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container,PageIntro,Section } from "@/components/ui/primitives";
import { LocationFinder } from "./location-finder";
import { BlockActions } from "./block-actions";
import { ServiceCatalogue } from "./service-catalogue";
import { quoteHref } from "@/components/quote/quote-link";
export function LocationPage({page,blocks,services,locationLabel,publicSeo,publicPaths,wrap}:{page:PageComposition;blocks:BlockContent[];services:Service[];locationLabel?:string;publicSeo?:boolean;publicPaths?:string[];wrap?:(block:BlockContent,index:number,content:ReactNode)=>ReactNode}) {
  const context={location:locationLabel,sourcePath:page.path};
  return <><Container><Breadcrumbs seoPath={publicSeo ? page.path : undefined} items={[...(page.breadcrumbParents??[]),{label:page.breadcrumbLabel||page.title}]}/></Container>{blocks.map((block,index)=>{
    const paragraphs = <LinkedParagraphs block={block}/>;
    const content=block.type==="B01"?<div className={page.localityId?"tinted":undefined}><Container><PageIntro eyebrow={block.eyebrow} title={block.title}>{paragraphs}<BlockActions block={block} context={context}/></PageIntro></Container></div>:<Section id={block.type === "B04" ? blockSectionId(blocks, index) : undefined} className={block.type==="B04"||page.id==="locations-nsw"?"tinted":block.type==="B17"?"green":undefined}>
      {block.type==="B04"?<div className="split"><div><h2>{block.title}</h2>{paragraphs}</div><LocationFinder checker={block.checker} content={block.finder} sourcePath={page.path}/></div>:<>{block.eyebrow&&<p className="eyebrow">{block.eyebrow}</p>}{block.id!=="nsw-pathways"&&<h2>{block.title}</h2>}{paragraphs}
      {block.type==="B03"&&<ServiceCatalogue services={services} settings={block.serviceCards} locationLabel={locationLabel} sourcePath={page.path} publicPaths={publicPaths}/>}
      {block.richBody&&<RichDocument body={block.richBody}/>}
      {block.sections&&<div className={page.id==="locations-nsw"?"split":"service-grid"}>{block.sections.map((section,sectionIndex)=><article className={page.id==="locations-nsw"?undefined:"service-card"} key={section.id}><h3><LinkedText block={block} field={`/sections/${sectionIndex}/heading`}/></h3>{section.paragraphs.map((text,i)=><p key={i}><LinkedText block={block} field={`/sections/${sectionIndex}/paragraphs/${i}`}/></p>)}{section.links?.map((link,i)=><p key={i}><Link href={link.href==="/get-a-free-quote"?quoteHref(context):link.href}>{link.label}</Link></p>)}</article>)}</div>}
      <BlockActions block={block} context={context}/></>}
    </Section>;
    return <div key={block.id}>{wrap?wrap(block,index,content):content}</div>;
  })}</>;
}
