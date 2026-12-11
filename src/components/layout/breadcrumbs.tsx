import Link from "@/components/ui/public-link";
import { canonicalUrl } from "@/lib/canonical-url";
import { StructuredData } from "@/components/content/structured-data";

export function Breadcrumbs({ items, seoPath }: { items: { label: string; href?: string }[]; seoPath?: string }) {
  const home = { label: "Home", href: "/" };
  const trail = [{ ...home }, ...items];
  const destinations = seoPath && seoPath !== "/" ? trail.map((item, index) =>
    canonicalUrl(index === trail.length - 1 ? seoPath : item.href || "")) : [];
  return <>
    <nav aria-label="Breadcrumb" className="breadcrumbs"><ol><li><Link href="/">Home</Link></li>{items.map((item, index) => <li key={item.label}>{item.href && index < items.length - 1 ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</li>)}</ol></nav>
    {destinations.length > 1 && destinations.every(Boolean) && <StructuredData value={{
      "@type": "BreadcrumbList",
      itemListElement: trail.map(({ label }, index) => ({
        "@type": "ListItem", position: index + 1, name: label, item: destinations[index],
      })),
    }}/>}
  </>;
}
