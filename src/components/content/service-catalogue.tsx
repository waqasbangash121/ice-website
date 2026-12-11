import {MediaSlots} from "./media-slots";
import { quoteHref } from "@/components/quote/quote-link";
import Link from "@/components/ui/public-link";
import type { Service } from "@/types/content";
import type { BlockContent } from "@/lib/blocks/schema";
import { canonicalPath } from "@/lib/canonical-url";
export function ServiceCatalogue({ services, settings, directory = false, locationLabel, sourcePath, mediaBlock, preview=false, publicPaths }: {mediaBlock?:BlockContent;preview?:boolean; locationLabel?: string; sourcePath?: string; services: Service[]; settings?: BlockContent["serviceCards"]; directory?: boolean; publicPaths?: string[] }) {
  const ordered = settings?.sort === "name" ? [...services].sort((a,b) => a.name.localeCompare(b.name, "en-AU")) : services;
  const limit = settings?.limit ?? (directory ? 0 : 6);
  const visible = limit === 0 ? ordered : ordered.slice(0,limit);
  const card = (service: Service) => {
    const override = settings?.actionOverrides?.find(item => {
      if (item.serviceId !== service.id) return false;
      const path = canonicalPath(item.href.split(/[?#]/, 1)[0]);
      return !publicPaths || !path || publicPaths.includes(path);
    });
    const href = override?.href || settings?.actionHref || `/services/${service.slug}`;
    const label = override?.label || (settings?.actionLabel ?? "Explore") + (settings?.appendServiceName === false ? "" : ` ${service.name}`);
    return <article className="service-card" id={directory ? service.id : undefined} key={service.id}>{mediaBlock&&<MediaSlots block={mediaBlock} slot="card" targetId={service.id} preview={preview}/>} {!directory && !locationLabel && <span className="service-category">{service.category}</span>}<h3>{service.name}</h3><p>{service.summary}</p><Link href={href === "/get-a-free-quote" ? quoteHref({serviceId:service.id,location:locationLabel,sourcePath}) : href}>{label}</Link></article>;
  };

  if (!visible.length) return <p role="status">{settings?.emptyText ?? "Published services will appear here."}</p>;
  if (!(settings?.groupByCategory ?? directory)) return <div className="service-grid">{visible.map(card)}</div>;
  return <>{[...new Set(visible.map(service => service.category))].map(category => {
    const label = settings?.categoryLabels?.find(item => item.category === category)?.label || category;
    return <section className="service-group" key={category} aria-label={label}><h2>{label}</h2><div className="service-grid">{visible.filter(service => service.category === category).map(card)}</div></section>;
  })}</>;
}
