export const instant = false;
import { notFound } from "next/navigation";
import { getPublishedPageByPath } from "@/lib/blocks/public";
import { ComposedServicePage } from "@/components/content/block-renderer";
async function homepage() {
  const content = await getPublishedPageByPath("/");
  if (!content) notFound();
  return content;
}
export async function generateMetadata() {
  const { page } = await homepage();
  return { title: { absolute: page.title }, description: page.description };
}
export default async function Home() { return <ComposedServicePage {...await homepage()}/>; }
