import { isDeepStrictEqual } from "node:util";
import { canonicalPath } from "@/lib/canonical-url";
import regionDrafts from "@/data/handoff-region-service-drafts.json";
import { sydney } from "@/data/locations";
import { isPublishedComposition, publishedRouteIndex } from "@/lib/public-routes";
import type { Service } from "@/types/content";
import { applyCompositionCommand, pageDependencies, publicLinks, type RecordKind } from "./commands";
import { editorialPublicationIssues, handoffBlogPageId } from "./editorial";
import { evidenceCollectionIssues, evidenceContextIssue, evidenceSourceConflicts } from "./evidence";
import type { ImportSnapshot } from "./handoff-storage";
import { mediaSlotPermitted } from "./media-slots";
import { policyDependency, policyReferenceIssue } from "./policy";
import { richPageIssues } from "./rich-publication";
import { supportsBlock, templatePublicationIssues, validateBlock, validatePage, validateTemplate, type CompositionStore, type PageComposition, type Revision } from "./schema";
import { publishedScopeSources, resolveChecklist, scopeDependency } from "./scope";

type Selection = { itemId: string; expectedVersion: number };
type Issue = { kind: RecordKind | "incoming"; id: string; reason: string };
type Ownership = { [K in RecordKind]: Set<string> };
type RecordRef = { kind: RecordKind; id: string };

function blocksOn(store: CompositionStore, page: PageComposition) {
  return page.placements.flatMap(slot => slot.enabled && store.blocks[slot.ref] ? [store.blocks[slot.ref].published] : []);
}

function hasPendingChange(record: Revision<unknown>) {
  return record.publishedRevision === 0 || record.status !== "published" || !isDeepStrictEqual(record.published, record.draft);
}

/** Predictions belong only to the isolated dependency view. No planned workflow state is fabricated. */
function viewRecord<T>(record: Revision<T>): Revision<T> {
  if (!hasPendingChange(record)) return record;
  const remaining = { draft: 3, review: 2, approved: 1, published: 0 }[record.status];
  return { ...record, published: record.draft, publishedRevision: record.version + remaining };
}

function sourceAuthority(store: CompositionStore) {
  const routes = new Map<string, string>();
  const owned: Ownership = { pages: new Set(), blocks: new Set(), templates: new Set() };
  for (const [key, receipt] of Object.entries(store.handoffImports ?? {})) {
    if (!/^(?:h06|h07)-/.test(key)) continue;
    for (const target of receipt.futureTargets ?? []) {
      const path = canonicalPath(target.path);
      if (!path || (routes.has(target.itemId) && routes.get(target.itemId) !== path)) throw new Error(`Conflicting source route for ${target.itemId}.`);
      routes.set(target.itemId, path);
    }
    for (const output of receipt.outputs) owned[output.kind].add(output.id);
  }
  return { routes, owned };
}

function normalWorkflow(snapshot: ImportSnapshot, refs: RecordRef[], paths: string[]) {
  const work = structuredClone(snapshot.workspace.payload);
  for (const { kind, id } of refs) {
    const record = work[kind][id];
    for (const [status, action] of [["draft", "review"], ["review", "approve"], ["approved", "publish"]] as const) {
      if (record.status !== status) continue;
      const form = new FormData();
      form.set("action", action);
      form.set("version", String(record.version));
      try {
        applyCompositionCommand(work, kind, id, form, "Offline release rehearsal", snapshot.services, paths);
      } catch (error) {
        return { result: "blocked" as const, kind, id, action, reason: error instanceof Error ? error.message : "Workflow refused the change." };
      }
    }
  }
  return { result: "passed-on-clone" as const };
}

