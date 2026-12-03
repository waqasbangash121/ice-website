import { site } from "@/config/site";
import type { BlockContent, CompositionStore, ManagedTemplate, PageComposition, Revision } from "./schema";
function published<T>(content: T): Revision<T> {
  return { draft: structuredClone(content), published: structuredClone(content), publishedRevision: 1, status: "published", version: 1, owner: "Website operator", source: "Existing homepage in src/app/(public)/page.tsx; user-authorised CMS connection", history: [{ action: "import-existing-homepage", actor: "Homepage CMS setup", at: "2026-12-03T00:00:00.000Z", version: 1 }] };
}
export function homepageSeed(): CompositionStore {
  const block = (id: string, type: BlockContent["type"], title: string, eyebrow: string, body: string, items: BlockContent["items"] = []): BlockContent => ({ id, type, title, eyebrow, body, items, links: [] });
  const blocks = [
    block("home-introduction", "B01", "A Fresh Start. A Cleaner Space.", "Homes · Moves · Business Spaces", "Cleaning needs are different for every property. Find the service that fits yours, then talk through the details with Instant Cleaning Experts."),
    block("home-services", "B03", "Find the Right Clean for Your Space", "Our Services", "Explore our service range. The agreed scope and any additional work are discussed before your booking."),
    block("home-process", "B10", "Let’s Work Out What Your Property Needs", "A Clear Next Step", "An enquiry starts the conversation. Your requirements, quote and booking details are confirmed with our team.", [
      { title: "Tell Us About Your Space", text: "Share the service, location and property details relevant to your clean." },
      { title: "Agree on the Details", text: "Discuss the scope, any extras, the price and available appointments." },
      { title: "Confirm Your Booking", text: "Proceed once you are clear on the agreed work and booking arrangements." },
    ]),
    block("home-coverage", "B21", "Your Location. Your Cleaning Requirements.", "Across Australia", "Looking for cleaning in your area? Tell our team your suburb or postcode and the service you need.\n\nAustralia-wide service coverage is separate from appointment availability. Your property, access and preferred timing are confirmed individually."),
    block("home-about", "B17", "Good Cleaning Starts With Clear Expectations", "Instant Cleaning Experts", "Whether you are caring for your home, preparing to move or organising a business clean, start with a conversation about what needs attention."),
  ];
  const template: ManagedTemplate = { id: "homepage-layout", name: "Homepage layout", description: "The existing homepage: hero, dynamic service catalogue, process, coverage and final call to action.", placements: blocks.map((b,i) => ({ id: ["intro","services","process","coverage","about"][i], block: b.type, rule: "R", contract: ["Homepage introduction", "Published service catalogue", "How it works", "Service coverage", "Final call to action"][i] })) };
  const page: PageComposition = { id: "homepage", template: template.id, path: "/", serviceId: "", title: `${site.name} | Cleaning Services Across Australia`, description: site.description, intent: "Introduce the business, help customers find a service and start a quote.", placements: blocks.map((b,i) => ({ slot: template.placements[i].id, type: b.type, ref: b.id, enabled: true })) };
  return { schemaVersion: 2, blocks: Object.fromEntries(blocks.map(b=>[b.id,published(b)])), templates: { [template.id]: published(template) }, pages: { [page.id]: published(page) } };
}
