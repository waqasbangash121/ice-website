import { headers } from "next/headers";
import { canonicalUrl } from "@/lib/canonical-url";
import { SiteShell } from "@/components/layout/site-shell";
import { Suspense } from "react";
import { connection } from "next/server";
import { readCompositions } from "@/lib/blocks/store";
import { publishedSiteSettings } from "@/lib/site-settings/schema";
import { PublicAnalytics } from "@/components/content/public-analytics";
async function PublishedShell({ children }: { children: React.ReactNode }) {
  await connection();
  const settings = publishedSiteSettings(await readCompositions());
  return <SiteShell settings={settings}>{children}<Suspense fallback={null}><PublicAnalytics/></Suspense></SiteShell>;
}
export default function PublicLayout({ children }: { children: React.ReactNode }) { return <Suspense fallback={null}><PublishedShell>{children}</PublishedShell></Suspense>; }

export async function generateMetadata() {
  const path = (await headers()).get("x-ice-public-path");
  const canonical = path && canonicalUrl(path);
  return canonical ? { alternates: { canonical } } : {};
}
