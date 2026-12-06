import { navigation, site } from "@/config/site";
import type { Revision, CompositionStore } from "@/lib/blocks/schema";
export interface SiteLink { label: string; href: string }
export interface SiteSettings {
  name: string; logo: string; logoAlt: string; homeLabel: string;
  phone: string; phoneHref: string; utilityText: string; utilityContactLabel: string;
  skipLabel: string; navigationLabel: string; mobileNavigationLabel: string; menuLabel: string; closeLabel: string; mobilePhoneLabel: string;
  headerAction: SiteLink; navigation: SiteLink[];
  footerDescription: string; footerLinksTitle: string; footerLinks: SiteLink[];
  footerContactTitle: string; footerAction: SiteLink; footerNote: string; copyright: string; tagline: string;
}
export const defaultSiteSettings: SiteSettings = {
  name: site.name, logo: "/brand/ice-logo.png", logoAlt: site.name, homeLabel: `${site.name} home`,
  phone: site.phone, phoneHref: site.phoneHref, utilityText: "Cleaning Services Across Australia", utilityContactLabel: "Let’s Talk",
  skipLabel: "Skip to content", navigationLabel: "Main navigation", mobileNavigationLabel: "Mobile navigation", menuLabel: "Menu", closeLabel: "Close", mobilePhoneLabel: "Call",
  headerAction: { label: "Get a Free Quote", href: "/get-a-free-quote" }, navigation: navigation.map(link => ({ ...link })),
  footerDescription: "Cleaning for homes, moves and business spaces across Australia.", footerLinksTitle: "Explore",
  footerLinks: [{ label: "Our Services", href: "/services" }, { label: "Service Coverage", href: "/locations" }, { label: "Practical Guides", href: "/guides" }, { label: "Cleaning Insights", href: "/blog" }, { label: "How It Works", href: "/#how-it-works" }],
  footerContactTitle: "Let’s Talk", footerAction: { label: "Discuss Your Quote", href: "/get-a-free-quote" }, footerNote: "Scope, pricing and availability are confirmed with our team.", copyright: `© ${site.name}`, tagline: "Clear Scope. Considered Care.",
};
export function settingsRecord(store: Pick<CompositionStore, "siteSettings">): Revision<SiteSettings> {
  return store.siteSettings ?? { draft: structuredClone(defaultSiteSettings), published: structuredClone(defaultSiteSettings), publishedRevision: 1, status: "published", version: 0, owner: "", source: "", history: [] };
}
/** A placeholder snapshot on a private record is not published shell content. */
export function publishedSiteSettings(store: Pick<CompositionStore, "siteSettings">): SiteSettings {
  return store.siteSettings && store.siteSettings.publishedRevision > 0 ? store.siteSettings.published : defaultSiteSettings;
}
export function validateSiteSettings(input: unknown, paths: string[]): SiteSettings {
  if (!input || typeof input !== "object") throw new Error("Invalid website settings.");
  const value = input as Record<string, unknown>;
  const text = (key: string, max = 300) => { const v = value[key]; if (typeof v !== "string" || !v.trim() || v.length > max) throw new Error(`${key}: enter text, maximum ${max} characters.`); return v.trim(); };
  function link(input: unknown): SiteLink {
    if (!input || typeof input !== "object") throw new Error("Complete the link text and destination.");
    const l = input as SiteLink; const [path, anchor] = String(l.href).split("#");
    if (typeof l.label !== "string" || !l.label.trim() || l.label.length > 120 || typeof l.href !== "string" || l.href.length > 220 || l.href.split("#").length > 2 || !paths.includes(path) || (anchor !== undefined && !/^[a-z][a-z0-9-]*$/.test(anchor))) throw new Error("Links need text and a published page destination, with an optional anchor.");
    return { label: l.label.trim(), href: l.href };
  }
  function links(key: string, max: number) { const list = value[key]; if (!Array.isArray(list) || list.length > max) throw new Error(`Use at most ${max} ${key} links.`); return list.map(link); }
  const logo = text("logo");
  if (!/^\/(?:brand|images)\/[a-zA-Z0-9/_-]+\.(?:png|jpe?g|webp|avif)$/.test(logo) && !/^\/api\/media\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.webp$/.test(logo)) throw new Error("Upload a logo or select an existing brand image.");
  const phoneHref = text("phoneHref", 30); if (!/^tel:\+?[0-9]{6,16}$/.test(phoneHref)) throw new Error("Use a telephone link such as tel:1800934009.");
  return { name: text("name", 120), logo, logoAlt: text("logoAlt"), homeLabel: text("homeLabel"), phone: text("phone", 50), phoneHref, utilityText: text("utilityText"), utilityContactLabel: text("utilityContactLabel", 100), skipLabel: text("skipLabel", 100), navigationLabel: text("navigationLabel", 100), mobileNavigationLabel: text("mobileNavigationLabel", 100), menuLabel: text("menuLabel", 40), closeLabel: text("closeLabel", 40), mobilePhoneLabel: text("mobilePhoneLabel", 60), headerAction: link(value.headerAction), navigation: links("navigation", 8), footerDescription: text("footerDescription", 1000), footerLinksTitle: text("footerLinksTitle", 100), footerLinks: links("footerLinks", 12), footerContactTitle: text("footerContactTitle", 100), footerAction: link(value.footerAction), footerNote: text("footerNote", 1000), copyright: text("copyright"), tagline: text("tagline") };
}
export function updateSiteSettings(store: CompositionStore, input: { action: string; version: number; content?: unknown; owner?: string; source?: string }, actor: string, paths: string[]) {
  const record = structuredClone(settingsRecord(store));
  if (input.version !== record.version) throw new Error("Settings changed in another tab. Reload before saving.");
  if (input.action === "save") {
    record.draft = validateSiteSettings(input.content, paths);
    if (!input.owner?.trim() || input.owner.length > 100 || !input.source?.trim() || input.source.length > 1000) throw new Error("Enter an owner and source reference.");
    record.owner = input.owner.trim(); record.source = input.source.trim(); record.status = "draft";
  } else {
    const transitions = { review: ["draft", "review"], approve: ["review", "approved"], publish: ["approved", "published"] } as const;
    if (!Object.hasOwn(transitions, input.action)) throw new Error("Unknown workflow action.");
    const transition = transitions[input.action as keyof typeof transitions];
    if (record.status !== transition[0] || !record.version || !record.owner || !record.source) throw new Error("Save and follow review, approval, then publication.");
    validateSiteSettings(record.draft, paths);
    if (input.action === "publish") { record.published = structuredClone(record.draft); record.publishedRevision = record.version + 1; }
    record.status = transition[1];
  }
  record.version++; record.history.push({ action: input.action, actor, at: new Date().toISOString(), version: record.version });
  store.siteSettings = record;
  return record;
}
