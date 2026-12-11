import {LinkedText} from "./rich-content";
import type { Service } from "@/types/content";
import type { ReactNode } from "react";
import Link from "@/components/ui/public-link";
import type { BlockContent,PageComposition } from "@/lib/blocks/schema";
import { Container,PageIntro,Section } from "@/components/ui/primitives";
import { ArticleResults,type ArticleCard } from "./article-results";
import { BlockActions } from "./block-actions";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
export function EditorialListing({page,blocks,articles,services,publicSeo,wrap}:{page:PageComposition;blocks:BlockContent[];articles:ArticleCard[];services:Service[];publicSeo?:boolean;wrap?:(block:BlockContent,index:number,content:ReactNode)=>ReactNode}) {
 const kind=page.path==="/blog"?"blog":"guide";
 return <>{publicSeo && <Container><Breadcrumbs seoPath={page.path} items={[...(page.breadcrumbParents??[]), { label: page.breadcrumbLabel || page.title }]}/></Container>}{blocks.map((block,index)=>{const content=block.type==="B01"?<Container><PageIntro eyebrow={block.eyebrow} title={block.title}><p>{<LinkedText block={block} field="/body"/>}</p><BlockActions block={block} context={{sourcePath:page.path,serviceId:page.listingServiceId??page.serviceId}}/></PageIntro></Container>:<Section>{block.type==="B26"?<ArticleResults articles={articles} kind={kind} serviceId={page.listingServiceId??page.serviceId} copy={block.listing} serviceNames={Object.fromEntries(services.map(service=>[service.id,service.name]))}/>:<ul className="block-links">{block.links.map((link,i)=><li key={i}><Link href={link.href}>{link.label}</Link></li>)}</ul>}<BlockActions block={block} context={{sourcePath:page.path,serviceId:page.listingServiceId??page.serviceId}}/></Section>;return <div key={block.id}>{wrap?wrap(block,index,content):content}</div>;})}</>;
}
