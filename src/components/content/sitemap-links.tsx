import type { BlockContent } from "@/lib/blocks/schema";
import { canonicalUrl } from "@/lib/canonical-url";
import { LinkedText } from "./rich-content";
import { StructuredData } from "./structured-data";

const names = ["Services", "Locations", "Prices", "Checklists, guides and blog", "About", "Help and policies"];

function category(path: string) {
  if (path.startsWith("/locations/")) return 1;
  if (path.startsWith("/pricing/") || path.endsWith("/prices/")) return 2;
  if (path.startsWith("/guides/") || path.startsWith("/blog/") || path.endsWith("/checklist/")) return 3;
  if (path.startsWith("/services/")) return 0;
  if (path.startsWith("/about/") || path.startsWith("/reviews/") || path.startsWith("/case-studies/")) return 4;
  return 5;
}

export function SitemapLinks({ block, entries }: { block: BlockContent; entries: { path: string; title: string }[] }) {
  const grouped = names.map((): typeof entries => []);
  for (const entry of entries) grouped[category(entry.path)].push(entry);
  return <><StructuredData value={{ "@type": "WebPage", url: canonicalUrl("/sitemap/") }}/><nav aria-label={block.title} className="service-grid">
    {grouped.map((group, index) => {
      if (!group.length) return null;
      const authored = block.authored?.groups[index];
      return <section key={names[index]} className="service-card">
        <h3>{authored?.title || names[index]}</h3>
        {authored?.introduction && <p><LinkedText block={block} field={`/authored/groups/${index}/introduction`}/></p>}
        <ul>{group.map(({ path, title }) => <li key={path}><a href={path}>{title}</a></li>)}</ul>
      </section>;
    })}
  </nav></>;
}
