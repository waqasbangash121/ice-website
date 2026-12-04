import { createHash } from "node:crypto";
import { applyCompositionCommand, pageDependencies, publicLinks } from "./commands";
import { CompositionInputError, slotsFor, validateBlock, validatePage, validatePublicPath, type BlockContent, type CompositionStore, type PageComposition, type Revision } from "./schema";

export interface DraftBundle {
  importKey: string; topicId: string; promptVersion: string; source: string;
  page: { title: string; description: string; intent: string; path: string; serviceId: string; template: "A10" | "A12"; article: NonNullable<PageComposition["article"]> };
  blocks: BlockContent[];
  base?: { pageId: string; version: number; dependencies: string; blockVersions: Record<string, number> };
}
export function bundleDigest(bundle: DraftBundle) { return createHash("sha256").update(JSON.stringify(bundle)).digest("hex"); }
/** Caller supplies a freshly loaded workspace inside its CAS transaction. Never publishes. */
export function applyDraftBundle(store: CompositionStore, bundle: DraftBundle, actor: string, services: { draft: { id: string } }[], additionalPaths: string[] = []) {
  // Keep caller snapshots untouched on validation failure, including filesystem/unit callers.
  const originalStore = store; store = structuredClone(store);
  if (!/^[a-z0-9-]{8,60}$/.test(bundle.importKey) || !bundle.topicId || bundle.topicId.length > 80 || !bundle.promptVersion || bundle.promptVersion.length > 80 || !bundle.source?.trim() || bundle.source.length > 1000 || JSON.stringify(bundle).length > 160000) throw new CompositionInputError("Invalid draft import identity or size.");
  if (!["A10", "A12"].includes(bundle.page.template) || !services.some(s => s.draft.id === bundle.page.serviceId)) throw new CompositionInputError("Choose a supported editorial family and existing service.");
  const digest = bundleDigest(bundle);
  const existingImport = Object.values(store.pages).find(p => p.draft.generation?.importKey === bundle.importKey);
  if (existingImport) {
    if (existingImport.draft.generation?.digest !== digest) throw new CompositionInputError("This import identity already contains different content.");
    return { pageId: existingImport.draft.id, replayed: true };
  }
  const id = bundle.base?.pageId || `auto-${bundle.importKey}`;
  const original = bundle.base ? store.pages[id] : undefined;
  if (bundle.base && (!original || original.version !== bundle.base.version || pageDependencies(original.draft, store) !== bundle.base.dependencies || Object.entries(bundle.base.blockVersions).some(([key, version]) => store.blocks[key]?.version !== version))) throw new CompositionInputError("The article or its dependencies changed. Rebase the proposal before importing.");
  const targetTemplate = original?.draft.template || bundle.page.template;
  const targetFamily = store.templates[targetTemplate]?.published.referenceId || targetTemplate;
  if (original && (original.draft.path !== bundle.page.path || targetFamily !== bundle.page.template || original.draft.serviceId !== bundle.page.serviceId)) throw new CompositionInputError("Refresh cannot change article identity, route, family or service.");
  if (!original) {
    validatePublicPath(bundle.page.path);
    if (Object.hasOwn(store.pages, id) || Object.values(store.pages).some(p => p.draft.path === bundle.page.path || p.published.path === bundle.page.path)) throw new CompositionInputError("This URL is already reserved. Refresh its existing page instead.");
  }
  const slots = slotsFor(targetTemplate, store.templates, true); const seen = new Set<string>();
  if (new Set(slots.map(slot => slot.block)).size !== slots.length) throw new CompositionInputError("A custom layout with repeated block types needs a manually composed refresh.");
  if (!Array.isArray(bundle.blocks) || bundle.blocks.length > slots.length || Object.keys(store.blocks).length + bundle.blocks.length > 1000 || (!original && Object.keys(store.pages).length >= 1000)) throw new CompositionInputError("Draft bundle exceeds the workspace limits.");
  const refs = new Map<string, string>();
  for (const candidate of bundle.blocks) {
    if (seen.has(candidate.type) || !slots.some(s => s.block === candidate.type) || !["B01", "B02", "B15", "B16", "B17", "B21", "B23", "B24"].includes(candidate.type)) throw new CompositionInputError("Use one supported record per editorial slot.");
    seen.add(candidate.type); const blockId = `auto-${bundle.importKey}-${candidate.type.toLowerCase()}`;
    if (Object.hasOwn(store.blocks, blockId)) throw new CompositionInputError("Generated block identity is already reserved.");
    const content = validateBlock({ ...candidate, id: blockId }, { ...candidate, id: blockId }, publicLinks(store, additionalPaths));
    const form = new FormData(); for (const [key, value] of Object.entries({ action: "create", newId: blockId, content: JSON.stringify(content), owner: actor, source: bundle.source })) form.set(key, value);
    applyCompositionCommand(store, "blocks", "new", form, actor, services, additionalPaths); refs.set(candidate.type, blockId);
  }
  for (const slot of slots.filter(s => s.rule === "R")) if (!refs.has(slot.block)) throw new CompositionInputError(`${slot.block} is required by ${bundle.page.template}.`);
  const page: PageComposition = { id, ...bundle.page, template: targetTemplate, placements: slots.map(slot => ({ slot: slot.id, type: slot.block, ref: refs.get(slot.block) || "", enabled: refs.has(slot.block) })), generation: { importKey: bundle.importKey, digest, promptVersion: bundle.promptVersion, topicId: bundle.topicId } };
  const valid = { ...validatePage(page, original?.draft || page, store.blocks, store.templates), generation: page.generation };
  const version = (original?.version || 0) + 1;
  const record: Revision<PageComposition> = original
    ? { ...original, draft: valid, status: "draft", version, source: bundle.source, owner: actor, history: [...original.history, { action: "import-draft", actor, at: new Date().toISOString(), version }] }
    : { draft: valid, published: structuredClone(valid), publishedRevision: 0, version, status: "draft", owner: actor, source: bundle.source, history: [{ action: "import-draft", actor, at: new Date().toISOString(), version }] };
  delete record.approvedDependencies; store.pages[id] = record;
  originalStore.blocks = store.blocks; originalStore.pages = store.pages;
  return { pageId: id, replayed: false };
}
