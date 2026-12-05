import type { BlockContent, CompositionStore, ManagedTemplate, PageComposition, Revision } from "./schema";
function baseline<T>(content: T): Revision<T> {
  return { draft: structuredClone(content), published: structuredClone(content), publishedRevision: 1, status: "published", version: 1, owner: "Website operator", source: "Existing services directory in src/app/(public)/services/page.tsx", history: [] };
}
/** Additive compatibility initialization: existing records and snapshots are never overwritten. */
export function ensureServicesDirectory(store: CompositionStore) {
  if (store.pages["services-directory"]) {
    if (store.pages["services-directory"].draft.path !== "/services") throw new Error("Services directory identity conflicts with an existing page.");
    return store;
  }
  if (store.blocks["services-directory-intro"] || store.blocks["services-directory-cards"] || store.templates["services-directory-layout"] || Object.values(store.pages).some(p => p.draft.path === "/services")) throw new Error("Services directory initialization conflicts with existing records.");
  const intro: BlockContent = { id: "services-directory-intro", type: "B01", title: "Cleaning for the Space You Care About", eyebrow: "Our Services", body: "Find the service closest to your needs. Our team will discuss the property, suitability and agreed scope with you.", items: [], links: [] };
  const cards: BlockContent = { id: "services-directory-cards", type: "B03", title: "Cleaning services", eyebrow: "", body: "Explore our published cleaning service catalogue.", items: [], links: [], serviceCards: { limit: 0, actionLabel: "Explore", emptyText: "No services are currently published.", groupByCategory: true, sort: "catalogue", showHeading: false, categoryLabels: [] } };
  const template: ManagedTemplate = { id: "services-directory-layout", name: "Services directory layout", description: "Published services directory with editable introduction and catalogue controls.", placements: [{ id: "intro", block: "B01", rule: "R", contract: "Services directory introduction" }, { id: "catalogue", block: "B03", rule: "R", contract: "Published service catalogue" }] };
  const page: PageComposition = { id: "services-directory", template: template.id, path: "/services", serviceId: "", title: "Our Cleaning Services", description: "Explore home, moving, floor and specialist cleaning services from Instant Cleaning Experts.", intent: "Help visitors find an appropriate published cleaning service.", breadcrumbLabel: "Services", placements: [{ slot: "intro", type: "B01", ref: intro.id, enabled: true }, { slot: "catalogue", type: "B03", ref: cards.id, enabled: true }] };
  store.blocks[intro.id] = baseline(intro); store.blocks[cards.id] = baseline(cards); store.templates[template.id] = baseline(template); store.pages[page.id] = baseline(page);
  return store;
}
