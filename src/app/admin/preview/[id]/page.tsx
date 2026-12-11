import {estimatorToken} from "@/lib/quote/estimator-selection";
import {previewTargets} from "@/lib/blocks/private-preview";
import {coverageSelection} from "@/lib/geography/national-coverage";
import {coverageLabel} from "@/lib/geography/coverage-model";
import {sydneyLabel} from "@/data/locations";
import { previewScopeSources } from "@/lib/blocks/scope";
import { localityLabel } from "@/lib/geography/repository";
import { settingsRecord } from "@/lib/site-settings/schema";
import { articleCards } from "@/lib/blocks/public";
import { getServices } from "@/lib/content";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/admin/auth";
import { studioPublicLinks, readCompositions, usageOf } from "@/lib/blocks/store";
import { PreviewCanvas } from "@/components/admin/preview-canvas";
type PreviewProps = { params: Promise<{ id: string }>; searchParams: Promise<{ embedded?: string;service?:string;coverage?:string;area?:string;coverage_query?:string;selection?:string }> };
async function Preview({ params, searchParams }: PreviewProps) {
  await requireStaff();
  const { id } = await params;
  const store = await readCompositions();
  if (!Object.hasOwn(store.pages, id)) notFound();
  const page = store.pages[id].draft;
  const query=await searchParams;const embedded=query.embedded==="1";
  const services=await getServices();const coverage=typeof query.coverage==="string"?coverageSelection(query.coverage):null;const serviceId=services.some(s=>s.id===query.service)?query.service:undefined;const location=coverage?coverageLabel(coverage):query.area===sydneyLabel?sydneyLabel:typeof query.coverage_query==="string"&&query.coverage_query.length<=120&&!/[\u0000-\u001f\u007f|]/.test(query.coverage_query)?query.coverage_query.trim():undefined;
  const catalogue = embedded ? Object.values(store.blocks) : [];
  const blocks = embedded ? catalogue.map(record => record.draft) : page.placements.flatMap(placement => {
    const draft = placement.enabled ? store.blocks[placement.ref]?.draft : undefined;
    return draft ? [draft] : [];
  });
  const listsArticles = embedded || /^(guides-index|blog-index)/.test(page.id) || page.placements.some(placement => placement.enabled && placement.type === "B26");
  return <>{!embedded && <div className="admin-preview-banner"><strong>Private draft preview</strong> · Saved page and shared-block drafts; not the public version. <Link href={`/admin/pages/${id}`}>Return to composer</Link></div>}<PreviewCanvas previewLinks={previewTargets(Object.values(store.pages).map(r=>({id:r.draft.id,path:r.draft.path})))} previewEntry={{serviceId,location,selectionKey:estimatorToken(query.selection)}} scopeSources={previewScopeSources(store)} locationLabel={await localityLabel(page.localityId)} siteSettings={settingsRecord(store).published} family={store.templates[page.template]?.published.referenceId || page.template} articles={listsArticles ? articleCards(store, true) : []} services={services} initialPage={page} blocks={blocks} embedded={embedded} destinations={await studioPublicLinks(store)} records={catalogue.map((block) => ({ ...block.draft, version: block.version, owner: block.owner, source: block.source, status: block.status, publishedRevision: block.publishedRevision, usage: usageOf(block.draft.id, store).length }))} /></>;
}
export default function Page(props: PreviewProps) { return <Suspense fallback={<p>Loading private preview…</p>}><Preview {...props} /></Suspense>; }
