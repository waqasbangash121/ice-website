import {LinkedText} from "./rich-content";
import type { ReactNode } from "react";
import type { BlockContent, PageComposition } from "@/lib/blocks/schema";
import type { Service } from "@/types/content";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container, PageIntro, Section } from "@/components/ui/primitives";
import { BlockActions } from "./block-actions";
import { ServiceCatalogue } from "./service-catalogue";
export function ServicesDirectory({ page, blocks, services, publicSeo, wrap }: { page: PageComposition; blocks: BlockContent[]; services: Service[]; publicSeo?: boolean; wrap?: (block: BlockContent,index: number,content: ReactNode) => ReactNode }) {
  return <><Container><Breadcrumbs seoPath={publicSeo ? page.path : undefined} items={[{ label: page.breadcrumbLabel ?? "Services" }]}/></Container>{blocks.map((block,index) => {
    const content = block.type === "B01" ? <Container><PageIntro eyebrow={block.eyebrow} title={block.title}><p>{<LinkedText block={block} field="/body"/>}</p><BlockActions block={block} context={{ sourcePath: page.path }}/></PageIntro></Container> : block.type === "B03" ? <Section className="tinted">{block.serviceCards?.showHeading && <><p className="eyebrow">{block.eyebrow}</p><h2>{block.title}</h2><p>{<LinkedText block={block} field="/body"/>}</p></>}<ServiceCatalogue services={services} settings={block.serviceCards} directory/><BlockActions block={block} context={{ sourcePath: page.path }}/></Section> : null;
    return <div key={block.id}>{wrap ? wrap(block,index,content) : content}</div>;
  })}</>;
}
