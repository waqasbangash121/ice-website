# H02 local acceptance

Accepted locally on 8 December 2026 (Asia/Karachi). All 35 H02 checklist tasks are
verified; the remaining three tasks were checked only after the following evidence
passed. This accepts CMS capability and source variants, not active content migration,
source factual/legal/proof approval, hosted infrastructure or launch.

| Acceptance | Verified result | Receipt |
| --- | --- | --- |
| Current production build | 52/52 routes; compilation and TypeScript pass | [Build](h02-authored/build-verification.json) |
| Regressions | 119 unit/component tests, full TypeScript, full ESLint and whitespace checks pass | [Verification](h02-authored/verification.json) |
| Source contracts and targets | 226 authored variants/2,083 exact fields; 31 scopes/483 fields; three checklist references; 50 specialist/generated variants/264 additional source-field mappings; all 61 page identities have H02 target/hold dispositions | [Source targets](h02-authored/page-variant-targets.json), [specialist sources](h02-authored/special-source-verification.json) |
| Editor/preview/mobile | 310 distinct source variants: real UI exact save/reload, unsaved preview, 1440px desktop and 390px mobile; 61 private H02 source groupings; authored contents and generated legal contents target actual unique anchors | [260 variants](h02-authored/browser-verification.json), [48 specialist variants](h02-authored/special-browser-verification.json), [two generated policy variants](h02-authored/generated-policy-browser.json) |
| Source media | 43 original WebPs/143 mapping rows; 103 mapped blocks inspected in Chromium desktop/mobile; exact alt text, fit, natural/crop ratios and no enlargement; six case leads remain held/unassigned | [Selection](h02-media/selection-http.json), [browser](h02-media/browser-verification.json), [source crop inspection](h02-media/crop-inspection.json) |
| B39 recovery | True 404, published-only keyboard search, exact private editor save/reload, sandbox preview and mobile panels | [B39 browser](h02-recovery/browser-verification.json) |
| 404 analytics | Real Chromium consent, absent/expired choice, staff/bot exclusions, disabled mode and emulated Pixel 7 touch search; query/fragment/search privacy; loopback RPC only | [Analytics browser](h02-recovery/analytics-browser.json) |
| Quote | One existing form; save, summary edit, injected draft failure/retry, exact refresh/resume, private previews make no draft requests; no lead requests | [Quote browser](h02-quote/browser-verification.json) |
| Print | Three native Chromium A4 PDFs, 10 rendered pages visually inspected; every task exactly once on one page; conditions/groups retained; no blank/clipped page, controls or navigation | [Print](h02-scope/print-verification.json) |
| Workflow/dependencies/privacy | Existing policy/scope pin, review invalidation, stale CAS, private future-link, evidence context/hold/media and hidden-public-source guards remain passing; source drafts have published revision zero | [Model/HTTP summary](h02-authored/verification.json), [source HTTP](h02-authored/source-http.json), [specialist HTTP](h02-authored/special-source-http.json) |

Browser testing used installed Playwright Core 1.62.1 and real headless Chromium
151.0.7922.34 against isolated production servers. Mobile includes responsive viewport
checks and an emulated Pixel 7 touch journey. Print uses Chromium's actual PDF print
renderer, PDFium extraction/rendering and paper-bound checks. No physical printer,
operating-system print dialog, other browser engine or hosted acceptance is claimed.
The initial 260-variant run was followed by final-build checks for the changed private
proof previews, generated policy contents and native print output.

Browser checks found and fixed studio checkbox stretching, a blank trailing print
page, and omitted introduction/provenance text in private evidence previews. Source
checklist and article contents retain supplied labels and actual anchors; review
quotations stay verbatim and held. Missing dates, permissions and case identities
remain blank. The two policy contents variants derive their links from real legal
headings; source generation instructions are not visitor text.

All fixtures use disposable copies of the captured revision-9 workspace and local
uploads. Servers stop their own processes and remove their temporary stores; the
unrelated development server is preserved. Original ZIP/capture hashes, 261 tracker
rows, 20 bindings, 72 original holds and 18 proof holds are unchanged. Staging remains
non-indexable, CRM delivery disabled, and no active import/upload, publication,
deployment or launch occurred. Launch still requires explicit owner approval.

## Reproducing the browser and print checks

Use Linux Node 22.23.2 with the repository's installed tsx. Set
`ICE_PLAYWRIGHT_CORE` to the installed Playwright Core package path when it is not
on Node's module search path; no package/lockfile change was required here.

Run `tests/source-variants-http.mts --browser`, then
`tests/h02-browser-acceptance.mjs`; repeat the fixture and browser script with
`--special` for specialist sources and generated policy contents. The private fixture
metadata lives under ignored `.data/h02-source/browser/`. Signal only its recorded
completion marker after each browser run so the fixture cleans up its own server/data.
The tests intentionally do not print credentials or operate on active CMS stores.

Media uses `tests/source-media-http.mts --browser` followed by
`tests/source-media-browser.mjs`; recovery and quote similarly use their existing
HTTP fixtures with `--browser` and `tests/recovery-browser.mjs` / `tests/quote-browser.mjs`.
`tests/recovery-analytics-http.mts --browser` runs and cleans up its real-browser and
network-denied loopback fixtures automatically. Private metadata holds completion
markers for the manually retained fixtures.

Run `tests/verify-h02-print.py` and `tests/render-h02-print.py` with PDFium, pypdf,
pdfplumber and Pillow to verify and inspect the generated PDFs. PDFs/screenshots
remain in ignored `.data/h02-browser/`; durable receipts and SHA-256 hashes are in
[acceptance.json](h02-authored/acceptance.json).

Next is H03's first unchecked task: assemble/reconcile linked pilot pages 001, 015,
018, 020, 039 and 053 on disposable data. Refresh the actual backend revision and
satisfy documented gates before any active apply; H04/H05 still own checker/pricing.
