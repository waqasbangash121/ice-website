import pricing from "@/data/estimator-pricing.json";
import {validateEstimatorCopy,type EstimatorCopy} from "../quote/estimator-copy";
import {validateAuthored,type AuthoredFields} from "./authored";
import {validateMediaSlots,type MediaSlotFields} from "./media-slots";
import { validateRecovery, type RecoveryFields } from "./recovery";
import {validateQuoteExperience,type QuoteExperienceFields}from "./quote-experience";
import { isQuoteBlock } from "./quote-composition";
import {validateOrganisationFields,type OrganisationFields}from "./organisation";
import {validateEvidenceFields,type EvidenceFields}from "./evidence";
import {validatePolicyFields,type PolicyFields}from "./policy";
import { sameLegalSource } from "./legal-source";
import { validateListing, type ListingContent } from "./listing";
import {validateCoverageCopy,type CoverageCopy} from "@/lib/geography/coverage-model";
import { validateFinder, type FinderContent } from "@/lib/geography/model";
import type { SiteSettings } from "@/lib/site-settings/schema";
import { validatePresentation, type PresentationFields } from "./presentation";
import contracts from "@/config/block-contracts.json";
import type { PublicationStatus } from "@/types/content";
import { handoffBlogBodyId, handoffBlogBodyMatches, handoffBlogPageId, handoffBlogSlot, handoffBlogTemplateId, validateArticle, validateEditorialFields, type ArticleMetadata, type EditorialFields } from "./editorial";
import { itemBlockTypes, linkBlockTypes, validateStructuredFields, type StructuredFields } from "./structured";
import { validateScopeFields, type ScopeFields } from "./scope";
import { validateRichFields, type RichFields } from "./rich-content";
import { canonicalPath } from "../canonical-url";
export const supportedBlocks = ["B01", "B02", "B03", "B04", "B05", "B06", "B07", "B08", "B09", "B10", "B15", "B16", "B17", "B19", "B20", "B21", "B22", "B23", "B24", "B25", "B26", "B27", "B36", "B37", "B38", "B40"] as const;
export type SupportedBlock = typeof supportedBlocks[number];
export type BlockType = `G0${1 | 2 | 3 | 4}` | `B${"01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09" | "10" | "11" | "12" | "13" | "14" | "15" | "16" | "17" | "18" | "19" | "20" | "21" | "22" | "23" | "24" | "25" | "26" | "27" | "28" | "29" | "30" | "31" | "32" | "33" | "34" | "35" | "36" | "37" | "38" | "39" | "40"}`;
export const isBlockType = (type: unknown): type is BlockType => typeof type === "string" && contracts.blocks.some(block => block.id === type);
export interface BlockContent extends EditorialFields, StructuredFields, PresentationFields, ScopeFields, RichFields, PolicyFields, EvidenceFields, OrganisationFields, QuoteExperienceFields, RecoveryFields, AuthoredFields, MediaSlotFields {
  id: string;
  finder?: FinderContent;
  checker?: CoverageCopy;
  estimator?: EstimatorCopy;
  listing?: ListingContent;
  type: BlockType;
  title: string;
  eyebrow: string;
  body: string;
  items: { title: string; text: string }[];
  links: { label: string; href: string; summary?: string }[];
}
export interface Placement { slot?: string; type: string; ref: string; enabled: boolean }
export interface TemplateSlot { id: string; block: string; rule: string; contract: string }
export interface ManagedTemplate { id: string; name: string; description: string; referenceId?: string; placements: TemplateSlot[] }
export interface PageComposition {
  id: string;
  template: string;
  path: string;
  serviceId: string;
  listingServiceId?: string;
  localityId?: string;
  breadcrumbLabel?: string;
  breadcrumbParents?: { label: string; href: string }[];
  title: string;
  description: string;
  intent: string;
  placements: Placement[];
  article?: ArticleMetadata;
  generation?: { importKey: string; digest: string; promptVersion: string; topicId: string };
}
export interface Revision<T> {
  draft: T;
  published: T;
  publishedRevision: number;
  status: PublicationStatus;
  version: number;
  owner: string;
  source: string;
  approvedDependencies?: string;
  history: { action: string; actor: string; at: string; version: number }[];
}
export interface CompositionStore {
  schemaVersion: 2;
  handoffImports?: Record<string, import("./handoff-import").ImportReceipt>;
  handoffRollbacks?: Record<string, { digest: string; at: string }>;
  siteSettings?: Revision<SiteSettings>;
  blocks: Record<string, Revision<BlockContent>>;
  pages: Record<string, Revision<PageComposition>>;
  templates: Record<string, Revision<ManagedTemplate>>;
}
export const blockContracts = contracts.blocks;
export const templateContracts = contracts.templates;
export const supportsBlock = (type: string): type is SupportedBlock => (supportedBlocks as readonly string[]).includes(type)&&(type!=="B09"||pricing.complete);
// Private composition authoring is separate from approval/publication capability.
export const isReservedLayout=(id:string)=>["homepage-layout","services-directory-layout"].includes(id)||/^locations-(directory|nsw|sydney)-layout$/.test(id)||/^guides-index.*-layout$|^blog-index-layout$/.test(id);
export const supportsDraftBlock = (type: string) => supportsBlock(type) || isQuoteBlock(type) || ["B09","B11","B13","B14","B18","B30","B31","B32","B39"].includes(type);
export const knownLinks = ["/", "/services", "/services/end-of-lease-cleaning", "/locations", "/locations/nsw", "/locations/nsw/suburbs/sydney", "/locations/nsw/suburbs/sydney/end-of-lease-cleaning", "/get-a-free-quote"];
export function slotsFor(id: string, templates: CompositionStore["templates"] = {}, published = false): TemplateSlot[] {
  const builtIn = templateContracts.find((template) => template.id === id);
  if (builtIn) return builtIn.placements.map((slot) => ({ ...slot, id: slot.block }));
  if (!Object.hasOwn(templates, id)) throw new CompositionInputError("Unknown template.");
  return (published ? templates[id].published : templates[id].draft).placements;
}
export function validatePublicPath(value: unknown) {
  const result = text(value, "Public URL", 200);
  if (!/^\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*){0,5}$/.test(result) || /^\/(admin|api|get-a-free-quote)(\/|$)/.test(result) || ["/guides", "/blog", "/search", "/404"].includes(result) || knownLinks.includes(result)) fail("Choose an unused public URL such as /guides/service/preparation. Reserved routes cannot be replaced.");
  return result;
}
export function validateTemplate(input: unknown, previous: ManagedTemplate): ManagedTemplate {
  if (!input || typeof input !== "object") fail("Invalid template.");
  const value = input as Record<string, unknown>;
  if (value.id !== previous.id) fail("Template identity cannot change.");
  if (!Array.isArray(value.placements) || value.placements.length < 1 || value.placements.length > 30) fail("Use between 1 and 30 template slots.");
  if (value.referenceId !== previous.referenceId || (value.referenceId !== undefined && !templateContracts.some((t) => t.id === value.referenceId))) fail("Choose a valid architecture family and preserve its identity.");
  const seen = new Set<string>();
  const placements = value.placements.map((slot) => {
    if (!slot || typeof slot !== "object" || typeof slot.id !== "string" || !/^[a-z0-9-]{1,80}$/.test(slot.id) || seen.has(slot.id) || !blockContracts.some((b) => b.id === slot.block && b.id.startsWith("B")) || !["R", "C", "O"].includes(slot.rule)) fail("Each slot needs a unique ID, a registered content block type and a visibility rule.");
    seen.add(slot.id);
    return { id: slot.id as string, block: slot.block as string, rule: slot.rule as string, contract: text(slot.contract, "Slot guidance", 500, false) };
  });
  const compactBlog = previous.id === handoffBlogTemplateId;
  if (compactBlog) {
    if (value.referenceId !== "A12" || placements.length !== 1 || Object.entries(handoffBlogSlot).some(([key, value]) => placements[0][key as keyof TemplateSlot] !== value)) fail("Keep the single source-body slot for a handoff Markdown article.");
  } else if (value.referenceId === "A20" ? placements[0].block !== "B39" || placements[0].rule !== "R" : placements[0].block !== "B01" || placements[0].rule !== "R" || placements.filter((slot) => slot.block === "B01").length !== 1) fail("Start with exactly one required introduction (B01).");
  if (placements.filter((slot) => slot.block === "B17").length > 1 || placements.some((slot, index) => slot.block === "B17" && index !== placements.length - 1)) fail("Place a single conversion handoff at the end, if needed.");
  if (value.referenceId && !compactBlog) {
    const reference = templateContracts.find((t) => t.id === value.referenceId)!;
    for (const required of reference.placements.filter((s) => s.rule === "R")) {
      if (!placements.some((s) => s.block === required.block && s.rule === "R")) fail(`${reference.id} requires ${required.block}. Keep its required answer/function in the layout.`);
    }
  }
  return { id: previous.id, name: text(value.name, "Template name", 150), description: text(value.description, "Template description", 1000), ...(previous.referenceId ? { referenceId: previous.referenceId } : {}), placements };
}
function isA19SitemapLayout(placements: TemplateSlot[]): boolean {
  return placements.filter(slot => slot.block === "B38").length === 1 && !placements.some(slot => slot.block === "B37");
}

