import { notFound } from "next/navigation";
import { ComposedServicePage } from "@/components/content/block-renderer";
import { CatalogueServicePage } from "@/components/content/service-page";
import { getPublishedPageByPath } from "@/lib/blocks/public";
import { getServices } from "@/lib/content";
export const instant = false;
async function contentAt() {
  const composition = await getPublishedPageByPath("/services/end-of-lease-cleaning");
  if (composition) return { composition };
  const service = (await getServices()).find(service => service.slug === "end-of-lease-cleaning");
  if (!service) notFound();
  return { service };
}
export async function generateMetadata() {
  const content = await contentAt();
  return content.composition ? { title: content.composition.page.title, description: content.composition.page.description } : { title: content.service.name, description: content.service.summary };
}
export default async function Page() {
  const content = await contentAt();
  return content.composition ? <ComposedServicePage {...content.composition}/> : <CatalogueServicePage service={content.service}/>;
}
