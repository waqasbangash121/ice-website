import { previewScopeSources } from "@/lib/blocks/scope";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/admin/auth";
import { studioPublicLinks, readCompositions, usageOf } from "@/lib/blocks/store";
import { slotsFor, templateContracts,isReservedLayout } from "@/lib/blocks/schema";
import { PageBuilder } from "@/components/admin/page-builder";
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; saved?: string; guided?: string }> }) {
  const staff = await requireStaff();
  const { id } = await params;
  const query = await searchParams;
  const store = await readCompositions();
  if (!Object.hasOwn(store.pages, id)) notFound();
  const record = store.pages[id];
  return <PageBuilder layoutOptions={[...templateContracts.map(t=>({id:t.id,name:t.id})),...Object.values(store.templates).filter(r=>!isReservedLayout(r.draft.id)||r.draft.id===record.draft.template).map(r=>({id:r.draft.id,name:r.draft.name+(r.publishedRevision?"":" (draft)")}))]} scopeSources={previewScopeSources(store)} guided={query.guided === "1"} key={id} slots={slotsFor(record.draft.template, store.templates)} content={record.draft} version={record.version} status={record.status} publishedRevision={record.publishedRevision} owner={record.owner} source={record.source} actor={staff.username} destinations={await studioPublicLinks(store)} initialError={query.error} activity={record.history} blocks={Object.values(store.blocks).map((block) => ({ ...block.draft, version: block.version, owner: block.owner, source: block.source, status: block.status, publishedRevision: block.publishedRevision, usage: usageOf(block.draft.id, store).length }))} />;
}
