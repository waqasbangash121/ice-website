import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { canonicalPath } from "../canonical-url";
import { sourceLayout } from "./handoff-layout";
import { sourceValue, validateProjection, type ImportEvidence } from "./handoff-evidence";
import { importHash, type ImportOperation, type ImportServices } from "./handoff-import";
import { CompositionInputError, type CompositionStore } from "./schema";

const sourceFieldIds = {
  title: "META:SEO title",
  description: "META:Meta description",
  intent: "B01:H1",
} as const;
const pilotDrafts = new Set(["page-015", "page-039", "page-053"]);
const missingSlots = new Set(["page-049:B25", "page-050:B25", "page-060:B20"]);
const deferredProofTypes = new Set(["B11", "B13", "B30"]);
const decode = new TextDecoder("utf-8", { fatal: true });

const fail = (message: string): never => { throw new CompositionInputError(message); };

function fieldFor(itemId: string, suffix: string, evidence: ImportEvidence) {
  const field = evidence.fields.find(entry => entry.id === itemId + ":" + suffix);
  if (!field) return fail("Missing original page field.");
  return field;
}

export function h06OriginalPage(itemId: string, evidence: ImportEvidence, sources: ReadonlyMap<string, Uint8Array>) {
  const metadata = Object.entries(sourceFieldIds).map(([name, suffix]) => {
    const field = fieldFor(itemId, suffix, evidence);
    if (evidence.holds.some(hold => hold.fieldId === field.id)) return fail("Held source field cannot be used as page metadata.");
    const value = sourceValue(field, sources);
    if (typeof value !== "string") return fail("Original page metadata must be text.");
    return { name, field, value };
  });
  const { path, sha256 } = metadata[0].field.source;
  const bytes = sources.get(path);
  if (!bytes || !metadata.every(({ field }) => field.source.path === path && field.source.sha256 === sha256) ||
      createHash("sha256").update(bytes).digest("hex") !== sha256) return fail("Invalid original page receipt.");
  const route = evidence.routes[itemId];
  return {
    bytes, route, layout: sourceLayout(bytes, itemId, route), source: { path, sha256, start: 0, end: bytes.length },
    metadata: Object.fromEntries(metadata.map(({ name, value }) => [name, value])),
    projections: metadata.map(({ name, field }) => ({ pointer: "/" + name, fieldId: field.id })),
  };
}

function breadcrumbTrail(bytes: Uint8Array) {
  const line = decode.decode(bytes).replaceAll("\r\n", "\n")
    .match(/^- \*\*BreadcrumbList\*\* matching the visible breadcrumb trail: (.+)\.$/m);
  return line?.[1].split(" > ");
}

function breadcrumbPatch(original: ReturnType<typeof h06OriginalPage>, evidence: ImportEvidence, sources: ReadonlyMap<string, Uint8Array>) {
  if (original.route === "/") return undefined;
  const trail = breadcrumbTrail(original.bytes);
  if (!trail || trail[0] !== "Home" || trail.length < 2) return fail("Missing original breadcrumb trail.");
  const parents = [];
  for (let length = 2; length < trail.length; length++) {
    const ancestor = trail.slice(0, length);
    const routes = evidence.fields.filter(field => field.id === field.itemId + ":META:SEO title" && /^page-\d{3}$/.test(field.itemId))
      .filter(field => {
        const candidate = sources.get(field.source.path);
        return candidate && isDeepStrictEqual(breadcrumbTrail(candidate), ancestor);
      }).map(field => evidence.routes[field.itemId]);
    if (!routes.length) return undefined; // Same whole-trail hold as the navigation preparation.
    if (routes.length !== 1 || !original.route.startsWith(routes[0])) return fail("Ambiguous or mismatched breadcrumb parent.");
    parents.push({ label: trail[length - 1], href: routes[0] });
  }
  return { breadcrumbLabel: trail.at(-1), breadcrumbParents: parents };
}

export function hasH06SourceBlock(store: CompositionStore, source: ImportOperation["source"], id: string) {
  const record = store.blocks[id];
  if (!record) return false;
  const hash = importHash(record);
  return Object.values(store.handoffImports ?? {}).some(receipt =>
    receipt.outputs.some((output, index) => {
      const reference = receipt.sources[index];
      return output.kind === "blocks" && output.id === id && output.hash === hash &&
        reference?.path === source.path && reference?.sha256 === source.sha256;
    }));
}

