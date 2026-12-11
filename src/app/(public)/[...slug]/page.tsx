import { notFound } from "next/navigation";
import { ComposedServicePage } from "@/components/content/block-renderer";
import { getPublishedPageByPath } from "@/lib/blocks/public";
import { getServices } from "@/lib/content";
import { CatalogueServicePage } from "@/components/content/service-page";
import { canonicalPath } from "@/lib/canonical-url";
type Props = { params: Promise<{ slug: string[] }> };
// Resolve publication before sending headers so unpublished URLs return HTTP 404.
export const instant = false;
async function contentAt(params: Props["params"]) {
  const { slug } = await params;
  const path = "/" + slug.join("/");
  const content = await getPublishedPageByPath(path);
  if (content) return { composition: content };
  const service = slug.length === 2 && slug[0] === "services" ? (await getServices()).find(item => canonicalPath("/services/" + item.slug) === canonicalPath(path)) : undefined;
  if (!service) notFound();
  return { service };
}
export async function generateMetadata({ params }: Props) {
  const content = await contentAt(params);
  if (content.composition?.page.article?.handoff) {
    const { title, description } = content.composition.page;
    return { title: { absolute: title }, description };
  }
  return content.composition ? { title: content.composition.page.title, description: content.composition.page.description } : { title: content.service!.name, description: content.service!.summary };
}
export default async function Page({ params }: Props) {
  const content = await contentAt(params);
  if (content.composition) return <ComposedServicePage {...content.composition} />;
  return <CatalogueServicePage service={content.service!}/>;
}
