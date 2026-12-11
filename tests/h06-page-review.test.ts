import assert from "node:assert/strict";
import test from "node:test";
import { applyCompositionCommand } from "../src/lib/blocks/commands";
import { slotsFor, supportsBlock } from "../src/lib/blocks/schema";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { baseBlock, publishScopeRecord, scopeCommand, scopeServices } from "./scope-fixtures";

function fixture() {
  const store = seedCompositions();
  const pageId = "lease-national";
  const record = store.pages[pageId];
  record.version = 1;
  record.publishedRevision = 1;
  const layoutId = "qa-reassurance-layout";
  scopeCommand(store, "templates", layoutId, "create", {
    id: layoutId,
    name: "Reassurance review fixture",
    description: "Synthetic A03 review layout",
    referenceId: "A03",
    placements: slotsFor("A03").map((slot, index) => ({ ...slot, id: `fixture-slot-${index}` })),
  });
  publishScopeRecord(store, "templates", layoutId);
  assert.ok(store.templates[layoutId].publishedRevision);

  const layout = new FormData();
  layout.set("action", "change-template");
  layout.set("version", String(record.version));
  layout.set("template", layoutId);
  layout.set("owner", "Synthetic reviewer");
  layout.set("source", "Synthetic review fixture");
  applyCompositionCommand(store, "pages", pageId, layout, "Synthetic reviewer", scopeServices);

  const block = {
    ...baseBlock("qa-private-b18", "B18"),
    body: "  Exact reassurance copy.  ",
    authored: {
      schema: 1 as const,
      groups: [{ id: "conditions", title: "Conditions", introduction: "", items: [{
        id: "condition",
        title: "",
        text: "This copy is waiting for policy approval.",
        serviceId: "",
        links: [{ label: "Discuss scope", href: "/get-a-free-quote", summary: "" }],
      }] }],
    },
  };
  scopeCommand(store, "blocks", block.id, "create", block);
  const draft = structuredClone(record.draft);
  const placement = draft.placements.find((slot) => slot.type === "B18")!;
  placement.enabled = true;
  placement.ref = block.id;
  scopeCommand(store, "pages", pageId, "save", draft);
  return { store, pageId, record, block };
}

test("staff can request page review of exact private B18 copy while approval and publication stay gated", () => {
  const { store, pageId, record, block } = fixture();
  const published = structuredClone(record.published);
  const draft = structuredClone(record.draft);
  scopeCommand(store, "pages", pageId, "review");
  assert.equal(record.status, "review");
  assert.deepEqual(record.draft, draft);
  assert.deepEqual(store.blocks[block.id].draft, block);
  assert.equal(store.blocks[block.id].publishedRevision, 0);
  assert.throws(() => scopeCommand(store, "pages", pageId, "approve"), /B18: choose a supported content record/);
  assert.equal(record.status, "review");

  // Check the publish validator directly with a synthetic old approval state.
  record.status = "approved";
  assert.throws(() => scopeCommand(store, "pages", pageId, "publish"), /B18: choose a supported content record/);
  assert.deepEqual(record.published, published);
  assert.equal(record.publishedRevision, 1);
  assert.equal(supportsBlock("B18"), false);
});

test("private B18 page review still requires a matching record and eligible links", () => {
  const { store, pageId, record, block } = fixture();
  const placement = record.draft.placements.find((slot) => slot.type === "B18")!;
  for (const invalidRef of ["", "lease-key-facts"]) {
    placement.ref = invalidRef;
    assert.throws(() => scopeCommand(store, "pages", pageId, "review"), /B18: choose a supported content record/);
  }
  placement.ref = block.id;
  store.blocks[block.id].draft.authored!.groups[0].items[0].links[0].href = "/private-review-only";
  assert.throws(() => scopeCommand(store, "pages", pageId, "review"), /eligible|published|destination/i);
  store.blocks[block.id].draft.authored!.groups[0].items[0].links[0].href = "/get-a-free-quote";
  const evidence = baseBlock("qa-private-b11", "B11");
  scopeCommand(store, "blocks", evidence.id, "create", evidence);
  const evidencePlacement = record.draft.placements.find((slot) => slot.type === "B11")!;
  evidencePlacement.enabled = true;
  evidencePlacement.ref = evidence.id;
  assert.throws(() => scopeCommand(store, "pages", pageId, "review"), /B11: choose a supported content record/);
  assert.equal(record.status, "draft");
});

test("authored B20 contents can enter review without duplicating a generic description", () => {
  const store = seedCompositions();
  const contents = {
    ...baseBlock("qa-checklist-contents", "B20"),
    body: "",
    contents: [{ label: "  Checklist from the original source  ", targetType: "B19", occurrence: 0 }],
  };
  scopeCommand(store, "blocks", contents.id, "create", contents);
  const reviewed = scopeCommand(store, "blocks", contents.id, "review");
  assert.equal(reviewed.status, "review");
  assert.equal(reviewed.publishedRevision, 0);
  assert.deepEqual(reviewed.draft, contents);

  for (const [id, content] of [
    ["qa-bare-contents", undefined],
    ["qa-empty-contents", []],
    ["qa-unlabelled-contents", [{ label: " ", targetType: "B19", occurrence: 0 }]],
  ] as const) {
    const draft = { ...contents, id, contents: content };
    scopeCommand(store, "blocks", id, "create", draft);
    assert.throws(() => scopeCommand(store, "blocks", id, "review"), /Description: enter text/);
    assert.equal(store.blocks[id].status, "draft");
  }
});

test("used templates accept JSONB key order and still fence real structural edits", () => {
  const { store, record } = fixture();
  const id = record.draft.template;
  const template = store.templates[id];
  // JSONB can return object keys in a different order from validateTemplate.
  for (const value of [template.draft, template.published]) {
    value.placements = value.placements.map(({ id, block, rule, contract }) => ({ id, rule, block, contract }));
  }
  const draft = { ...template.draft, name: "Renamed by the reviewer" };
  scopeCommand(store, "templates", id, "save", draft);
  assert.equal(scopeCommand(store, "templates", id, "review").status, "review");
  const edited = structuredClone(store.templates[id].draft);
  edited.placements[1].contract += " Revised slot instructions.";
  assert.throws(() => scopeCommand(store, "templates", id, "save", edited), /Pages use this template/);
  const reordered = structuredClone(store.templates[id].draft);
  [reordered.placements[1], reordered.placements[2]] = [reordered.placements[2], reordered.placements[1]];
  assert.throws(() => scopeCommand(store, "templates", id, "save", reordered), /Pages use this template/);
});