export function validateH06SourcePage(op: ImportOperation, store: CompositionStore, services: ImportServices, evidence: ImportEvidence,
  sources: ReadonlyMap<string, Uint8Array>, sourceBlocks: ReadonlyMap<string, ImportOperation>, getDraftBlock: (id: string) => unknown) {
  const original = h06OriginalPage(op.itemId, evidence, sources);
  const { content } = op;
  const binding = evidence.bindings[op.itemId];
  const previous = store.pages[op.id]?.draft;
  const defaultId = (pilotDrafts.has(op.itemId) ? "h03-" : "h06-") + op.itemId;
  if (!isDeepStrictEqual(op.source, original.source) || !isDeepStrictEqual(op.projections, original.projections) ||
      Object.entries(original.metadata).some(([name, value]) => content[name] !== value) ||
      canonicalPath(String(content.path)) !== canonicalPath(original.route) || content.template !== original.layout.id ||
      (binding?.startsWith("page:") ? binding !== "page:" + op.id || !previous : op.id !== defaultId)) {
    fail("Page identity, layout, route or metadata differs from the original source.");
  }

  const allowed = new Set(["id", "path", "serviceId", "localityId", "listingServiceId", "template", "title", "description", "intent",
    "breadcrumbLabel", "breadcrumbParents", "article", "placements"]);
  if (Object.keys(content).some(key => !allowed.has(key))) fail("Unexpected content outside the H06 draft page fields.");
  if (!previous) {
    const serviceSlug = original.route.match(/^\/(?:services|guides)\/([^/]+)\//)?.[1] ?? "";
    const subject = binding?.startsWith("service:") ? binding.slice(8) :
      serviceSlug ? services.find(service => [service.draft, service.published].some(value =>
        value && canonicalPath("/services/" + (value.slug || value.id)) === canonicalPath("/services/" + serviceSlug)))?.draft.id :
      original.layout.referenceId === "A12" ? "end-of-lease-cleaning" : "";
    // An A06 draft outside Sydney keeps its source service without inventing a locality.
    const regionService = original.route.match(/^\/locations\/[^/]+\/regions\/[^/]+\/([^/]+)\/$/)?.[1];
    const expectedService = regionService
      ? services.find(service => [service.draft.id, service.draft.slug, service.published?.slug].includes(regionService))?.draft.id
      : subject;
    if (content.serviceId !== expectedService || content.localityId !== undefined || content.listingServiceId !== undefined) {
      fail("New H06 page context differs from the original route and current service catalogue.");
    }
  }
  const breadcrumb = breadcrumbPatch(original, evidence, sources);
  if (!isDeepStrictEqual(content.breadcrumbLabel, breadcrumb?.breadcrumbLabel) ||
      !isDeepStrictEqual(content.breadcrumbParents, breadcrumb?.breadcrumbParents)) fail("Breadcrumb differs from the original complete trail.");

  const family = original.layout.referenceId;
  const keyword = decode.decode(original.bytes).match(/^- \*\*Primary keyword:\*\* (.+)$/m)?.[1].trim();
  const article = family === "A10" || family === "A12" ? {
    kind: family === "A10" ? "guide" : "blog", focusKeyword: keyword, publishedOn: "", updatedOn: "",
  } : undefined;
  if (!isDeepStrictEqual(content.article, article)) fail("Editorial metadata differs from the original page.");

  const placements = Array.isArray(content.placements) ? content.placements : [];
  if (placements.length !== original.layout.placements.length) fail("Keep all original source layout slots.");
  for (const [index, slot] of original.layout.placements.entries()) {
    const placement = placements[index];
    if (!placement || placement.slot !== slot.id || placement.type !== slot.block ||
        typeof placement.ref !== "string" || placement.enabled !== (slot.rule === "R" || !!placement.ref)) {
      fail("Page placement differs from the original slot order or rule.");
    }
    const proof = deferredProofTypes.has(slot.block);
    if (placement.ref) {
      const projected = sourceBlocks.get(placement.ref);
      if (proof || !(projected ? projected.itemId === op.itemId && projected.content.type === slot.block && !projected.scopeSourceBlock :
          hasH06SourceBlock(store, original.source, placement.ref))) fail("Page placement needs a verified block from this source item.");
    } else if (!proof && !missingSlots.has(op.itemId + ":" + slot.block) &&
        !evidence.holds.some(hold => hold.itemId === op.itemId && hold.block === slot.block)) fail("Supplied page block cannot be silently omitted.");
  }
  // Metadata already has exact receipts. Keep the common placement hold checks, and
  // exclude empty required draft slots because they have no block to check or render.
  const projectedContent = { ...content, placements: placements.map(slot => slot.ref ? slot : { ...slot, enabled: false }) };
  validateProjection({ ...op, content: projectedContent, projections: [] }, projectedContent, evidence, sources, getDraftBlock);
}
