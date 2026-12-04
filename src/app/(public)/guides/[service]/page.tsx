import { notFound } from "next/navigation";
import { EditorialIndex } from "@/components/content/editorial-index";
import { getServices } from "@/lib/content";
import { getPublishedPageByPath } from "@/lib/blocks/public";
import { ComposedServicePage } from "@/components/content/block-renderer";
export const instant = false;
export async function generateMetadata({ params }: { params: Promise<{ service: string }> }) { const { service } = await params; const content = await getPublishedPageByPath(`/guides/${service}`); return content ? { title: content.page.title, description: content.page.description } : { title: "Cleaning Guides" }; }
export default async function Page({ params }: { params: Promise<{ service: string }> }) { const { service } = await params; const content = await getPublishedPageByPath(`/guides/${service}`); if (content) return <ComposedServicePage {...content}/>; const match = (await getServices()).find(s => s.slug === service); if (!match) notFound(); return <EditorialIndex kind="guide" serviceId={match.id}/>; }
