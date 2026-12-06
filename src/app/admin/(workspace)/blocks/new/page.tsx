import { publishedScopeSources } from "@/lib/blocks/scope";

import { requireStaff } from "@/lib/admin/auth";
import { studioPublicLinks, readCompositions } from "@/lib/blocks/store";
import { BlockEditor } from "@/components/admin/composition-editor";
import { blockContracts, isBlockType } from "@/lib/blocks/schema";
export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const staff = await requireStaff();
  const store = await readCompositions();
  const requested = (await searchParams).type;
  const type = isBlockType(requested) ? requested : "B21";
  return <BlockEditor scopeSources={publishedScopeSources(store)} key={type} creating content={{ id: "", type, title: requested ? blockContracts.find(block => block.id === type)!.name : "", eyebrow: "", body: "", items: [], links: [] }} version={0} owner={staff.username} source="" destinations={await studioPublicLinks(store)} />;
}