/** Inspect current source-bound drafts as one hypothetical final state. Returns evidence, never a write plan. */
export function rehearseHandoffReleaseGroup(snapshot: ImportSnapshot, sources: ReadonlyMap<string, string>, requested: readonly Selection[],
    mediaHolds: ReadonlyMap<string, number>, publicServices: readonly Service[]) {
  const current = snapshot.workspace.payload;
  const { routes, owned } = sourceAuthority(current);
  if (!requested.length || new Set(requested.map(item => item.itemId)).size !== requested.length) throw new Error("Choose distinct source items for this rehearsal.");

  const view = structuredClone(current);
  const picked: Ownership = { pages: new Set(), blocks: new Set(), templates: new Set() };
  const issues: Issue[] = [];
  const pages = requested.map(({ itemId, expectedVersion }) => {
    const path = sources.get(itemId);
    if (!path || routes.get(itemId) !== path) throw new Error(`No matching source receipt for ${itemId}.`);
    const records = Object.values(current.pages).filter(record => canonicalPath(record.draft.path) === path);
    const record = records[0];
    if (records.length !== 1 || !owned.pages.has(record.draft.id)) throw new Error(`Unbound or ambiguous draft for ${itemId}.`);
    if (record.version !== expectedVersion) throw new Error(`Stale draft version for ${itemId}.`);
    if (itemId.startsWith("blog-") && (record.draft.id !== handoffBlogPageId(itemId.slice(5)) || record.draft.article?.handoff?.postId !== itemId.slice(5))) {
      throw new Error(`Article source identity changed for ${itemId}.`);
    }
    const page = record.draft;
    if (isPublishedComposition(record) && (record.published.id !== page.id || canonicalPath(record.published.path) !== path ||
      record.published.serviceId !== page.serviceId || record.published.localityId !== page.localityId || record.published.listingServiceId !== page.listingServiceId)) {
      issues.push({ kind: "pages", id: page.id, reason: "The draft changes an existing public identity, route, or service context." });
    }
    picked.pages.add(page.id);
    if (current.templates[page.template]) picked.templates.add(page.template);
    for (const slot of page.placements.filter(slot => slot.enabled)) {
      if (current.blocks[slot.ref]) picked.blocks.add(slot.ref);
      else issues.push({ kind: "pages", id: page.id, reason: `Missing enabled block ${slot.slot || slot.type}.` });
    }
    const held = mediaHolds.get(itemId);
    if (itemId.startsWith("page-") && held === undefined) issues.push({ kind: "pages", id: page.id, reason: "Source media disposition is missing." });
    if (held) issues.push({ kind: "pages", id: page.id, reason: `${held} source media mappings remain held in the release ledger.` });
    return { itemId, path, id: page.id, version: record.version, status: record.status };
  });

  const projected: RecordRef[] = [];
  function include(kind: RecordKind, id: string) {
    const record = current[kind][id];
    if (!hasPendingChange(record)) return;
    if (!owned[kind].has(id)) { issues.push({ kind, id, reason: "Pending dependency has no H06 or H07 import receipt." }); return; }
    if (!record.version || !record.owner || !record.source || record.status === "published") {
      issues.push({ kind, id, reason: "Pending dependency has no saved owner, source, or valid workflow state." }); return;
    }
    projected.push({ kind, id });
    if (kind === "templates") view.templates[id] = viewRecord(current.templates[id]);
    else if (kind === "blocks") view.blocks[id] = viewRecord(current.blocks[id]);
    else view.pages[id] = viewRecord(current.pages[id]);
  }
  for (const kind of ["templates", "blocks", "pages"] as const) {
    for (const id of picked[kind]) include(kind, id);
  }

  const servicePaths = publicServices.map(service => "/services/" + service.slug);
  const beforeIndex = publishedRouteIndex(current, publicServices);
  const proposedIndex = publishedRouteIndex(view, publicServices);
  const beforePaths = publicLinks(current, servicePaths).filter(path => beforeIndex.get(canonicalPath(path)!));
  const paths = publicLinks(view, servicePaths).filter(path => proposedIndex.get(canonicalPath(path)!));
  const oldScopes = publishedScopeSources(current);
  const scopes = publishedScopeSources(view);
  const publishedBlocks = Object.values(current.blocks).filter(record => record.publishedRevision > 0).map(record => record.published);
  const serviceIds = new Set(snapshot.services.map(service => service.draft.id));
  const publicConsumers = new Set(Object.values(current.pages).filter(isPublishedComposition).flatMap(record =>
    record.published.placements.filter(slot => slot.enabled).map(slot => slot.ref)));
  const addIssue = (kind: Issue["kind"], id: string, reason: string | null) => { if (reason) issues.push({ kind, id, reason }); };
  const check = (kind: RecordKind, id: string, validate: () => unknown) => {
    try { validate(); } catch (error) { addIssue(kind, id, error instanceof Error ? error.message : "Validation failed."); }
  };

  for (const { kind, id } of projected) {
    if (kind === "templates") {
      const template = view.templates[id].published;
      check(kind, id, () => validateTemplate(template, current.templates[id].draft));
      if (!isDeepStrictEqual(template.placements, current.templates[id].published.placements) &&
        Object.values(current.pages).some(record => record.draft.template === id || record.published.template === id)) {
        addIssue(kind, id, "An in-use template's slot structure cannot change. Use a new reviewed variant.");
      }
      for (const issue of templatePublicationIssues(template)) addIssue(kind, id, issue);
    }
    if (kind !== "blocks") continue;
    const block = view.blocks[id].published;
    const original = current.blocks[id];
    check(kind, id, () => validateBlock(block, original.draft, paths));
    if (!supportsBlock(block.type)) addIssue(kind, id, "This block's public renderer is unavailable.");
    const referencedServices = [...(block.authored?.groups ?? []).flatMap(group => group.items.map(item => item.serviceId)),
      ...(block.listing?.filters ?? []).flatMap(filter => filter.serviceIds), ...(block.evidence?.entries ?? []).map(entry => entry.serviceId)];
    if (referencedServices.some(serviceId => serviceId && !serviceIds.has(serviceId))) addIssue(kind, id, "A referenced service identity is unavailable.");
    if (block.evidence?.entries.some(entry => entry.localityId && entry.localityId !== sydney.id)) addIssue(kind, id, "Evidence needs an existing verified locality.");
    if (block.mediaSlots?.entries.some(entry => !mediaSlotPermitted(entry))) addIssue(kind, id, "Media still needs provenance, permission, or review.");
    if (block.evidence && evidenceSourceConflicts(block, Object.entries(view.blocks).filter(([other, record]) => other !== id && record.publishedRevision > 0).map(([, record]) => record.published))) {
      addIssue(kind, id, "Evidence conflicts with another published source record.");
    }
    if (block.scope && !snapshot.services.some(service => service.published?.id === block.scope!.serviceId)) addIssue(kind, id, "Publish the scope's service first.");
    if (block.policy && publishedBlocks.some(other => other.reassurance?.policyId === id)) addIssue(kind, id, "A published reassurance pins this policy. Use a new reviewed variant.");
    if (block.scope && publishedBlocks.some(other => other.checklist?.scopeId === id)) addIssue(kind, id, "A published checklist pins this scope. Use a new reviewed variant.");
    if (block.scope && Object.values(view.blocks).some(record => record.publishedRevision > 0 && record.published.id !== id &&
      record.published.scope?.serviceId === block.scope!.serviceId && record.published.scope?.version === block.scope!.version)) {
      addIssue(kind, id, "Use a unique published scope version for this service.");
    }
    const pin = block.checklist ? scopeDependency(block, view) : block.reassurance ? policyDependency(block, view) : null;
    if (pin && original.status === "approved" && original.approvedDependencies !== JSON.stringify(pin)) addIssue(kind, id, "Dependency changed after approval.");
    if (block.checklist && !resolveChecklist(block, scopes, view.blocks[block.checklist.scopeId]?.published.scope?.serviceId || "")) {
      addIssue(kind, id, "The exact checklist scope revision is unavailable.");
    }
    if (original.publishedRevision > 0 && publicConsumers.has(id)) {
      const oldPolicy = original.published.reassurance;
      const newPolicy = block.reassurance;
      if (oldPolicy && newPolicy && (oldPolicy.policyId !== newPolicy.policyId || oldPolicy.policyRevision !== newPolicy.policyRevision || oldPolicy.policyHref !== newPolicy.policyHref)) {
        addIssue(kind, id, "Public pages use this policy pin. Use a new reviewed variant.");
      }
      const oldScope = original.published.checklist;
      const newScope = block.checklist;
      if (oldScope && newScope && (oldScope.scopeId !== newScope.scopeId || oldScope.scopeRevision !== newScope.scopeRevision)) {
        addIssue(kind, id, "Public pages use this checklist pin. Use a new reviewed variant.");
      }
    }
    addIssue(kind, id, policyReferenceIssue(block, view));
  }

  for (const { id, path } of pages) {
    const original = current.pages[id];
    const page = original.draft;
    if (!proposedIndex.get(path)) addIssue("pages", id, "The candidate has no unambiguous public route.");
    if (regionDrafts.pages.some(region => `h06-${region.itemId}` === id)) addIssue("pages", id, "Verify and bind the actual region relationship first.");
    if (page.article?.handoff && !paths.includes(page.article.handoff.mainServicePath)) addIssue("pages", id, "The exact article main destination is outside the release closure.");
    if (view.templates[page.template] && !view.templates[page.template].publishedRevision) addIssue("pages", id, "The custom template is outside the release closure.");
    check("pages", id, () => validatePage(page, page, view.blocks, view.templates, true, false, paths));
    for (const slot of page.placements.filter(slot => slot.enabled)) {
      const record = view.blocks[slot.ref];
      if (!record?.publishedRevision) { addIssue("pages", id, `Block ${slot.ref || slot.type} is outside the release closure.`); continue; }
      const block = record.published;
      addIssue("pages", id, evidenceContextIssue(block.type, block.evidence, page));
      addIssue("pages", id, policyReferenceIssue(block, view));
      if (block.scope && block.scope.serviceId !== page.serviceId) addIssue("pages", id, "Scope service differs from the page context.");
      if (block.checklist && !resolveChecklist(block, scopes, page.serviceId)) addIssue("pages", id, "The checklist pin does not match this page's service context.");
    }
    const blocks = blocksOn(view, page);
    const family = view.templates[page.template]?.published.referenceId || page.template;
    for (const reason of [...evidenceCollectionIssues(blocks), ...editorialPublicationIssues(page, blocks, family), ...richPageIssues(page, blocks, view, paths)]) {
      addIssue("pages", id, reason);
    }
    if (original.status === "approved" && original.approvedDependencies !== pageDependencies(page, view)) addIssue("pages", id, "Page dependencies have changed since approval.");
  }

  const changed = new Set(projected.map(ref => `${ref.kind}:${ref.id}`));
  for (const record of Object.values(current.pages)) {
    if (!isPublishedComposition(record) || picked.pages.has(record.published.id)) continue;
    const page = record.published;
    const oldBlocks = blocksOn(current, page);
    if (changed.has(`templates:${page.template}`) || oldBlocks.some(block => changed.has(`blocks:${block.id}`))) {
      addIssue("incoming", page.id, "A shared record would change an existing public page outside the release group.");
    }
    for (const block of oldBlocks) {
      if (block.checklist && !resolveChecklist(block, scopes, page.serviceId) && resolveChecklist(block, oldScopes, page.serviceId)) {
        addIssue("incoming", page.id, "The release would invalidate an existing checklist pin.");
      }
      if (policyReferenceIssue(block, view) && !policyReferenceIssue(block, current)) addIssue("incoming", page.id, "The release would invalidate an existing policy pin.");
    }
    const existing = richPageIssues(page, oldBlocks, current, beforePaths);
    for (const reason of richPageIssues(page, blocksOn(view, page), view, paths)) {
      if (!existing.includes(reason)) addIssue("incoming", page.id, reason);
    }
  }

  return {
    mode: "offline-eligibility-rehearsal" as const, revision: snapshot.workspace.revision, pages, projected,
    closureChecksPassed: issues.length === 0, issues,
    normalWorkflow: pages.length === 1 ? normalWorkflow(snapshot, projected, servicePaths) : { result: "requires-atomic-workflow" as const },
    approvalsRecorded: projected.length > 0 && projected.every(ref => current[ref.kind][ref.id].status === "approved"),
  };
}
