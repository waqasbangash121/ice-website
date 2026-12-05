export const instant = false;
import { notFound } from "next/navigation";
import { getPublishedPageByPath } from "@/lib/blocks/public";
import { ComposedServicePage } from "@/components/content/block-renderer";
async function directory() {
  const content = await getPublishedPageByPath("/services");
  if (!content) notFound();
  return content;
}
export async function generateMetadata() { const { page } = await directory(); return { title: page.title, description: page.description }; }
export default async function ServicesPage() { return <ComposedServicePage {...await directory()}/>; }
