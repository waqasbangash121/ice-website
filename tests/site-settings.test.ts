import test from "node:test";
import assert from "node:assert/strict";
import { defaultSiteSettings, settingsRecord, updateSiteSettings, validateSiteSettings } from "../src/lib/site-settings/schema";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { knownLinks } from "../src/lib/blocks/schema";
const paths = [...knownLinks, "/guides", "/blog"];
test("global settings preserve the baseline until publication and reject stale writes", () => {
  const store = seedCompositions(); const pages = structuredClone(store.pages);
  const content = { ...defaultSiteSettings, utilityText: "New shared header", footerNote: "New shared footer" };
  updateSiteSettings(store,{ action: "save", version: 0, content, owner: "QA", source: "Synthetic test" },"QA",paths);
  assert.equal(settingsRecord(store).published.utilityText,defaultSiteSettings.utilityText);
  assert.equal(settingsRecord(store).draft.utilityText,content.utilityText);
  assert.throws(() => updateSiteSettings(store,{ action: "save", version: 0, content, owner: "QA", source: "Test" },"QA",paths), /another tab/);
  assert.throws(() => updateSiteSettings(store,{ action: "publish", version: 1 },"QA",paths), /review/);
  for (const [index,action] of ["review","approve","publish"].entries()) updateSiteSettings(store,{ action,version:index+1 },"QA",paths);
  assert.equal(settingsRecord(store).published.utilityText,content.utilityText);
  assert.equal(settingsRecord(store).history.length,4);
  assert.deepEqual(store.pages,pages);
  updateSiteSettings(store,{ action: "save", version: 4, content: { ...content,utilityText:"Private edit" },owner:"QA",source:"Test" },"QA",paths);
  assert.equal(settingsRecord(store).published.utilityText,content.utilityText);
});
test("navigation validates published destinations, contact links and logos", () => {
  assert.deepEqual(validateSiteSettings(defaultSiteSettings,paths),defaultSiteSettings);
  for (const href of ["//evil.test","javascript:alert(1)","/private","/services#ok#bad"]) assert.throws(() => validateSiteSettings({ ...defaultSiteSettings,headerAction:{ label:"Go",href } },paths));
  assert.throws(() => validateSiteSettings({ ...defaultSiteSettings,phoneHref:"https://evil.test" },paths));
  assert.throws(() => validateSiteSettings({ ...defaultSiteSettings,logo:"https://evil.test/logo.svg" },paths));
  assert.deepEqual(validateSiteSettings({ ...defaultSiteSettings,navigation:[],footerLinks:[] },paths).navigation,[]);
});