export function templatePublicationIssues(template: ManagedTemplate): string[] {
  const issues: string[] = [];
  const supportedA19Layout = template.referenceId === "A19" && (
    isA19SitemapLayout(template.placements) || (
      template.placements.filter(slot => slot.block === "B37").length === 1 && !template.placements.some(slot => slot.block === "B38")
    )
  );
  if (template.referenceId && !supportedA19Layout && !["A02", "A03", "A06", "A07", "A08", "A09", "A10", "A11", "A12"].includes(template.referenceId)) issues.push(`${template.referenceId}: its dedicated page-family renderer is not connected to the composer yet.`);
  const missing = [...new Set(template.placements.filter((slot) => slot.rule === "R" && !supportsBlock(slot.block)).map((slot) => slot.block))];
  if (missing.length) issues.push(`Required blocks need renderers: ${missing.join(", ")}.`);
  return issues;
}
export class CompositionInputError extends Error {}
function fail(message: string): never { throw new CompositionInputError(message); }
function text(value: unknown, label: string, max: number, required = true): string {
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) fail(`${label}: ${required ? "enter text, " : ""}maximum ${max} characters.`);
  return value;
}
export function validateBlock(input: unknown, previous: BlockContent, publicLinks = knownLinks, allowIncomplete = false): BlockContent {
  if (!input || typeof input !== "object") fail("Invalid block content.");
  const value = input as Record<string, unknown>;
  if (!isBlockType(value.type) || value.id !== previous.id || value.type !== previous.type) fail("Block identity and type cannot change.");
  const title = text(value.title, "Heading", 150, !(previous.type === "B21" && Array.isArray(value.sections) && value.sections.length) && !(previous.type === "B27" && typeof value.body === "string" && value.body.trim()));
  const eyebrow = text(value.eyebrow, "Eyebrow", 100, false);
  const hasStructuredScope = previous.type === "B06" && Boolean(value.scope);
  if (previous.type === "B37" && !allowIncomplete && !value.policy) fail("Add a versioned policy document before review.");
  const hasAuthoredContents = previous.type === "B20" && Array.isArray(value.contents) && value.contents.length > 0
    && value.contents.every(entry => typeof entry?.label === "string" && entry.label.trim());
  const body = text(value.body, "Description", 2500, !allowIncomplete && !hasAuthoredContents && !hasStructuredScope && !(previous.type === "B22" && value.comparison) && !value.policy && !value.reassurance && !value.quoteForm && !value.quoteSummary && !value.quoteRecovery && !value.recovery && !value.authored && !["B10", "B15", "B16", "B19", "B21", "B23", "B24", "B25", "B26"].includes(previous.type));
  if(previous.type==="B09"&&!allowIncomplete&&!value.estimator)fail("Complete the estimator copy before review.");
  if (!Array.isArray(value.items) || value.items.length > 30) fail("Use at most 30 items.");
  const items = value.items.map((item) => {
    if (!item || typeof item !== "object") fail("Invalid item.");
    return { title: text(item.title, "Item title", 200), text: text(item.text, "Item description", 1500) };
  });
  if (["B06", "B07", "B10", "B15"].includes(previous.type) && !allowIncomplete && !items.length && !hasStructuredScope && !value.authored) fail("This block requires at least one item.");
  if (!itemBlockTypes.includes(previous.type) && items.length) fail("This block type does not support content items.");
  if (!Array.isArray(value.links) || value.links.length > 12) fail("Use at most 12 related links.");
  const links = value.links.map((link) => {
    if (!link || typeof link !== "object") fail("Invalid link.");
    const href = text(link.href, "Link destination", 200);
    if (!publicLinks.includes(href)) fail("Choose an existing published page for related links.");
    return { label: text(link.label, "Link label", 120), href, ...(link.summary !== undefined ? {summary:text(link.summary,"Link summary",3000,false)} : {}) };
  });
  if (new Set(links.map(link => link.href)).size !== links.length) fail("Use each destination only once in a block.");
  if (linkBlockTypes.includes(previous.type) && previous.type !== "B38" && !allowIncomplete && !links.length && !value.authored) fail("Related links require a destination.");
  if (!linkBlockTypes.includes(previous.type) && links.length) fail("This block type does not support destinations.");
  if (previous.type === "B05" && links.some(link => !/^\/locations(?:\/|$)/.test(link.href))) fail("Geographic directories link only to published location pages.");
  if (previous.type === "B22" && !allowIncomplete && !value.comparison) fail("Add comparison columns and criteria.");
  if (previous.type === "B08" && !allowIncomplete && /[$£€]|\bAUD\s*\d/i.test(JSON.stringify({ title, body, items, authored:value.authored, note:value.note }))) fail("Prices remain disabled. Describe assessment factors without quoting a rate.");
  if (value.listing !== undefined && !["B25","B26"].includes(previous.type)) fail("Listing fields belong in B25/B26.");
  if(value.estimator!==undefined&&previous.type!=="B09")fail("Estimator fields belong in B09.");
  if (value.checker !== undefined && previous.type !== "B04") fail("National checker fields belong in B04.");
  if (value.finder !== undefined && previous.type !== "B04") fail("Location search fields belong in B04.");
  try {
    const policy = validatePolicyFields(previous.type, value, publicLinks, allowIncomplete);
    if (previous.policy?.sourceDocument && !sameLegalSource(previous.policy.sourceDocument, policy.policy?.sourceDocument)) fail("Keep the exact source-backed legal document. Use a new record for a separately reviewed source revision.");
    return { id: previous.id, type: previous.type, title, eyebrow, body, items, links, ...validateEditorialFields(previous.type, value, publicLinks), ...validateStructuredFields(previous.type, value), ...validateScopeFields(previous.type, value, publicLinks, allowIncomplete), ...validateRichFields(previous.type, value, publicLinks, allowIncomplete), ...policy, ...validateEvidenceFields(previous.type,value,allowIncomplete), ...validateOrganisationFields(previous.type,value,publicLinks,allowIncomplete), ...validateQuoteExperience(previous.type,value), ...validateRecovery(previous.type,value), ...validateAuthored(previous.type,value,publicLinks,allowIncomplete), ...validateMediaSlots(value), ...validatePresentation(value, publicLinks), ...(value.listing !== undefined ? { listing: validateListing(value.listing) } : {}), ...(value.finder !== undefined ? { finder: validateFinder(value.finder) } : {}), ...(value.checker !== undefined ? {checker:validateCoverageCopy(value.checker)} : {}),...(value.estimator!==undefined?{estimator:validateEstimatorCopy(value.estimator,allowIncomplete)}:{}) }; }
  catch (error) { fail(error instanceof Error ? error.message : "Invalid editorial fields."); }
}
export function validatePage(input: unknown, previous: PageComposition, blocks: CompositionStore["blocks"], templates: CompositionStore["templates"] = {}, publishedTemplate = false, allowIncomplete = false, publicPaths = knownLinks, reviewPrivateReassurance = false): PageComposition {
  if (!input || typeof input !== "object") fail("Invalid page composition.");
  const value = input as Record<string, unknown>;
  if (value.id !== previous.id || value.template !== previous.template || value.path !== previous.path || value.serviceId !== previous.serviceId || value.listingServiceId !== previous.listingServiceId || value.localityId !== previous.localityId) fail("Page identity, route and context cannot change.");
  if (!Array.isArray(value.placements)) fail("Page placements are required.");
  const specification = slotsFor(previous.template, templates, publishedTemplate);
  if (value.placements.length !== specification.length) fail("Keep all template slots, including omitted conditional slots.");
  const seen = new Set<string>();
  const placements = value.placements.map((placement) => {
    if (!placement || typeof placement !== "object") fail("Invalid placement.");
    const slotId = placement.slot || placement.type;
    const slot = specification.find((slot) => slot.id === slotId && slot.block === placement.type);
    if (!slot || seen.has(slotId) || typeof placement.enabled !== "boolean" || typeof placement.ref !== "string") fail("Unknown or duplicate block placement.");
    seen.add(slotId);
    if(placement.enabled&&placement.type==="B09"&&previous.serviceId!=="end-of-lease-cleaning")fail("The estimator is only available for end-of-lease cleaning.");
    if (slot.rule === "R" && !placement.enabled) fail(`${slot.block} is required by ${previous.template}.`);
    if (placement.enabled && !(allowIncomplete && placement.ref === "")) {
      const privateReassurance = reviewPrivateReassurance && placement.type === "B18";
      const supported = supportsBlock(placement.type) || (allowIncomplete && supportsDraftBlock(placement.type)) || privateReassurance;
      if (!supported || !Object.hasOwn(blocks, placement.ref) || blocks[placement.ref].draft.type !== placement.type) fail(`${placement.type}: choose a supported content record of the same type.`);
      if (privateReassurance) {
        // Source copy can enter staff review while the public policy dependency stays gated.
        const block = blocks[placement.ref].draft;
        validateBlock(block, block, publicPaths);
      }
    }
    return { ...(placement.slot ? { slot: slot.id } : {}), type: placement.type as string, ref: placement.ref as string, enabled: placement.enabled as boolean };
  });
  const visible = placements.filter((p) => p.enabled);
  if (publishedTemplate) {
    const family = templates[previous.template]?.published.referenceId || previous.template;
    const policies = visible.filter(slot => slot.type === "B37");
    if (family === "A19" && isA19SitemapLayout(specification)) {
      if (canonicalPath(previous.path) !== "/sitemap/" || !visible.some(slot => slot.type === "B38")) fail("Publish the A19 sitemap with its sitemap block enabled at /sitemap/.");
    } else if (family === "A19") {
      if (policies.length !== 1 || visible.some(slot => slot.type === "B38")) fail("An A19 legal page needs one policy document and no sitemap block before publication.");
      const record = blocks[policies[0].ref];
      if (record.publishedRevision > 0) validateBlock(record.published, record.published, publicPaths);
    } else if (policies.length) fail("Publish policy documents on an A19 legal page.");
  }
  const compactBlog = previous.template === handoffBlogTemplateId;
  if (visible[0]?.type !== (compactBlog ? "B21" : "B01") || visible.some((slot, index) => slot.type === "B17" && index !== visible.length - 1)) fail("Keep the introduction first and any conversion handoff last.");
  let breadcrumbParents = previous.breadcrumbParents;
  if (value.breadcrumbParents !== undefined) {
    if (!Array.isArray(value.breadcrumbParents) || value.breadcrumbParents.length > 5) fail("Use at most five parent breadcrumbs.");
    const paths = publicPaths;
    breadcrumbParents = value.breadcrumbParents.map(item => {
      if (!item || typeof item !== "object" || !paths.includes(item.href)) fail("Choose an existing parent breadcrumb destination.");
      return {label:text(item.label,"Breadcrumb label",100),href:item.href as string};
    });
  }
  let article: ArticleMetadata | undefined;
  try { article = value.article === undefined ? previous.article : validateArticle(value.article); } catch (error) { fail(error instanceof Error ? error.message : "Invalid article metadata."); }
  const handoff = article?.handoff;
  if (compactBlog) {
    if (!handoff || previous.id !== handoffBlogPageId(handoff.postId) || Object.entries(handoff).some(([key, value]) => previous.article?.handoff?.[key as keyof typeof handoff] !== value)) fail("Keep the exact source article identity and byline metadata.");
    const slot = visible[0];
    if (slot.ref || !allowIncomplete) {
      const block = blocks[slot.ref]?.draft;
      if (slot.ref !== handoffBlogBodyId(handoff.postId) || !block?.richBody?.markdown || block.richBody.headingOffset !== 0 || !handoffBlogBodyMatches(block.richBody.markdown, handoff.title)) fail("Choose the source-bound article body with its original top-level headline.");
    }
  } else if (handoff) fail("Use the handoff Markdown layout for an original imported blog article.");
  return { ...previous, ...(breadcrumbParents ? { breadcrumbParents } : {}), ...(value.breadcrumbLabel !== undefined ? { breadcrumbLabel: text(value.breadcrumbLabel, "Breadcrumb label", 100) } : {}), title: text(value.title, "SEO title", 150), description: text(value.description, "Description", 320), intent: text(value.intent, "Canonical intent", 500), placements, ...(article ? { article } : {}) };
}
