import test from "node:test";
import assert from "node:assert/strict";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { applyCompositionCommand } from "../src/lib/blocks/commands";
import { applyHandoffImportIsolated, importHash, planHandoffImport } from "../src/lib/blocks/handoff-import";
import { planHandoffRollback } from "../src/lib/blocks/handoff-storage";
import { syntheticBatch, cycleFixture } from "./handoff-fixtures";
import { baseBlock, scopeCommand } from "./scope-fixtures";
import { settingsRecord } from "../src/lib/site-settings/schema";
const services = [{ draft: { id: "end-of-lease-cleaning" } }];
test("same-batch canonical private cycles import without publishing; normal review still rejects private targets", () => {
  const store = seedCompositions(); const f = cycleFixture(store, services);
  applyHandoffImportIsolated(store, f.batch, services, f.sources, "QA", f.evidence);
  for (const id of ["cycle-page-a", "cycle-page-b"]) assert.equal(store.pages[id].publishedRevision, 0);
  const form = new FormData(); form.set("action", "review"); form.set("version", String(store.blocks['cycle-link-a'].version));
  assert.throws(() => applyCompositionCommand(store, "blocks", "cycle-link-a", form, "QA", services), /published page/);
});
test("source fields, policies, bindings and immutable contexts reject tampering", () => {
  const store = seedCompositions(); const id = Object.keys(store.blocks)[0]; const content = {...store.blocks[id].draft, body:"Synthetic replacement"};
  const f = syntheticBatch(store, services, [{kind:"blocks",id,version:store.blocks[id].version,itemId:"page-test",content}]);
  f.batch.operations[0].content.body="unrelated copy";
  assert.throws(() => planHandoffImport(store,f.batch,services,f.sources,"QA",f.evidence),/exact source/);
  f.batch.operations[0].content.body=content.body;
  f.evidence.holds.push({id:"H001",itemId:"page-test",block:content.type,fieldId:"",instruction:"LEAVE BLANK"});
  f.batch.evidenceHash=importHash(f.evidence);
  assert.throws(() => planHandoffImport(store,f.batch,services,f.sources,"QA",f.evidence),/held/);
  f.evidence.holds=[]; assert.throws(() => planHandoffImport(store,f.batch,services,f.sources,"QA",f.evidence),/policy changed/);
});
test("scoped rollback restores owned records, retains unrelated drafts and fences replay/later edits", () => {
  const store = seedCompositions(); const before=structuredClone(store); const f=cycleFixture(store,services);
  applyHandoffImportIsolated(store,f.batch,services,f.sources,"QA",f.evidence);
  const unrelated=Object.keys(store.blocks).find(id=>!id.startsWith('cycle-'))!;
  store.blocks[unrelated].draft.body="Unrelated later edit";
  const next=planHandoffRollback(store,before,f.batch.key);
  assert.equal(next.blocks[unrelated].draft.body,"Unrelated later edit"); assert.equal(next.pages['cycle-page-a'],undefined);
  assert.throws(()=>planHandoffImport(next,f.batch,services,f.sources,"QA",f.evidence),/rolled back/);
  store.blocks['cycle-link-a'].version++;
  assert.throws(()=>planHandoffRollback(store,before,f.batch.key),/later edit/);
});

test("service fallbacks require explicit compatible composition intent and retain alias service IDs", () => {
  const store=seedCompositions(); const svc=[{draft:{id:'tile-grout-cleaning'},published:{id:'tile-grout-cleaning'}}];
  const source=Object.values(store.pages).find(p=>p.draft.template==='A03')!.draft;
  const content={...source,id:'tile-composition',path:'/services/tile-and-grout-cleaning/',serviceId:'tile-grout-cleaning'};
  const f=syntheticBatch(store,svc,[{kind:'pages',id:content.id,itemId:'page-service',version:null,content}]);
  f.evidence.bindings['page-service']='service:tile-grout-cleaning';f.batch.evidenceHash=importHash(f.evidence);
  assert.throws(()=>planHandoffImport(store,f.batch,svc,f.sources,'QA',f.evidence),/explicit compatible/);
  f.batch.operations[0].compositionServiceId='tile-grout-cleaning';
  const result=planHandoffImport(store,f.batch,svc,f.sources,'QA',f.evidence);
  assert.equal(result.next.pages['tile-composition'].draft.serviceId,'tile-grout-cleaning');
  assert.equal(result.next.pages['tile-composition'].publishedRevision,0);
});
test("existing page IDs, service/locality context and template cannot be replaced by import", () => {
  const store=seedCompositions(); const [id,record]=Object.entries(store.pages)[0];
  for(const change of [{serviceId:'tile-grout-cleaning'},{localityId:'made-up-region'},{template:'A09'}]){
    const content={...record.draft,...change};
    const f=syntheticBatch(store,services,[{kind:'pages',id,version:record.version,itemId:'page-bound',content}]);
    f.evidence.bindings['page-bound']=`page:${id}`;f.batch.evidenceHash=importHash(f.evidence);
    assert.throws(()=>planHandoffImport(store,f.batch,services,f.sources,'QA',f.evidence),/identity, route and context/);
  }
});

