/** Offline route and fragment plan. It never approves, publishes or connects to storage. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { constants } from "node:fs";
import { open, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseVerifiedBackup } from "./h06-backup-plan.mjs";
import { canonicalOrigin, canonicalPath } from "../src/lib/canonical-url";
import { services as catalogue } from "../src/data/services";
import { handoffBlogPageId } from "../src/lib/blocks/editorial";
import { ensureEditorialListings } from "../src/lib/blocks/editorial-listing-seed";
import { isEvidenceType, visibleEvidence } from "../src/lib/blocks/evidence";
import { importBaseline, importHash } from "../src/lib/blocks/handoff-import";
import { ensureLocationPages } from "../src/lib/blocks/location-seed";
import { internalRichTarget, richDestinations } from "../src/lib/blocks/rich-content";
import { richPageAnchors } from "../src/lib/blocks/rich-publication";
import { ensureServicesDirectory } from "../src/lib/blocks/services-directory-seed";
import { isPublishedComposition, publishedRouteIndex } from "../src/lib/public-routes";
import type { BlockContent, CompositionStore, PageComposition } from "../src/lib/blocks/schema";
import type { Service } from "../src/types/content";

type ScopeReceipt = {
  workspaceId: string; projectRef: string; revision: number; path: string;
  fileSha256: string; contentSha256: string; baseline: string; projectionCounts: Record<string, number>; serviceCount: number;
};
type SourceRoute = { item_id: string; canonical: string };
type DirectedGraph = Map<string, Set<string>>;
type DependencyGroup = { id: string; items: string[]; requires: string[] };

const root = fileURLToPath(new URL("../", import.meta.url));

async function privateBytes(path: string) {
  const file = await open(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | constants.O_NONBLOCK);
  try {
    const stat = await file.stat();
    assert.ok(stat.isFile() && (process.platform === "win32" || (stat.mode & 0o077) === 0), "Use owner-only regular receipt and backup files.");
    return await file.readFile();
  } finally {
    await file.close();
  }
}

function sourceRoutes(routes: SourceRoute[], store: CompositionStore) {
  const ids = new Set(routes.map(item => item.item_id));
  const byPath = new Map(routes.map(item => [item.canonical, item.item_id]));
  const declared = new Map<string, string>();
  assert.equal(routes.length, 261, "Expected the exact 61 pages and 200 posts.");
  assert.equal(ids.size, routes.length, "Duplicate source item.");
  assert.equal(byPath.size, routes.length, "Duplicate source path.");
  assert.equal([...ids].filter(id => /^page-0(?:0[1-9]|[1-5][0-9]|6[01])$/.test(id)).length, 61);
  assert.equal([...ids].filter(id => /^blog-[A-Z][1-9]\d{0,2}$/.test(id)).length, 200);
  for (const receipt of Object.values(store.handoffImports ?? {})) {
    for (const target of receipt.futureTargets ?? []) {
      const path = canonicalPath(target.path);
      assert.ok(path && byPath.get(path) === target.itemId, "Manifest and source-bound route receipt disagree.");
      declared.set(path, target.itemId);
    }
  }
  assert.equal(declared.size, byPath.size, "Backup is missing source-bound route reservations.");
  return byPath;
}

function pageBlocks(store: CompositionStore, page: PageComposition, snapshot: "draft" | "published") {
  return page.placements.flatMap(slot => {
    const block = slot.enabled && store.blocks[slot.ref]?.[snapshot];
    return block ? [block] : [];
  });
}

function anchorContract(store: CompositionStore, page: PageComposition, blocks: BlockContent[]) {
  return new Set(richPageAnchors(blocks.filter(block => !isEvidenceType(block.type) || visibleEvidence(block.type, block.evidence, page).length > 0), store));
}

function destinations(value: unknown, links: Set<string>) {
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    if (typeof child === "string" && (key === "href" || key.endsWith("Href") || key === "mainServicePath")) links.add(child);
    else if (typeof child === "object") destinations(child, links);
  }
}

function reachable(graph: DirectedGraph, start: string) {
  const seen = new Set<string>();
  const pending = [start];
  for (const id of pending) {
    if (seen.has(id)) continue;
    seen.add(id);
    pending.push(...graph.get(id)!);
  }
  return seen;
}

function targetFirst(graph: DirectedGraph) {
  const reach = new Map([...graph.keys()].sort().map(id => [id, reachable(graph, id)]));
  const groupOf = new Map<string, string>();
  const groups = new Map<string, DependencyGroup>();
  for (const [id, targets] of reach) {
    if (groupOf.has(id)) continue;
    const items = [...targets].filter(other => reach.get(other)!.has(id)).sort();
    groups.set(id, { id, items, requires: [] });
    items.forEach(item => groupOf.set(item, id));
  }
  for (const group of groups.values()) {
    group.requires = [...new Set(group.items.flatMap(item => [...graph.get(item)!].map(target => groupOf.get(target)!)))].filter(id => id !== group.id).sort();
  }
  const waves: DependencyGroup[][] = [];
  while (groups.size) {
    const ready = [...groups.values()].filter(group => group.requires.every(id => !groups.has(id)));
    assert.ok(ready.length, "Dependency groups did not resolve to an acyclic order.");
    ready.forEach(group => groups.delete(group.id));
    waves.push(ready);
  }
  return waves;
}

async function main() {
  const [receiptPath] = process.argv.slice(2);
  assert.ok(receiptPath && process.argv.length === 3, "Usage: node --import tsx scripts/handoff-release-dependencies.mts <private backup receipt.json>");
  const receipt: ScopeReceipt = JSON.parse((await privateBytes(receiptPath)).toString("utf8"));
  const backup = parseVerifiedBackup(await privateBytes(resolve(root, receipt.path)), receipt.fileSha256);
  const { workspace, services } = backup.snapshot;
  assert.ok(receipt.workspaceId === backup.workspaceId && receipt.projectRef && receipt.projectRef === backup.projectRef, "Backup scope does not match its receipt.");
  assert.ok(receipt.revision === workspace.revision && receipt.serviceCount === services.length &&
    receipt.contentSha256 === importHash(backup) && receipt.baseline === importBaseline(workspace.payload, services) &&
    importHash(receipt.projectionCounts) === importHash(backup.projectionCounts), "Backup evidence does not match its receipt.");

  const manifestBytes = await readFile(resolve(root, "docs/handoff-routes/manifest.json"));
  const manifest: { canonical_origin: string; supplied: SourceRoute[] } = JSON.parse(manifestBytes.toString("utf8"));
  assert.equal(manifest.canonical_origin, canonicalOrigin, "Unexpected manifest origin.");
  const inventory = sourceRoutes(manifest.supplied, workspace.payload);
  const publicServices = services.flatMap(record => {
    const service = (record.published ?? catalogue.find(item => item.id === record.draft.id)) as Service | undefined;
    if (!service) return [];
    assert.ok([service.id, service.slug, service.name, service.summary, service.category].every(value => typeof value === "string" && value.trim()), "Invalid service catalogue snapshot.");
    return [service];
  });
  const store = ensureEditorialListings(ensureLocationPages(ensureServicesDirectory(structuredClone(workspace.payload))), publicServices);
  const publicRoutes = publishedRouteIndex(store, publicServices);
  const drafts = new Map<string, PageComposition>();
  const draftBlocks = new Map<string, BlockContent[]>();
  const draftAnchors = new Map<string, Set<string>>();
  const published = new Map<string, Set<string>>();
  for (const record of Object.values(store.pages)) {
    const path = canonicalPath(record.draft.path);
    if (path && inventory.has(path)) {
      assert.ok(!drafts.has(path), "Ambiguous draft ownership: " + path);
      drafts.set(path, record.draft);
      const blocks = pageBlocks(store, record.draft, "draft");
      draftBlocks.set(path, blocks);
      draftAnchors.set(path, anchorContract(store, record.draft, blocks));
    }
    const publicPath = canonicalPath(record.published.path);
    if (publicPath && publicRoutes.get(publicPath) && isPublishedComposition(record)) {
      published.set(publicPath, anchorContract(store, record.published, pageBlocks(store, record.published, "published")));
    }
  }
  const graph: DirectedGraph = new Map([...inventory.values()].map(id => [id, new Set()]));
  const workspaceIssues = [];
  const missingTargets = [];
  const missingFragments = [];
  const suppliedTargets = [];
  const crossPageFragments = [];
  let reachableTargets = 0;

  for (const [path, item] of inventory) {
    const page = drafts.get(path);
    if (!page) { workspaceIssues.push({ item, path, reason: "missing-source-draft" }); continue; }
    if (item.startsWith("blog-")) {
      const postId = item.slice(5);
      assert.ok(page.id === handoffBlogPageId(postId) && page.article?.handoff?.postId === postId, "Blog source identity mismatch: " + item);
    }
    const enabled = draftBlocks.get(path)!;
    const links = new Set<string>();
    destinations(page.breadcrumbParents, links);
    destinations(page.article?.handoff, links);
    for (const block of enabled) {
      destinations(block, links);
      for (const href of richDestinations(block)) links.add(href);
    }
    const ownAnchors = draftAnchors.get(path)!;
    for (const href of links) {
      const target = internalRichTarget(href);
      if (!target) continue;
      const destination = target.path ? canonicalPath(target.path) : path;
      const fragment = decodeURIComponent(target.hash);
      if (!destination) { workspaceIssues.push({ item, path, reason: "invalid-internal-destination" }); continue; }
      const same = destination === path;
      const targetItem = inventory.get(destination);
      const routed = publicRoutes.get(destination);
      const pending = !same && !routed;
      const draftTarget = drafts.get(destination);
      const publicAnchors = published.get(destination);
      if (!same && routed) reachableTargets++;
      if (pending && targetItem && draftTarget && !publicRoutes.has(destination)) {
        graph.get(item)!.add(targetItem);
        suppliedTargets.push({ item, destination, targetItem });
      } else if (pending) {
        missingTargets.push({ item, destination, targetItem, reason: publicRoutes.has(destination) ? "ambiguous-public-owner" : "no-bound-source-draft" });
      }
      if (!fragment) continue;
      if (!same) crossPageFragments.push({ item, destination, fragment, currentPublicContract: !!publicAnchors?.has(fragment) });
      if (same ? ownAnchors.has(fragment) : publicAnchors?.has(fragment)) continue;
      const draftHasFragment = !same && !!draftAnchors.get(destination)?.has(fragment);
      if (routed && targetItem && draftHasFragment) graph.get(item)!.add(targetItem);
      missingFragments.push({ item, destination, fragment, targetItem, draftHasFragment, reason: same ? "absent-from-source-draft-contract" :
        routed && publicAnchors ? "absent-from-published-contract" : routed ? "public-fallback-needs-http-verification" : "destination-not-public" });
    }
  }
  const waves = targetFirst(graph);
  console.log(JSON.stringify({ schema: 1, mode: "offline-route-dependency-plan", revision: workspace.revision,
    backupFileSha256: receipt.fileSha256, manifestSha256: createHash("sha256").update(manifestBytes).digest("hex"), sourcePages: 61, sourcePosts: 200,
    currentPublicRoutes: [...publicRoutes.values()].filter(Boolean).length,
    sourceRoutesAlreadyPublic: [...inventory.keys()].filter(path => publicRoutes.get(path)).length,
    reachableTargets, suppliedTargetDependencies: suppliedTargets.length, suppliedTargets,
    workspaceIssues, missingTargets, missingFragments, crossPageFragments, waves,
    limits: ["Fragment comparisons use the CMS anchor contract. Verify the installed renderer and HTTP output before release.",
      "A dependency wave is an order for review. Editorial, legal, media, geography, delivery and publication checks still apply."] }, null, 2));
}

main().catch(error => {
  console.error(error instanceof Error && !(error instanceof SyntaxError) ? error.message : "Invalid dependency plan input.");
  process.exitCode = 1;
});
