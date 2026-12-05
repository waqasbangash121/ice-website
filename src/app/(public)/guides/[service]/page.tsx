export const instant = false;
import { notFound } from "next/navigation";
import { getPublishedPageByPath } from "@/lib/blocks/public";
import { ComposedServicePage } from "@/components/content/block-renderer";
async function listing(params:Promise<{service:string}>){const {service}=await params;const content=await getPublishedPageByPath(`/guides/${service}`);if(!content)notFound();return content;}
export async function generateMetadata({params}:{params:Promise<{service:string}>}){const {page}=await listing(params);return {title:page.title,description:page.description};}
export default async function Page({params}:{params:Promise<{service:string}>}){return <ComposedServicePage {...await listing(params)}/>;}
