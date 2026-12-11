import { ComposedServicePage } from "@/components/content/block-renderer";
import { getPublishedPage } from "@/lib/blocks/public";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { QuoteLink } from "@/components/quote/quote-link";
import { Container, PageIntro, Section } from "@/components/ui/primitives";
import type { Service } from "@/types/content";
import { ServiceData } from "./structured-data";

export function CatalogueServicePage({ service }: { service: Service }) {
  return <>
    <ServiceData service={service}/>
    <Container>
      <Breadcrumbs seoPath={"/services/" + service.slug} items={[{ label: "Services", href: "/services" }, { label: service.name }]}/>
      <PageIntro eyebrow={service.category} title={service.name}><p>{service.summary}</p></PageIntro>
    </Container>
    <Section><QuoteLink serviceId={service.id} sourcePath="/services">Get a Free Quote</QuoteLink></Section>
  </>;
}

export async function EndOfLeasePage({ local = false }: { local?: boolean }) {
  return <ComposedServicePage {...await getPublishedPage(local ? "lease-sydney" : "lease-national")} />;
}
