import { headers } from "next/headers";
import { canonicalUrl } from "@/lib/canonical-url";
import { SiteShell } from "@/components/layout/site-shell";
import { Suspense } from "react";
import { connection } from "next/server";
import { readCompositions } from "@/lib/blocks/store";
import { publishedSiteSettings } from "@/lib/site-settings/schema";
import { PublicAnalytics } from "@/components/content/public-analytics";
import { OrganizationData } from "@/components/content/structured-data";
async function PublishedShell({ children }: { children: React.ReactNode }) {
  await connection();
  const [store, request] = await Promise.all([readCompositions(), headers()]);
  const settings = publishedSiteSettings(store);
  return <SiteShell settings={settings}>
    {request.get("x-ice-public-path") === "/" && <OrganizationData settings={settings}/>}
    {children}<Suspense fallback={null}><PublicAnalytics/></Suspense>
  </SiteShell>;
}
export default function PublicLayout({ children }: { children: React.ReactNode }) { return <Suspense fallback={null}><PublishedShell>{children}</PublishedShell></Suspense>; }

export async function generateMetadata() {
  const request = await headers();
  const path = request.get("x-ice-public-path");
  const canonical = path && canonicalUrl(path);
  return canonical ? {
    alternates: { canonical },
    ...(request.get("x-ice-indexable") === "1" ? { robots: { index: true, follow: true } } : {}),
  } : {};
}
