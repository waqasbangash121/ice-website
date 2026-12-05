import Image from "next/image";
import Link from "@/components/ui/public-link";
import { defaultSiteSettings, type SiteSettings } from "@/lib/site-settings/schema";
export function Brand({ settings = defaultSiteSettings }: { settings?: SiteSettings }) {
  return <Link href="/" aria-label={settings.homeLabel} className="brand"><Image src={settings.logo} alt={settings.logoAlt} width={772} height={228} unoptimized={settings.logo.startsWith("/api/media/")} className="brand-image" priority /></Link>;
}
