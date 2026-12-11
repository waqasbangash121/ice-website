import { canonicalOrigin, canonicalUrl } from "@/lib/canonical-url";
import { validDate } from "@/lib/blocks/editorial";
import type { BlockContent, PageComposition } from "@/lib/blocks/schema";
import type { SiteSettings } from "@/lib/site-settings/schema";
import type { Service } from "@/types/content";

const organizationId = canonicalOrigin + "/#organization";

export function StructuredData({ value }: { value: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: JSON.stringify({ "@context": "https://schema.org", ...value }).replace(/</g, "\\u003c"),
  }}/>;
}

export function OrganizationData({ settings }: { settings: SiteSettings }) {
  const logo = new URL(settings.logo, canonicalOrigin);
  return <StructuredData value={{
    "@type": "Organization",
    "@id": organizationId,
    url: canonicalOrigin + "/",
    name: settings.name,
    telephone: settings.phone,
    ...(logo.origin === canonicalOrigin ? { logo: logo.href } : {}),
  }}/>;
}

export function ServiceData({ page, service, heading, locality }: {
  page?: Pick<PageComposition, "path">; service: Service; heading?: string; locality?: string;
}) {
  const url = canonicalUrl(page?.path ?? "/services/" + service.slug);
  if (!url) return null;
  return <StructuredData value={{
    "@type": "Service",
    url,
    name: heading || service.name,
    serviceType: service.name,
    provider: { "@id": organizationId },
    ...(locality ? { areaServed: { "@type": "City", name: locality } } : {}),
  }}/>;
}

export function FaqData({ blocks, services }: { blocks: readonly BlockContent[]; services: readonly Service[] }) {
  const available = new Set(services.map(service => service.id));
  const answers = blocks.filter(block => block.type === "B15").flatMap(block => {
    if (!block.authored) return block.items.map(item => ({ name: item.title, text: item.text }));
    return block.authored.groups.flatMap(group => group.items
      .filter(item => !item.serviceId || available.has(item.serviceId))
      .map(item => ({
        name: item.title,
        text: [item.text, item.helper, ...item.links.flatMap(link => [link.label, link.summary])].filter(Boolean).join("\n"),
      })));
  }).filter(item => item.name.trim() && item.text.trim());
  if (!answers.length) return null;
  return <StructuredData value={{
    "@type": "FAQPage",
    mainEntity: answers.map(({ name, text }) => ({
      "@type": "Question",
      name,
      acceptedAnswer: { "@type": "Answer", text },
    })),
  }}/>;
}

export function ArticleData({ page, intro, author }: {
  page: PageComposition; intro?: BlockContent; author?: BlockContent["authorReview"];
}) {
  const url = canonicalUrl(page.path);
  if (!url || !intro?.title || !page.article || !author?.author.trim() || !validDate(page.article.publishedOn)) return null;
  return <StructuredData value={{
    "@type": "Article",
    headline: intro.title,
    mainEntityOfPage: url,
    datePublished: page.article.publishedOn,
    ...(validDate(page.article.updatedOn) ? { dateModified: page.article.updatedOn } : {}),
    author: { "@type": "Person", name: author.author },
    publisher: { "@id": organizationId },
  }}/>;
}
