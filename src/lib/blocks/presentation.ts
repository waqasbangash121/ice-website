import { partnerHref } from "./organisation";
import { site } from "@/config/site";
export interface BlockAction { label: string; href: string; secondary: boolean }
export interface PresentationFields {
  actions?: BlockAction[];
  media?: { src: string; alt: string; caption: string; description: string } | null;
  note?: string;
  serviceCards?: { limit: number; actionLabel: string; emptyText: string; actionHref?: string; appendServiceName?: boolean; actionOverrides?: { serviceId: string; label: string; href: string }[]; groupByCategory?: boolean; sort?: "catalogue" | "name"; showHeading?: boolean; categoryLabels?: { category: string; label: string }[] };
}
export function validatePresentation(input: Record<string, unknown>, publicLinks: string[]): PresentationFields {
  const result: PresentationFields = {};
  const text = (value: unknown, max: number, required = false) => {
    if (typeof value !== "string" || value.length > max || (required && !value.trim())) throw new Error("Complete the presentation fields within their text limits.");
    return value;
  };
  if (input.actions !== undefined) {
    if (!Array.isArray(input.actions) || input.actions.length > 4) throw new Error("Use at most four buttons.");
    result.actions = input.actions.map(action => {
      if (!action || typeof action !== "object" || typeof action.secondary !== "boolean") throw new Error("Invalid button.");
      const href = text(action.href, 220, true);
      const [path, anchor] = href.split("#");
      if (href.split("#").length > 2) throw new Error("Use a single page anchor.");
      if (href.startsWith("mailto:")) partnerHref(href, []);
      else if (!(publicLinks.includes(path) && (anchor === undefined || /^[a-z][a-z0-9-]*$/.test(anchor))) && !/^tel:\+?[0-9]{6,16}$/.test(href)) throw new Error("Choose a published page, page anchor, telephone or email destination.");
      return { label: text(action.label, 120, true), href, secondary: action.secondary };
    });
  }
  if (input.note !== undefined) result.note = text(input.note, 1000);
  if (input.media !== undefined) {
    if (input.media === null) result.media = null;
    else {
      const media = input.media as Record<string, unknown>;
      const src = text(media.src, 300, true);
      if (!/^\/images\/[a-zA-Z0-9/_-]+\.(?:png|jpe?g|webp|avif)$/.test(src) && !/^\/api\/media\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.webp$/.test(src)) throw new Error("Upload an image or choose an existing image under /images/.");
      result.media = { src, alt: text(media.alt, 300, true), caption: text(media.caption, 200), description: text(media.description, 500) };
    }
  }
  if (input.serviceCards !== undefined) {
    const cards = input.serviceCards as Record<string, unknown>;
    if (!cards || !Number.isInteger(cards.limit) || Number(cards.limit) < 0 || Number(cards.limit) > 100) throw new Error("Service limit must be 0 (all) to 100.");
    result.serviceCards = { limit: Number(cards.limit), actionLabel: text(cards.actionLabel, 100, true), emptyText: text(cards.emptyText, 300, true) };
    for (const key of ["groupByCategory", "showHeading", "appendServiceName"] as const) if (cards[key] !== undefined) {
      if (typeof cards[key] !== "boolean") throw new Error("Choose a valid catalogue display option.");
      result.serviceCards[key] = cards[key];
    }
    if (cards.actionHref !== undefined) {
      const href = text(cards.actionHref,200,true); if (!publicLinks.includes(href)) throw new Error("Choose a published card destination."); result.serviceCards.actionHref=href;
    }
    if (cards.actionOverrides !== undefined) {
      if (!Array.isArray(cards.actionOverrides) || cards.actionOverrides.length>100) throw new Error("Use at most 100 service button overrides.");
      result.serviceCards.actionOverrides=cards.actionOverrides.map(item=>{
        if(!item || typeof item!=="object" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.serviceId) || !publicLinks.includes(item.href)) throw new Error("Choose a service ID and published destination.");
        return {serviceId:item.serviceId,label:text(item.label,120,true),href:item.href};
      });
      if(new Set(result.serviceCards.actionOverrides.map(item=>item.serviceId)).size!==result.serviceCards.actionOverrides.length) throw new Error("Use each service button override once.");
    }
    if (cards.sort !== undefined) {
      if (cards.sort !== "catalogue" && cards.sort !== "name") throw new Error("Choose catalogue or alphabetical order.");
      result.serviceCards.sort = cards.sort;
    }
    if (cards.categoryLabels !== undefined) {
      if (!Array.isArray(cards.categoryLabels) || cards.categoryLabels.length > 20) throw new Error("Use at most 20 category labels.");
      result.serviceCards.categoryLabels = cards.categoryLabels.map(item => {
        if (!item || typeof item !== "object") throw new Error("Complete category labels.");
        return { category: text(item.category, 100, true), label: text(item.label, 150, true) };
      });
      if (new Set(result.serviceCards.categoryLabels.map(item => item.category)).size !== result.serviceCards.categoryLabels.length) throw new Error("Use each category once.");
    }
  }
  return result;
}

/** Existing renderer buttons remain editable before an override has been saved. */
export function editableActions(block: { id: string; type: string }): BlockAction[] {
  const action = (label: string, href: string, secondary = false): BlockAction => ({ label, href, secondary });
  if (block.id === "home-introduction") return [action("Get a Free Quote", "/get-a-free-quote"), action("Explore Our Services", "/services", true)];
  if (block.id === "home-services") return [action("View All Cleaning Services", "/services", true)];
  if (block.id === "home-coverage") return [action("Discuss My Location", "/get-a-free-quote")];
  if (block.id === "home-about") return [action("Get a Free Quote", "/get-a-free-quote"), action(`Call ${site.phone}`, site.phoneHref, true)];
  if (["lease-introduction", "sydney-lease-introduction"].includes(block.id)) return [action("Get My End-of-Lease Quote", "/get-a-free-quote"), action("Discuss the Scope", "/services/end-of-lease-cleaning#scope", true)];
  if (block.type === "B17") return [action(block.id === "lease-handoff" ? "Get My End-of-Lease Quote" : "Get a Free Quote", "/get-a-free-quote"), action(`Call ${site.phone}`, site.phoneHref, true)];
  return [];
}
