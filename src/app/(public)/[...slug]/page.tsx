import { notFound } from "next/navigation";
import { ComposedServicePage } from "@/components/content/block-renderer";
import { getPublishedPageByPath } from "@/lib/blocks/public";
import { getServices } from "@/lib/content";
import { Container, PageIntro, Section } from "@/components/ui/primitives";
import { QuoteLink } from "@/components/quote/quote-link";
type Props = { params: Promise<{ slug: string[] }> };
// Resolve publication before sending headers so unpublished URLs return HTTP 404.
export const instant = false;
async function contentAt(params: Props["params"]) {
  const { slug } = await params;
  const content = await getPublishedPageByPath("/" + slug.join("/"));
  if (content) return { composition: content };
  const service = slug.length === 2 && slug[0] === "services" ? (await getServices()).find(item => item.slug === slug[1]) : undefined;
  if (!service) notFound();
  return { service };
}
export async function generateMetadata({ params }: Props) {
  const content = await contentAt(params);
  return content.composition ? { title: content.composition.page.title, description: content.composition.page.description } : { title: content.service!.name, description: content.service!.summary };
}
export default async function Page({ params }: Props) {
  const content = await contentAt(params);
  if (content.composition) return <ComposedServicePage {...content.composition} />;
  const service = content.service!;
  return <><Container><PageIntro eyebrow={service.category} title={service.name}><p>{service.summary}</p></PageIntro></Container><Section><QuoteLink serviceId={service.id} sourcePath="/services">Get a Free Quote</QuoteLink></Section></>;
}
