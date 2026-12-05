import test from "node:test";
import assert from "node:assert/strict";
import { ensureServicesDirectory } from "../src/lib/blocks/services-directory-seed";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { validateBlock,validatePage } from "../src/lib/blocks/schema";
import { validatePresentation } from "../src/lib/blocks/presentation";
test("services directory initialization is additive and replay-safe", () => {
  const store = seedCompositions(); const before = structuredClone(store);
  ensureServicesDirectory(store);
  for (const key of ["blocks","pages","templates"] as const) for (const [id,record] of Object.entries(before[key])) assert.deepEqual(store[key][id],record);
  const snapshot = JSON.stringify(store); ensureServicesDirectory(store); assert.equal(JSON.stringify(store),snapshot);
  assert.equal(store.pages["services-directory"].published.path,"/services");
  const page = store.pages["services-directory"].draft;
  assert.equal(validatePage({...page,breadcrumbLabel:"Our catalogue"},page,store.blocks,store.templates).breadcrumbLabel,"Our catalogue");
  assert.throws(() => validatePage({...page,path:"/private"},page,store.blocks,store.templates),/identity/);
  const cards = store.blocks["services-directory-cards"].draft;
  assert.deepEqual(validateBlock(cards,cards).serviceCards,cards.serviceCards);
});
test("catalogue display controls validate shape without changing old defaults", () => {
  assert.deepEqual(validatePresentation({serviceCards:{limit:6,actionLabel:"Explore",emptyText:"None"}},[]),{serviceCards:{limit:6,actionLabel:"Explore",emptyText:"None"}});
  for (const patch of [{groupByCategory:"yes"},{sort:"random"},{showHeading:1},{categoryLabels:[{category:"Home and moving",label:""}]},{categoryLabels:[{category:"Home",label:"One"},{category:"Home",label:"Two"}]}]) assert.throws(() => validatePresentation({serviceCards:{limit:0,actionLabel:"Read",emptyText:"None",...patch}},[]));
});
