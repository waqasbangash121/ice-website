import { Suspense } from "react";
import Link from "next/link";
import { requireStaff } from "@/lib/admin/auth";
import { readCompositions } from "@/lib/blocks/store";
import { settingsRecord } from "@/lib/site-settings/schema";
import { SiteShell } from "@/components/layout/site-shell";
async function Preview() {
  await requireStaff();
  const settings = settingsRecord(await readCompositions()).draft;
  return <><div className="admin-preview-banner">Private saved header &amp; footer draft · <Link href="/admin/settings/website">Return to settings</Link></div><SiteShell settings={settings}><div className="website-preview-placeholder">Header &amp; footer draft preview</div></SiteShell></>;
}
export default function Page() { return <Suspense fallback={<p>Loading private preview…</p>}><Preview/></Suspense>; }
