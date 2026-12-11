import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ReportProblemForm } from "@/components/content/report-problem-form";
import { reportFormId, reportPhotoError, reportPhotoMaxBytes, reportProblemPath } from "@/lib/report-problem";
import { POST as submitReport } from "@/app/api/report-submit/route";

test("the private report preview offers the exact sourced choices and contact destinations", () => {
  const html = renderToStaticMarkup(<ReportProblemForm />);
  const reasons = [...html.matchAll(/<option value="[^"]+"[^>]*>([^<]+)<\/option>/g)].map(match => match[1]);
  assert.deepEqual(reasons, [
    "Missed or incomplete areas during service",
    "Cleaning did not meet expected standard",
    "Damage or breakage during cleaning",
    "Pricing or billing concern",
    "Staff behaviour or professionalism issue",
    "Other",
  ]);
  assert.match(html, /href="tel:1800934009">1800 934 009</);
  assert.match(html, /href="mailto:support@instantcleaningexperts\.com\.au">support@instantcleaningexperts\.com\.au</);
  assert.match(html, /Form delivery is disabled[^]*within 24 hours of service completion[^]*mailto:support@instantcleaningexperts\.com\.au[^]*formal inspection report and photos\.<\/p><fieldset/);
  assert.doesNotMatch(html, /href="mailto:[^"]+\?/);
  assert.equal(reportProblemPath, "/report-a-problem/");
  assert.equal(reportFormId, "report-form");
  assert.doesNotMatch(html, /id="report-form"/, "the renderer owns the fragment ID");
});

test("no pre-hydration fallback can submit personal fields or selected photos", () => {
  const html = renderToStaticMarkup(<ReportProblemForm />);
  assert.doesNotMatch(html, /<form\b/i);
  const fields = html.match(/<(input|select|textarea)\b[^>]*>/g) ?? [];
  assert.equal(fields.length, 7);
  assert.ok(fields.every(field => !/\bname=/.test(field)));
  assert.equal(fields.filter(field => /\brequired=""/.test(field)).length, 6);
  assert.match(html, /type="file"/);
  assert.match(html, /accept="image\/\*"/);
  assert.match(html, /multiple=""/);
  const buttons = html.match(/<button\b[^>]*>/g) ?? [];
  assert.equal(buttons.length, 3);
  assert.ok(buttons.every(button => /type="button"/.test(button)));
  assert.match(html, /<button[^>]*\bdisabled=""[^>]*>Send report</);
  assert.match(html, /Form delivery is disabled/);
});

test("only the explicit private preview adds labeled AI suggestions alongside the six supplied options", () => {
  const defaultHtml = renderToStaticMarkup(<ReportProblemForm />);
  const preview = renderToStaticMarkup(<ReportProblemForm showSuggestedReasons />);
  assert.doesNotMatch(defaultHtml, /AI-generated suggestions|Cleaner arrived late|Non-urgent health or safety concern/);
  assert.match(preview, /<optgroup label="AI-generated suggestions for private review">[^]*Cleaner arrived late[^]*Non-urgent health or safety concern[^]*<\/optgroup>/);
  assert.equal(preview.match(/<option value="[^"]+"/g)?.length, 8);
});

test("photo checks enforce 20 MB per image and permit empty or multiple selection", () => {
  assert.equal(reportPhotoMaxBytes, 20_000_000);
  assert.equal(reportPhotoError([]), undefined);
  const atLimit = { type: "image/jpeg", size: reportPhotoMaxBytes };
  const otherImage = { type: "image/png", size: 2 };
  assert.equal(reportPhotoError([atLimit, otherImage]), undefined);
  assert.match(reportPhotoError([atLimit, { ...otherImage, size: reportPhotoMaxBytes + 1 }]) ?? "", /20 MB or less per file/);
  assert.match(reportPhotoError([{ type: "application/pdf", size: 2 }]) ?? "", /image files/);
  assert.match(reportPhotoError([{ ...otherImage, size: 0 }]) ?? "", /not empty/);
});

test("disabled report delivery rejects cross-site traffic and never reads or retains a same-origin payload", async () => {
  const url = "https://www.instantcleaningexperts.com.au/api/report-submit";
  const origin = new URL(url).origin;
  for (const [requestOrigin, fetchSite, status] of [
    [origin, "same-origin", 503],
    [origin, "cross-site", 403],
    ["https://other.example", "cross-site", 403],
  ] as const) {
    const request = new Request(url, {
      method: "POST",
      headers: { origin: requestOrigin, "sec-fetch-site": fetchSite },
      body: "private report body that the disabled handler must never parse",
    });
    const reply = submitReport(request);
    assert.equal(reply.status, status);
    assert.equal(request.bodyUsed, false);
    assert.match(reply.headers.get("cache-control") ?? "", /\bno-store\b/);
    const payload = await reply.json();
    assert.equal(payload.deliveryEnabled, false);
    assert.doesNotMatch(JSON.stringify(payload), /private report body|caseId|receipt/);
  }
});
