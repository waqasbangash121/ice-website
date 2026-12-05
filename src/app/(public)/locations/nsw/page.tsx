export const instant = false;
import { notFound } from "next/navigation";
import { getPublishedPageByPath } from "@/lib/blocks/public";
import { ComposedServicePage } from "@/components/content/block-renderer";
async function locationPage() { const content=await getPublishedPageByPath("/locations/nsw");if(!content)notFound();return content; }
export async function generateMetadata() {const {page}=await locationPage();return {title:page.title,description:page.description};}
export default async function Page() {return <ComposedServicePage {...await locationPage()}/>;}
