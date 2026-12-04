import { SiteShell } from "@/components/layout/site-shell";
import { Suspense } from "react";
import { PublicAnalytics } from "@/components/content/public-analytics";
export default function PublicLayout({ children }: { children: React.ReactNode }) { return <SiteShell>{children}<Suspense fallback={null}><PublicAnalytics/></Suspense></SiteShell>; }
