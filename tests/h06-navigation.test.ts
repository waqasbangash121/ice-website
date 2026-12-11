import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { siteSettingsLinks } from "../src/lib/blocks/commands";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { defaultSiteSettings, settingsRecord, updateSiteSettings, type SiteSettings } from "../src/lib/site-settings/schema";

test("H06 shell and breadcrumb inputs retain exact source labels and addressable parents", () => {
  execFileSync("python3", ["scripts/h06-navigation.py"]);
  const artifact = JSON.parse(readFileSync(".data/h06/navigation.json", "utf8")) as {
    pages: Record<string, {path: string; labels?: string[]; unresolvedParents?: string[];
      patch?: {breadcrumbLabel: string; breadcrumbParents: {label: string; href: string}[]}}>;
    shellPatch: Partial<SiteSettings>;
  };
  const pages = Object.values(artifact.pages);
  assert.equal(pages.length, 61);
  assert.equal(pages.filter(p => p.patch).length, 50);
  assert.equal(pages.filter(p => p.labels).length, 60);
  assert.deepEqual(artifact.pages["027"].unresolvedParents, ["Melbourne"]);
  assert.equal(artifact.pages["027"].patch, undefined);
  assert.equal(artifact.pages["037"].labels, undefined);
  for (const {labels, patch} of pages) {
    if (!patch) continue;
    assert.deepEqual(["Home", ...patch.breadcrumbParents.map(p => p.label), patch.breadcrumbLabel], labels);
    for (const parent of patch.breadcrumbParents) assert.ok(pages.some(p => p.path === parent.href));
  }
  const store = seedCompositions();
  const settings = {...defaultSiteSettings, ...artifact.shellPatch};
  const draft = updateSiteSettings(store, {
    action: "save", version: 0, owner: "H06 source review", source: "Preserved handoff", content: settings
  }, "Offline verification", pages.map(p => p.path));
  assert.deepEqual(draft.draft, settings);
  assert.deepEqual(draft.published, defaultSiteSettings);
  assert.equal(settings.footerNote, "Instant Cleaning Experts, ABN 16 670 793 718");
  assert.equal(settings.phone, "1800 934 009");
  assert.equal(settings.utilityText, "24 hours, 7 days");
});

test("a privately declared navigation target cannot be published until its page is public", () => {
  const store = seedCompositions();
  const href = "/new-hub/";
  store.handoffImports = {batch: {baseline: "test", digest: "test", evidenceHash: "test", sourceVersion: "test",
    futureTargets: [{itemId: "test", path: href}], outputs: [], sources: [], projections: []}};
  const content = {...defaultSiteSettings, navigation: [{label: "New Hub", href}]};
  const run = (action: string) => updateSiteSettings(store,
    {action, version: settingsRecord(store).version, content, owner: "QA", source: "Test"},
    "QA", siteSettingsLinks(store, action, []));
  for (const action of ["save", "review", "approve"]) run(action);
  const before = structuredClone(settingsRecord(store));
  assert.throws(() => run("publish"), /published page destination/);
  assert.deepEqual(settingsRecord(store), before);
  const hub = structuredClone(store.pages["lease-national"]);
  hub.published.path = href;
  hub.publishedRevision = 1;
  store.pages.hub = hub;
  assert.deepEqual(run("publish").published.navigation, content.navigation);
});
