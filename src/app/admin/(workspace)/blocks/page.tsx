import Link from "next/link";
import { requireStaff } from "@/lib/admin/auth";
import { readCompositions, usageOf } from "@/lib/blocks/store";
import { blockCatalogue } from "@/lib/blocks/catalogue";
import { BlockLibrary } from "@/components/admin/block-library";
import { BuilderIcon } from "@/components/admin/builder-icon";
export default async function Page() {
  await requireStaff(); const store = await readCompositions();
  const entries = blockCatalogue(store).map(entry => ({ ...entry, records: entry.records.map(record => ({ id: record.draft.id, title: record.draft.title, description: record.draft.body || entry.name, status: record.status, category: entry.id, detail: `Used by ${usageOf(record.draft.id, store).length} page(s)`, meta: `${record.draft.id} · Revision ${record.version}`, href: `/admin/blocks/${record.draft.id}` })) }));
  return <><header className="admin-heading admin-heading-with-action"><div><p className="eyebrow">Small pieces, endless possibilities</p><h1>Block library</h1><p>All 44 architecture types, their editable records and current capabilities.</p></div><Link className="button button-primary" href="/admin/blocks/new"><BuilderIcon name="plus"/>Create block</Link></header><BlockLibrary entries={entries}/><div className="admin-workspace-notice"><BuilderIcon name="link"/><p>Publishing a shared block updates every page that uses it. Private drafts for pending renderers and shared layout types remain editable; they cannot be published through the page composer.</p></div></>;
}