test("service revision drift and external canonical rollback links are conflicts", () => {
  const store=seedCompositions();const f=cycleFixture(store,services);
  assert.throws(()=>planHandoffImport(store,f.batch,[{draft:{id:'end-of-lease-cleaning',slug:'changed-service'}}],f.sources,'QA',f.evidence),/dependency drift/);
  const before=structuredClone(store);
  applyHandoffImportIsolated(store,f.batch,services,f.sources,'QA',f.evidence);
  const unrelated=Object.keys(store.blocks).find(id=>!id.startsWith('cycle-'))!;
  store.blocks[unrelated].draft.links=[{label:'New dependent link',href:'/synthetic-a/?campaign=test'}];
  assert.throws(()=>planHandoffRollback(store,before,f.batch.key),/outside canonical link/);
});

test("rollback rejects a tampered backup even when current owned records are untouched", () => {
 const store=seedCompositions(); const id=Object.keys(store.blocks)[0]; const before=structuredClone(store);
 const f=syntheticBatch(store,services,[{kind:'blocks',id,version:store.blocks[id].version,itemId:'page-test',content:{...store.blocks[id].draft,body:'Synthetic exact source'}}]);
 applyHandoffImportIsolated(store,f.batch,services,f.sources,'QA',f.evidence);
 before.blocks[id].draft.body='Tampered restore payload';
 assert.throws(()=>planHandoffRollback(store,before,f.batch.key),/original record/);
});

test("rollback preserves a scope referenced by a later standalone checklist draft", () => {
  const store = seedCompositions();
  const before = structuredClone(store);
  const scope = baseBlock("qa-imported-scope", "B06");
  const fixture = syntheticBatch(store, services, [
    { kind: "blocks", id: scope.id, version: null, itemId: "page-test", content: { ...scope } },
  ]);
  applyHandoffImportIsolated(store, fixture.batch, services, fixture.sources, "QA", fixture.evidence);
  const checklist = {
    ...baseBlock("qa-later-checklist", "B19"),
    checklist: { scopeId: scope.id, scopeRevision: 0, printLabel: "Print", resetLabel: "Reset", selectionNote: "Synthetic selection" },
  };
  scopeCommand(store, "blocks", checklist.id, "create", checklist);
  assert.throws(() => planHandoffRollback(store, before, fixture.batch.key), /checklist scope dependency/);
});

test("rollback retains the last private route declaration used by later navigation", () => {
  const store = seedCompositions();
  const before = structuredClone(store);
  const block = baseBlock("qa-imported-draft", "B01");
  const fixture = syntheticBatch(store, services, [
    { kind: "blocks", id: block.id, version: null, itemId: "page-test", content: { ...block } },
  ]);
  const target = { itemId: "page-future", path: "/synthetic-future-page/" };
  fixture.evidence.routes[target.itemId] = target.path;
  fixture.batch.futureTargets = [target];
  fixture.batch.evidenceHash = importHash(fixture.evidence);
  applyHandoffImportIsolated(store, fixture.batch, services, fixture.sources, "QA", fixture.evidence);
  store.siteSettings = settingsRecord(store);
  store.siteSettings.draft.headerAction = { label: "Future page", href: `/synthetic-future-page?draft=1#details` };
  assert.throws(() => planHandoffRollback(store, before, fixture.batch.key), /withdraw a private link destination/);
  delete store.siteSettings;
  assert.equal(planHandoffRollback(store, before, fixture.batch.key).blocks[block.id], undefined);
});
