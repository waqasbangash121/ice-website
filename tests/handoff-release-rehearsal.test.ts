import assert from "node:assert/strict";
import test from "node:test";
import { rehearseHandoffReleaseGroup } from "../src/lib/blocks/handoff-release-rehearsal";
import { homepageSeed } from "../src/lib/blocks/homepage-seed";
import type { ImportSnapshot } from "../src/lib/blocks/handoff-storage";
import type { BlockContent, ManagedTemplate, PageComposition, Revision } from "../src/lib/blocks/schema";

const first = { itemId: "page-001", expectedVersion: 1 };
const second = { itemId: "page-002", expectedVersion: 1 };
const sources = new Map([[first.itemId, "/rehearsal-first/"], [second.itemId, "/rehearsal-second/"]]);
const holds = new Map([[first.itemId, 0], [second.itemId, 0]]);

function record<T>(draft: T, publishedRevision = 0): Revision<T> {
  return { draft, published: structuredClone(draft), publishedRevision, status: publishedRevision ? "published" : "draft",
    version: 1, owner: "Review fixture", source: "Synthetic test fixture", history: [] };
}

function fixture(): ImportSnapshot {
  const store = homepageSeed();
  const layout: ManagedTemplate = { id: "rehearsal-layout", name: "Rehearsal layout", description: "Synthetic cycle fixture", placements: [
    { id: "intro", block: "B01", rule: "R", contract: "Introduction" }, { id: "links", block: "B16", rule: "O", contract: "Related pages" },
  ] };
  store.templates[layout.id] = record(layout, 1);
  const outputs = [];
  for (const [itemId, path] of sources) {
    const id = "release-" + itemId;
    const other = itemId === first.itemId ? second.itemId : first.itemId;
    const intro: BlockContent = { id: id + "-intro", type: "B01", title: "Introduction", body: "Fixture introduction.", eyebrow: "", items: [], links: [] };
    const links: BlockContent = { id: id + "-related", type: "B16", title: "Related", body: "", eyebrow: "", items: [],
      links: [{ label: "Read the related page", href: sources.get(other)! }],
    };
    const page: PageComposition = { id, path, template: layout.id, serviceId: "", title: "Fixture page", description: "Release rehearsal.", intent: "Test release group access.", placements: [
      { slot: "intro", type: "B01", ref: intro.id, enabled: true }, { slot: "links", type: "B16", ref: links.id, enabled: true },
    ] };
    store.pages[id] = record(page);
    store.blocks[intro.id] = record(intro);
    store.blocks[links.id] = record(links);
    outputs.push({ kind: "pages" as const, id, hash: "fixture", beforeHash: null });
    outputs.push(...[intro, links].map(block => ({ kind: "blocks" as const, id: block.id, hash: "fixture", beforeHash: null })));
  }
  store.handoffImports = { "h06-fixture": { digest: "fixture", baseline: "fixture", sourceVersion: "source-test", evidenceHash: "fixture",
    futureTargets: [...sources].map(([itemId, path]) => ({ itemId, path })), projections: [], sources: [], outputs,
  } };
  return { workspace: { revision: 23, payload: store }, services: [] };
}

test("a source-bound cycle closes only inside the rehearsal and never supplies workflow approvals", () => {
  const snapshot = fixture();
  const before = structuredClone(snapshot);
  const one = rehearseHandoffReleaseGroup(snapshot, sources, [first], holds, []);
  assert.equal(one.closureChecksPassed, false);
  assert.equal(one.normalWorkflow.result, "blocked");
  assert.ok(one.issues.some(issue => /published page/.test(issue.reason)));

  const group = rehearseHandoffReleaseGroup(snapshot, sources, [first, second], holds, []);
  assert.deepEqual(group.issues, []);
  assert.equal(group.closureChecksPassed, true);
  assert.equal(group.normalWorkflow.result, "requires-atomic-workflow");
  assert.equal(group.approvalsRecorded, false);
  assert.deepEqual(snapshot, before);
});

