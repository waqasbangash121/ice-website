import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ComposedServicePage } from "../src/components/content/block-renderer";
import { privatePreviewHref } from "../src/lib/blocks/private-preview";
import { richPageIssues } from "../src/lib/blocks/rich-publication";
import { seedCompositions } from "../src/lib/blocks/seeds";
import type { BlockContent, PageComposition } from "../src/lib/blocks/schema";
import { canonicalPath } from "../src/lib/canonical-url";
import { reportFormId, reportProblemPath } from "../src/lib/report-problem";

const rectificationPath = "/services/end-of-lease-cleaning/rectification/";
const reportHref = `${reportProblemPath}#${reportFormId}`;
const reportPage: PageComposition = {
  id: "h06-page-057", template: "handoff-layout-a18-report-fixture", path: reportProblemPath,
  serviceId: "", title: "Report a Cleaning Problem", description: "Synthetic preview fixture",
  intent: "Verify the private reporting controls", placements: [],
};

function block(type: BlockContent["type"], title: string): BlockContent {
  return { id: `test-${type.toLowerCase()}`, type, title, eyebrow: "", body: "", items: [], links: [] };
}

const hero: BlockContent = { ...block("B01", "Report a Cleaning Problem"),
  actions: [{ label: "Open Report a Problem Form", href: reportHref, secondary: false }] };
const blocks = [hero, block("B02", "What the report needs"), block("B15", "Questions")];

test("the report fragment follows the facts section in the private A18 draft only", () => {
  const render = (page: PageComposition, family: string, draftPreview: boolean) =>
    renderToStaticMarkup(createElement(ComposedServicePage, { page, blocks, family, draftPreview }));
  const privateHtml = render(reportPage, "A18", true);
  assert.equal(privateHtml.match(/id="report-form"/g)?.length, 1);
  const fragmentLink = privateHtml.match(/href="([^"\s]*#report-form)"/)?.[1];
  assert.ok(fragmentLink);
  assert.equal(canonicalPath(new URL(fragmentLink, "http://localhost").pathname), reportProblemPath);
  const factsIndex = privateHtml.indexOf('id="block-b02"');
  const formIndex = privateHtml.indexOf(`id="${reportFormId}"`);
  const faqIndex = privateHtml.indexOf('id="block-b15"');
  assert.ok(factsIndex >= 0 && factsIndex < formIndex && formIndex < faqIndex);
  for (const markup of [
    render(reportPage, "A18", false), render(reportPage, "A03", true),
    render({ ...reportPage, path: rectificationPath }, "A18", true),
  ]) assert.doesNotMatch(markup, /id="report-form"/);
});

test("private routing follows the exact report route without claiming a public form anchor", () => {
  const targets = { [reportProblemPath]: reportPage.id, [rectificationPath]: "h06-page-056" };
  assert.equal(privatePreviewHref(reportProblemPath, rectificationPath, targets, "http://localhost"), "/admin/preview/h06-page-057");
  assert.equal(privatePreviewHref(reportHref, reportProblemPath, targets, "http://localhost"), "#report-form");
  assert.match(richPageIssues(reportPage, blocks, seedCompositions(), [reportProblemPath]).join(" "),
    /Rich link fragment is unavailable/);
});