test("version or source drift is rejected before modelling a group", () => {
  const snapshot = fixture();
  assert.throws(() => rehearseHandoffReleaseGroup(snapshot, sources, [{ ...first, expectedVersion: 2 }], holds, []), /Stale draft version/);
  assert.throws(() => rehearseHandoffReleaseGroup(snapshot, new Map([[first.itemId, "/revised-without-receipt/"]]), [first], holds, []), /No matching source receipt/);
});

test("an independently valid content record still reports its held source media", () => {
  const snapshot = fixture();
  snapshot.workspace.payload.blocks["release-page-001-related"].draft.links[0].href = "/";
  const mediaHeld = new Map(holds).set(first.itemId, 1);
  const result = rehearseHandoffReleaseGroup(snapshot, sources, [first], mediaHeld, []);
  assert.equal(result.normalWorkflow.result, "passed-on-clone");
  assert.equal(result.closureChecksPassed, false);
  assert.ok(result.issues.some(issue => /source media mappings remain held/.test(issue.reason)));
  assert.equal(snapshot.workspace.payload.pages["release-page-001"].publishedRevision, 0);
});

test("an incoming public fragment is protected when the candidate removes its section", () => {
  const snapshot = fixture();
  const store = snapshot.workspace.payload;
  const page = store.pages["release-page-001"];
  page.publishedRevision = 1;
  page.draft.placements[1].enabled = false;
  store.blocks["release-page-001-related"].publishedRevision = 1;
  const publicBlock = store.blocks["home-coverage"].published;
  publicBlock.inlineLinks = [{ field: "/body", start: 0, end: 7, quote: publicBlock.body.slice(0, 7), href: "/rehearsal-first/#block-b16" }];

  const result = rehearseHandoffReleaseGroup(snapshot, sources, [first], holds, []);
  assert.equal(result.closureChecksPassed, false);
  assert.ok(result.issues.some(issue => issue.kind === "incoming" && issue.id === "homepage" && issue.reason.includes("#block-b16")));
  assert.equal(page.published.placements[1].enabled, true);
});

test("the final view refuses to replace a scope pinned by a published checklist", () => {
  const snapshot = fixture();
  const store = snapshot.workspace.payload;
  const scopeId = "release-page-001-related";
  snapshot.services.push({ draft: { id: "window-cleaning" }, published: { id: "window-cleaning" } });
  const scope = store.blocks[scopeId];
  scope.draft = {
    ...scope.draft, type: "B06", links: [], scope: { schema: 1, serviceId: "window-cleaning", version: "new-scope",
      effectiveOn: "2020-06-01", policyHref: "", conditions: [], groups: [{ id: "room", title: "Room", tasks: [
        { id: "mirror", text: "Clean the mirror", statuses: ["included"], condition: "" },
      ] }],
    },
  };
  scope.published = structuredClone(scope.draft);
  scope.published.scope!.version = "original-scope";
  scope.publishedRevision = 1;
  store.pages["release-page-001"].draft.serviceId = "window-cleaning";
  store.pages["release-page-001"].draft.placements[1].type = "B06";
  store.templates["rehearsal-layout"].draft.placements[1].block = "B06";
  store.templates["rehearsal-layout"].published.placements[1].block = "B06";
  store.blocks["published-checklist"] = record({ id: "published-checklist", type: "B19", title: "Checklist", body: "", eyebrow: "", items: [], links: [],
    checklist: { scopeId, scopeRevision: 1, printLabel: "Print", resetLabel: "Reset", selectionNote: "Choose each completed item." },
  }, 1);

  const result = rehearseHandoffReleaseGroup(snapshot, sources, [first], holds, []);
  assert.equal(result.closureChecksPassed, false);
  assert.ok(result.issues.some(issue => issue.id === scopeId && issue.reason.includes("published checklist pins this scope")));
  assert.equal(scope.published.scope?.version, "original-scope");
});
