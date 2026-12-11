# Project checkpoint

## Production migration history repaired · 11 December 2026 Sydney

The owner approved the Supabase fix, the existing Netlify deployment and publication of all 261 entries with live lead delivery disabled. Production had the application schema from all eight tracked migrations and an empty migration ledger. An isolated PostgreSQL 17.12 and PGMQ 1.5.1 rebuild matched catalog structure and backfill. The known differences were the provider's existing service-role defaults, its `pgmq.drop_queue` patch and a line ending in one application function. All were preserved.

The production connector ran a serializable, guarded history repair from the exact Supabase CLI 2.72.7 records. It recorded eight versions and 199 statements in `supabase_migrations.schema_migrations`. Independent SQL and the provider's migration list verified the ledger. The scoped workspace and service content matched its previous digest at revision 23, and the catalog digest matched. The tracked migrations remain unchanged. The private receipt is `.data/h09/migration-history-2026-12-11/receipt.json`.

The next Supabase Preview check found a migration ordering mismatch. The older eight-digit version sorted in a different position as a filename and as a ledger entry. The private-storage file now uses `20261126000000`, before the dependent same-day versions. A guarded metadata update changed that single version key and preserved all 199 statement entries. The original migration file and renamed file have identical SHA-256. The old CLI reported the mismatch in an isolated fixture. With the matching filename and version key it reported zero pending migrations, and the normal fixture push left schema and data unchanged.

The private release rehearsal checked the complete 261-entry version-pinned inventory. Page 013 passed normal CMS commands on a copy while its 13 managed media slots still need an eligible hosted attachment. The full release selection still has missing fragments, held media and proof, region and scope requirements, and editorial evidence requirements. The private problem-report preview now shows the source-backed manual email option and the 24-hour reporting window next to its disabled form. The optimized build, TypeScript, ESLint and all 204 unit and integration tests passed.

Cloud rejected adding access to Netlify and the existing public origin because the published environment configuration disallows those destinations. The GitHub integration could not inspect repository hooks, and no Netlify credential or deployment receipt was available. The next hosted step is to verify a deploy on `ice-website-live` from GitHub `main`, then confirm delivery stays off and follow the normal guarded CMS release and crawl. [H09 release audit](H09-RELEASE-AUDIT.md)

## Release follow-up · 11 December 2026 Sydney

The production read matched the verified revision-23 workspace hash. All 61 page drafts and 200 blog drafts matched their canonical source inventory, including the four legacy aliases. None of the supplied revisions had been published. The owner's approval covers deployment and publication of all 261 entries with live lead delivery disabled. The progress checklist now gives completed local and private work its own checks, keeps hosted verification open, and records future CRM and report delivery outside this release scope.

The Services Directory's 13 supplied images passed private attachment and rendering. The hero shows bathroom wall tile cleaning, and its archive caption describes a kitchen caddy. The proposed correction and original source receipt are preserved privately. The local revision-23 release and rollback rehearsal restored the previous public HTML byte for byte and verified its 12 service links. Hosted media review and permission remain open. The supplied 19-task end-of-lease checklist and its three-page A4 print remain verified in private review.

The read-only dependency planner binds every draft to the verified scoped backup and orders the interlinked groups while retaining missing fragment findings. The Locations renderer now gives the actual finder the approved `block-b04` fragment used by all four Sydney helper links. The sitemap template reaches the existing `/sitemap/` renderer through the normal CMS workflow. Legal templates still require a published policy document. The sitemap draft's factual copy and contact destination remain open.

The integrated optimized Next.js build passed 55 static generation jobs and TypeScript. ESLint, 199 unit and integration tests, five admin/builder smoke checks and four local quote API cases passed. Anonymous GET rendered one `block-b04` on the Locations finder. The two lead endpoints returned `503` with delivery disabled on loopback.

The selected runner still receives a proxy 403 for the Netlify dashboard, API and canonical domain. GitHub has no Netlify deployment receipt. Supabase independently reports a failed migration check with an empty migration ledger and an existing application schema. A local PostgreSQL rehearsal reproduced the failure and verified that reconciling the ledger alone preserved schema and fixture data. Production migration history was not changed. The next release step is to obtain the existing Netlify project's deployment receipt for the tested build, verify delivery off on that host, then use the source-bound dependency plan and normal CMS workflow to release eligible groups and run the public crawl. [H09 release audit](H09-RELEASE-AUDIT.md)

## Current checkpoint - owner timing update verified in production drafts, 11 December 2026 Sydney

The owner set the end-of-lease process to report within 24 hours of service completion and resolve eligible rectification within 72 hours of receiving the report. The transaction ran 112 normal CMS saves, covering 68 H06 records and 44 H07 article bodies. Production workspace `main` is at verified revision 23. The independent workspace and projection checks matched the rehearsed transaction. Existing published snapshots, the original legal Terms, unrelated records and source import receipts stayed unchanged. The decision is versioned separately from the original archive.

GitHub accepted the tested application code, including the legal renderer gate, Sydney editorial dates and published catalogue link fixes, on `main` at code commit `13035f7`. The optimized build, 197 tests, ESLint, and five HTTP/builder smoke cases passed. The public baseline check against the scoped fixture passed 630 checks. Netlify returned no production deployment receipt for the pushed software. Cloud access to the existing hosting project and live domain remains unavailable.

All 261 source entries remain private drafts. The remaining public release gates are hosted deployment/verification, source media and other page checks, actual editorial evidence with dependency-closed publication, and a hosted public crawl. Live lead delivery remains disabled. The next release step is to verify the exact pushed runtime on the existing Netlify project and apply the normal versioned publication workflow only to pages with all release evidence. [H06](H06-ROLLOUT.md) · [H07](H07-ROLLOUT.md) · [H09](H09-RELEASE-AUDIT.md)

## Previous checkpoint - all production drafts verified, 11 December 2026 Sydney

After explicit authorization, the remaining H06 waves verified production revisions 12–14. All eight H07 batches then verified revisions 15–22. Production Supabase workspace `main` now contains all 61 H06 page drafts and 200 H07 article drafts. The read-back fingerprint matched the source-bound transaction rehearsal. Existing published snapshots, unrelated records, services and geography were preserved. The final owner-only backup and proof are indexed by `.data/h06/preflight/production-2026-12-11/revision-22-backup-receipt.json`.

Public release was assessed after the request to publish. The JSONB layout comparison now accepts identical ordered slot fields despite PostgreSQL object key ordering. The optimized build passed TypeScript and all 55 static generation jobs, and 17 focused workflow tests passed. Of the 61 pages, only `/services/` passed the exact local publication rehearsal. Its 13 media mappings are held, the previous directory layout lacks a verified public restore path, and the compatible hosted build is unverified. The earlier `a01c341` build rejects the supplied A02 layout. The remaining pages have open source, policy, route, review, geography, pricing or capability requirements. The authored articles still require genuine editorial approval and eligible link destinations.

Existing public content and lead delivery settings stayed unchanged. Code stayed local. Next release checkpoint is to identify and verify a compatible hosted build with deployment authorization, then verify the directory media and public rollback before running normal CMS publication. [H06 rollout](H06-ROLLOUT.md) · [H07 rollout](H07-ROLLOUT.md) · [H09 release audit](H09-RELEASE-AUDIT.md)

## Previous checkpoint - H06 production drafts and full private review, 11 December 2026 Sydney

Production Supabase workspace `main` advanced from verified revision 9 to 11 after source-bound draft imports of 001–017 and 018–036. The production read-back matched the planned workspace and relational projections. It contains 36 imported page drafts, 362 new draft blocks and five new source layouts. Published snapshots and unrelated records stayed identical. Scoped backup and write evidence are owner-only under `.data/backups/handoff/` and `.data/h06/preflight/production-2026-12-11/`.

The remaining 25 H06 drafts and all 200 H07 posts are available in the isolated review build. The next production write, wave 037–048, passed the source plan and disposable transaction. Automatic approval review rejected the production request because it applied the earlier no-import constraint. A fresh production read confirmed revision 11. No additional production batch ran. The revision-11 offline H07 preflight produces eight exact 25-post plans, 401 create-only records, zero published changes and no import.

Handoff progress links to the site pages and blog posts in the current workspace. The End-of-Lease Cleaning Checklist uses the original page 039 source. Review verified all 19 tasks, the three-page A4 print and the 001 → 056 → 039 and 056 → 057 journeys. The report form offers the six supplied reasons plus two separately labelled AI-generated suggestions only in private preview. Report review, attachment checks, clear and retry run locally. Actual case delivery and quote lead delivery remain disabled.

The optimized Next.js build, TypeScript, ESLint, 189 unit and component checks, four quote API cases, four builder cases and the admin smoke passed. Chromium passed all 522 desktop and mobile checks across the 261 private drafts. The authored blog index displayed all 200 source articles and the two H06 articles across nine result pages. The final local public-baseline crawl passed 630 checks across 275 routes and 332 distinct links or anchors, with zero findings.

H08 implements the 24 redirects, published-route sitemaps, an explicit indexing control, visible structured data and quote consent. H09 has a reproducible inventory and crawl. Hosted access was blocked by the Cloud proxy and the deployed application was not changed. The next rollout checkpoint is clearance of the automatic review block for private draft import, followed by a fresh production baseline and wave 037–048. Release and lead activation remain separate open checks. [H06 rollout](H06-ROLLOUT.md) · [H07 source articles](H07-ROLLOUT.md) · [H09 release audit](H09-RELEASE-AUDIT.md)

## Current checkpoint - H06 reporting and ordered composition, 10 December 2026

Page 057 has an authenticated A18 reporting preview with a single `#report-form` target for both source links. The preview includes the six supplied reason labels, local required-field checks and a 20 MB per-image check. It has no submission, storage or outbound request. The source phone and email alternatives remain available. Five mentioned reason labels and the delivery receipts remain unsupplied.

The page 001 reassurance retains its page 056 rectification link. Page 056 keeps the exact checklist and reporting destinations and contains no separate lead form. Typed reassurance policy pins now require the exact published B37 revision, an enabled B37 placement and complete strict policy review metadata. The authored B18 links do not manufacture a B37 pin. The 24-hour legal wording and 72-hour rectification wording both remain intact under D05. Missing policy dates, the start of the 72-hour window and furnished-rental applicability remain held.

Prepared and saved all 17 first-wave compositions in order against an in-memory copy of the verified production revision `9` backup. The rehearsal retained bound IDs `lease-national` and `services-directory`, added 15 drafts and three source layouts, and preserved all published snapshots, 20 bindings and 90 holds. Pages 002–017 entered draft review and stopped at normal layout approval. Page 001 still needs the eligible rectification route. Complete structured B06 scopes now use their authored groups without a duplicated description. The 12 supplied service scopes still lack evidenced effective dates.

Carried that first-wave state through the next four waves in the same disposable rehearsal. All 61 draft saves passed with zero composition or identity conflicts. Across the five waves the plan retained nine existing page records and added 52 draft pages, 532 draft blocks and 24 source layouts. Published snapshots and unrelated records stayed identical. The backup has no region or locality-region membership rows, so 15 regional relationships and ten breadcrumb parents remain held. The 18 layout approval gates and source media holds remain in the page ledger.

The integrated 53-route Next.js build, TypeScript, ESLint, 177 unit/component and builder tests, four quote API tests and admin smoke passed. Chromium passed all 122 private desktop/mobile viewport checks. The focused 056/057 browser replay verified both form jumps, required fields, email, non-image rejection, a 20 MB image accepted and one byte over refused. Clear reset the inputs and attachments. Enter and Send caused no report request. Owner-only receipts are under `.data/h06/preflight/`.

The next H06 release gate is the public report/checklist dependency chain for page 056 and the exact source page-001 review. The independent private drafts and checks remain available for the ordered rollout. No active import, publication, deployment, lead activation or push occurred. See [H06 rollout](H06-ROLLOUT.md).

## Previous checkpoint - H06 first-wave verification, 9 December 2026

Fetched `origin/main` at `a01c34102480c93fa2ca8866d802888cafa6013c` and preserved the local H06 work on `work`. The current production `main` scoped backup and a separate freshness read matched revision `9`. All 17 first-wave plans passed with 168 proposed draft blocks. An in-memory ordered apply, replay and scoped rollback preserved the existing records and their published snapshots. The owner-only artifacts are in `.data/backups/handoff/` and `.data/h06/preflight/`.

Reconstructed all 61 H06 candidates from the supplied archive in isolated storage. The replay preserved 4,918 source rows, 532 block operations, 24 layouts, 20 bindings and 90 holds. A local 53-route build and Chromium passed all 122 desktop/mobile draft checks. The four Sydney helpers retained their approved wording and destination. Loopback confirmed `noindex`, crawler blocking and quote delivery disabled. Source media attachment and hosted rendering remain open.

Added guarded main draft-block apply and receipt-owned rollback for pages 001–017. The write path requires a project-bound scoped backup, a reviewed source-bound plan, the locked revision and dependency baseline, and pre/post projection parity. The existing read-only mode remains the default. A disposable PostgreSQL 17 run passed exact-source planning, tamper refusal, atomic draft apply, projection equality, no-op replay and scoped rollback preserving an unrelated edit. Page review now checks supported private B18 copy while retaining the eligible-link, approval and publication gates. The rollout ledger records enabled unbound and draft-only placements from each assembled candidate.

The integrated Next.js build, TypeScript, ESLint, 169 unit/component and builder checks, four quote API cases and admin smoke passed. The integrated Chromium run repeated all 122 authenticated draft viewport checks without an issue. No production data was copied into the disposable PostgreSQL fixture.

Page 001 recreated the existing `lease-national` draft in memory through versioned template and save commands. Its exact B18 link requires the eligible page 056 rectification route. The new layout and blocks require their normal review, and five mapped media rows remain held. Resolve those dependencies and verify the project-bound native backup and reviewed batch on the authorized runner before any separately authorized active apply. No production import, publish, deployment, lead activation or push occurred.

## Previous checkpoint - H06 production page 001 dry run, 9 December 2026

The owner confirmed production as the sole Supabase target. The checkout remained at `a01c341`, and the repeated attachment matched the patch already applied. The scoped `main` backup passed all projection checks and file and content SHA-256 read-back checks. It is kept with its receipt in the private `.data/backups/handoff/` directory.

The first-wave planner proposed 12 create-only page-001 blocks. A fresh production snapshot matched revision `9`, the workspace and service baseline, the batch digest and the diff hash. The read-only dry run found zero conflicts. The connector performed SQL reads and the repository planner ran locally. No import, deployment, lead activation or push occurred.

The next H06 checkpoint is review of the page-001 dry-run receipt. Any later write needs separate authorization and a current baseline.

## Previous checkpoint - H06 local rollout preparation, 9 December 2026

All 61 page candidates have been rehearsed in disposable local CMS storage from the original source ZIP. The 532 private block operations and 24 reusable source-derived layouts cover all five planning batches. The page ledger accounts for 4,918 original copy rows; inclusion in that ledger does not certify that every field is approved, visible or migrated. Original H03 receipts, the verified pricing artifact, 20 bindings and all 90 intentional holds are preserved. See [H06 rollout and verification](H06-ROLLOUT.md).

Verification passed on the local production build: all 61 authenticated draft previews at desktop and mobile widths, 161 unit/component/builder checks, four isolated quote API checks, the admin smoke, TypeScript, ESLint and a 53-route build. H06 staging acceptance remains open.

The H06 operator session verified the checkout at `a01c341` and applied the local patch without conflicts. The original source produced a local page-001 packet with 12 create-only block operations and 123 accounted source fields. Five backup-planner and source-projection tests passed. The owner confirmed that this session targets the configured production Supabase project. The Cloud runner could not resolve its PostgreSQL endpoint, including outside the command sandbox. The actual revision, scoped backup and page-001 backend dry run remain pending. The session made zero backend changes.

Next: use an executor with authorized PostgreSQL access to the confirmed project, capture and verify a fresh scoped backup of workspace `main`, then prepare and run the page-001 read-only batch against the same backend. Record the observed revision and any conflicts.

## Previous checkpoint - H03 accepted locally, 9 December 2026

H03 is complete within its planned local pilot scope. H00/H01/H02 remain accepted.
Six linked pilots (001, 015, 018, 020, 039, 053) plus the approved Locations
dependency 038 reconcile 773 source fields with zero unaccounted copy and 17
mapped images. Normal versioned commands, source replay, review guards, exact
copy/links, editing and private navigation pass. The four Sydney helpers use
/locations/#block-b04 as explicitly selected by the user.

The pricing retry completed at 09:30:41 UTC on 9 December. Version
ICE-EOL-2026-11-13 is verified against 376 successful reference responses and
three boundary rejections: 290 base contexts, 210 actual quantity prices, all
seven supplied page-015 examples, tailored cases, separately quoted extras and
priority-date behavior. No missing prices were interpolated. B09 is enabled from
the verified artifact; runtime estimates do not depend on the reference API.

H04 and H05 shared capabilities are accepted locally: 15,648 coverage rows
(4,017 Yes / 11,631 Ask), all 15 checker and estimator source variants, 150
estimator copy fields and 11 exact sentence links. Stable locality identities
remain unchanged. Quote handoff uses an opaque expiring same-tab token; all
selections, quantities, dates and exact notes survive editing, refresh, both
two-tab conflict choices and expired-draft recovery. Australian service-state
timezones determine priority dates. Contacts are not persisted; leads are disabled.

Verification passes: 137 unit/component tests, four builder tests, four isolated
quote API cases, full admin smoke, TypeScript, ESLint and a 53-route production
build. Chromium 151 verifies seven source drafts at 1440/390, all three pilot
estimators, normal CMS saves, and a separate public mobile touch journey through
local review/publication, quote review and refresh. Three A4 print pages contain
all 19 checklist tasks exactly once; all pages and estimator/recovery layouts were
visually inspected. A physical printer was not tested.

See H03-ACCEPTANCE.md and h03/acceptance.json for scope and evidence. Active
backend apply, hosted publication/deployment, indexing and CRM activation did
not occur. Original source/capture hashes, 20 bindings and 90 holds are preserved.
The captured main revision remains 9.

Exact next step: H06 page rollout, beginning with a fresh actual backend revision
and scoped backup, then source-bound versioned import and normal review.
No H06 rollout was started during this run.


## Previous checkpoint — H02 accepted locally, 8 December 2026

H00/H01/H02 are accepted locally. H02 has 35 verified checked tasks and no open
plan tasks. See `docs/H02-ACCEPTANCE.md` for acceptance scope and linked receipts.

A real local Chromium 151 runtime provided the alternate browser path. Verified
310 private source variants (260 authored/scope/checklist plus 50 specialist/generated
variants), desktop/mobile exact editor save/reload and unsaved previews, 61 H02 source
page groupings and actual contents targets. All 103 mapped-media blocks pass browser
proportion/alt/layout checks at desktop and mobile sizes. All 43 original WebPs and
143 mapping rows retain their source receipts and holds. Full page migration/staging
is H03/H06 work; these disposable variants were not imported into the active CMS.

B39 true-404/search/private-editor checks pass in Chromium desktop/mobile. Real
browser analytics checks also pass consent, expired/missing choice, staff/bot,
disabled collection and mobile touch search through an external-network-denied
loopback RPC fixture. Quote save/summary edit/injected failure/retry/refresh-resume
and private-preview state isolation pass with zero lead requests.

All three source checklists print through Chromium's native A4 PDF renderer: 10 pages
visually inspected; every task exactly once on one page, conditions/groups retained,
no blank/clipped pages and no print/navigation controls. Screen checkbox sizing,
print-only navigation/spacing, and missing introduction/provenance in private proof
previews were corrected. No physical printer or operating-system print dialog is claimed.

Final production build passes all 52 routes, compilation and TypeScript:
`/tmp/ice-h02-browser-final-build.log`. All 119 unit/component tests, TypeScript,
full ESLint and whitespace checks pass. No package, database schema or storage
boundary changes; no unrelated server stopped. Preserve all uncommitted work.

Next: H03's first unchecked task — assemble/reconcile the six linked private pilot
pages 001, 015, 018, 020, 039 and 053 on disposable copies, preserving exact source
fields, holds, source links and dependencies. Refresh the actual backend/revision
and satisfy documented gates before any active apply. H04/H05 still own checker and
pricing behavior; H02 acceptance does not activate those tools or authorize launch.

No active CMS import/upload, publication, deployment or launch. Staging remains
non-indexable; CRM delivery disabled. All 20 tracker bindings, 72 original holds,
18 proof holds, original ZIP and private capture hash are preserved. Last verified
captured main revision remains 9; this session did not claim fresh backend acceptance.

### Repository checkpoint — 8 December 2026

User authorized committing and pushing the current H02 code, tests and continuity
records to `origin/main` (`waqasbangash121/ice-website`). The pre-checkpoint base is
`28ffa99`; exact saved revisions are recorded in Git history. Remote was fetched
with zero divergence before the save. Credential-pattern and whitespace checks pass;
`.env.local`, private `.data` drafts/snapshots and browser/PDF artifacts remain ignored.
H02 remains accepted locally (35/35); H03 is next. This repository checkpoint does
not authorize active CMS imports, publication, delivery activation or launch.

## Historical checkpoint — H02 build recovered and guarded source/media verified, 8 December 2026

H00/H01 remain accepted locally; H02 remains OPEN. The current application production
build PASSES: all 52 routes, compilation and TypeScript completed. Receipt:
`docs/h02-authored/build-verification.json`; log `/tmp/ice-h02-acceptance-final-build.log`.
WSL resource pressure cleared; no unrelated server was stopped and no cache reset was used.
All 119 unit/component tests, TypeScript and full ESLint pass.

Guarded original-byte imports now verify 226 authored variants / 2,083 exact fields,
31 source scopes / 483 fields / 18 contents targets, plus three private checklist
references. All 260 source drafts save/reload exactly through isolated authenticated
APIs; replay, tamper, stale-save, private future-link and service identity guards pass.
These are disposable source variants, not completed per-page staging assemblies.

All 43 original WebPs and 143 mapping rows pass isolated upload/selection checks.
137 image mappings stay held; six rows require no image. Six case-study image leads
are staged privately without invented case records. Service cards select by canonical
service URL, not image CSV order. All four source contact sheets were inspected;
comparison panels/review screenshots retain full proportions, small assets cannot
upscale, and explicit banner frames support crop controls. Final browser crop and
native print-output acceptance remain open.

The browser tool reports "Local browser access is unavailable for this chat", including
an attempted isolated fixture tab. B39/mobile, every-variant browser/unsaved-preview
acceptance and native checklist printing cannot be accepted here. H02 has 32 checked
and 3 open plan tasks; counts are tasks, not a completion percentage. Exact next step:
use an enabled browser against disposable source fixtures to finish B39 desktop/mobile,
full required-variant rendering/editor/workflow/dependency checks and native print;
reconcile remaining per-page source targets before accepting H02.

No active CMS import/upload, publication, deployment or launch. Staging stays noindex,
CRM delivery disabled; original source, 20 bindings, 72 original holds and 18 proof
holds remain intact. Last verified captured main revision is 9, not a fresh backend check.

## Historical checkpoint - 8 December 2026

Checked existing source, model, HTTP and browser receipts; no new application tests
were run for this documentation review. Marked four verified tasks complete: H02
evidence/credential visibility, H02 exact-field/link/contents contract support, H07
parsing of all 200 blog sources, and H08 local true-404/published-only search.
H02 now has 30 checked tasks and 5 open tasks. Counts represent
plan tasks, not a percentage of delivery or per-page staging readiness.

H02 remains OPEN. The final current-checkout build has no accepted completion receipt;
browser/mobile/crop/native-print and full per-page source acceptance remain open.
Added the final build as an explicit unchecked task, corrected stale capability
counts, and separated verified implementation work from remaining acceptance.
No architecture or runtime changes, data imports, publication, deployment or launch.
Next: resolve/verify the final build without stopping unrelated servers, then finish
the outstanding H02 source-target and browser/crop/native-print checks.

## Historical checkpoint - 8 December 2026

Latest production build is NOT accepted: compiled and completed TypeScript, then
stalled at static generation (13/52). Log: /tmp/ice-h02-fields-final-build.log.
WSL load exceeded 160 with about 200 MB available memory; new WSL commands also
stall. Earlier fields/media builds and their isolated HTTP checks passed before
the final scope-label changes. All 114 tests and full ESLint pass for current code.

The owned build was observed as PID 123978 (parent shell 123977). Termination was
requested only for that owned build; the WSL kill command itself remains pending.
Inspect process identity/status before further action or retry. Do not stop the
existing development server PID 47782 or unrelated processes. Windows Git could
not complete a repository diff check; repeat it once WSL commands respond.
Browser remains unavailable; real browser/crops/native-print checks are not passed.
H02 remains OPEN. No active source import, publication, deployment or launch.

## Historical checkpoint — H02 grouped fields and mapped media verified locally, 8 December 2026

H00/H01 remain accepted locally; H02 remains OPEN. Implemented exact grouped copy,
helper sentence links, authored contents/scope anchors, section/card/checklist/hero
media, review invalidation, article/proof filters and full A17 single-form composition.
Recorded receipts: 114 tests and full ESLint pass. The final build is not accepted.
Original-source checks verify 201 private variants / 1,951 fields and all 143 image
rows / 43 measured WebP assets. No active data import, upload, publication or launch.
See [H02-FIELDS-MEDIA.md](H02-FIELDS-MEDIA.md) for evidence and exact limits.

Real-browser B39/editor/mobile, supplied image crops, native checklist print and
full source-specific scope/contents/filter/media target acceptance remain OPEN.
Browser discovery again returned no enabled surfaces. Do not replace those checks
with HTTP/static acceptance. Preserve all drafts/snapshots, 20 bindings, 72 original
holds and 18 proof holds; main revision 9 capture unchanged, CRM disabled, staging noindex.
Next: finish isolated full-source target/projection checks and browser/native-print
acceptance when access is available; no broad H02 completion tick until they pass.

## Historical checkpoint — B39 consent-aware analytics verified locally, 8 December 2026

H00/H01 remain accepted locally; H02 remains OPEN. Added optional 404 views through
the existing content_view ingest/reporting contract, grouped under not-found and keyed
by requested pathname. A purpose-bound, path/scope/environment/expiry-checked signed
404 receipt is required before an unpublished path can be recorded. Existing ordinary
page views remain compatible. No database migration, extra analytics store, privilege
change, production collection activation or environment-file change was introduced.

Recovery responses include the first-party script only for eligible consented GETs when
collection is already enabled. The script rechecks the existing unexpired consent choice,
reuses existing browser IDs and sends once per document. Staff/bot/unconsented/inactive
requests are excluded; query strings, fragments, search terms, private/encoded paths and
dotfiles are not collected. True HTTP 404 and JavaScript-free search remain intact.
Existing analytics has a Not found (404) filter and requested-path/link-recovery guidance.

Verification: all 103 unit/component tests, TypeScript, full ESLint, production build and
existing route/privacy regression pass. Production HTTP plus executable JS/VM checks
verify consent, signed receipts, invalid-event exclusion, normal-view compatibility,
report filtering and disabled collection using a guarded loopback RPC stub. No hosted
writes occurred. Receipt: docs/h02-recovery/analytics-http.json. Existing database
rate limits/deduplication/90-day retention were reused unchanged; this session does not
claim a fresh hosted/database acceptance. Original captured workspace hash is unchanged.

B39 real-browser acceptance remains OPEN: this chat again reports local browser access
unavailable and no enabled browser surfaces. VM execution is not browser acceptance.
Exact next step: verify B39 recovery/search/editor/mobile/consent behavior in a real
browser when access returns. While that is unavailable, continue remaining H02 section/
card image-slot parity and supplied media/source mappings through the existing media
store; preserve proof holds and avoid active uploads/imports. Full A17 supplied-layout/
source and H05 estimator handoff acceptance also remain OPEN. Preserve all drafts,
snapshots, stable IDs/aliases, 20 bindings, 72 original holds and 18 proof holds. Staging
stays non-indexable and CRM disabled. No active import, publication, deployment or launch.

## Historical checkpoint — Quote verified; B39 recovery/search implemented, 8 December 2026

H00/H01 remain accepted locally; H02 remains OPEN. Production build now PASSES.
The CSS worker ENOENT was replayed from the production Turbopack filesystem cache.
Preserved the original cache at .next/cache/turbopack-before-quote-spawn-20261208;
a fresh-cache build and subsequent warm builds pass. No package/configuration change
or unrelated server shutdown was needed. The existing development server is preserved.

Quote verification is complete for this implementation milestone: exact source copy,
published/draft selection, private page saves, one shared quote state, unsaved studio
previews, exact helper save/reload, summary edit, injected draft-save failure/retry,
frequency and latest-note resume. Instrumented production fixtures confirm ZERO
quote-draft requests from Block Studio and page previews. Fixed private page selection,
retained the introduction alongside the form, allowed structured-copy review without
inventing generic body text, and excluded inactive B35 states from public client props.
Quote approval/publication and CRM delivery stay disabled. Full A17 supplied layout/
source acceptance and H05 estimator/price handoff remain separate and OPEN.

B39 now has exact editable recovery fields, private sandboxed preview, and a shared
server recovery renderer. Proxy responses preserve true HTTP 404 (including dotted
missing addresses and HEAD) before streaming. /search/ is a GET-based, JavaScript-free,
published-page/service metadata search, with canonical aliases, ambiguous-owner
exclusion, escaped queries, filtered published recommendations and noindex,follow.
B39 uses an eligible published /404 system composition when one exists, otherwise
source-verified code defaults. No system composition or source content was imported.
B39 approval/publication remains gated; /404 itself still returns 404.

Verification: all 95 unit/component tests, full ESLint, TypeScript and final production
build pass. B39 checks verify all 18 source copy rows/six destinations, six missing-URL
cases, search/privacy/escaping, exact save/CAS and blocked approval on disposable
production fixtures. Existing route/privacy regression passes 35 public contexts,
240 missing targets, 215 anchors, 11 quote contexts and 14 media checks. Receipts:
docs/h02-quote/ and docs/h02-recovery/. Original capture hash remains unchanged.
B39 browser verification is NOT accepted: local browser access became unavailable
in this chat (inventory returned no enabled surfaces). Quote browser checks completed
before that loss of access. Disposable servers/data are removed after verification.

Exact next step: implement consent-aware 404-hit analytics through the existing
analytics boundary (read storage/Postgres skills before those changes), then verify
B39 search/editor/mobile behavior in a browser when access returns. Do not mistake
HTTP checks for browser acceptance. Continue remaining H02 media/variant and full A17
source/layout checks afterward. Preserve drafts/snapshots, exact sources, 20 bindings,
72 original holds, 18 proof holds, stable IDs/aliases, noindex staging and disabled CRM.
No active CMS/geography apply, publication, deployment or launch; owner launch approval
is still required. Captured main revision 9 is unchanged; no fresh backend claim made.

## Historical checkpoint — Quote composition connected, 8 December 2026

H00/H01 remain accepted locally; H02 remains OPEN. The existing quote route now
selects B33/B34/B35 copy only from enabled, matching published placements. Private
Block/Page Studio previews reuse QuoteForm with unsaved copy; preview mode makes no
quote-draft API or analytics calls. No second quote store/state or publication capability
was added. Full composed A17 layout and browser/editor acceptance remain open.

Added optional frequency/details helpers without invalidating older copy or drafts,
and frequency persistence/summary with one-off end-of-lease normalization. All 20
supplied quote fields pass exact original-source projection checks; source not imported.
Supplied B35 submission-error/retry/success wording remains retained but inactive:
draft-save errors use truthful draft-specific copy while CRM delivery is disabled.
Supplied summary pricing remains subject to H05/source gates; no prices imported.

Verification: six quote component/contract tests, three isolated HTTP journey tests
(including stale-save retry retaining latest frequency/notes), TypeScript, targeted lint
and whitespace pass. Receipts: docs/h02-quote/source-verification.json and verification.json.
Original captured workspace hash unchanged. Temporary quote fixture/server removed;
existing development server left untouched. No active CMS/geography apply or publication.

Build NOT passed: old /tmp/ice-quote-copy-build.log absent at session start; current-checkout
retry with explicit Linux Node 22 reproduced CSS worker spawn ENOENT. Log:
/tmp/ice-quote-copy-build-20261208.log. A disposable fresh-output build remained at
compilation and made new WSL commands time out; cancelled only that build. Browser
CDP navigation/focus timed out during isolated quote compilation; browser checks are
NOT accepted. Earlier build baselines do not verify these changes.

Exact next step: resolve the Turbopack CSS Node worker spawn/compilation failure, then
verify unsaved studio preview, published/draft copy isolation and browser summary-edit/
save-resume/retry (including no draft API traffic from previews) on disposable data.
Complete A17 composition/source acceptance before B39 true-404 recovery and remaining
H02 variants. Preserve all existing drafts/snapshots, 20 bindings, 72 original holds,
18 proof holds, stable IDs/aliases, noindex staging and disabled CRM. No deployment or
launch; explicit owner approval remains required.

## Historical checkpoint - Main-branch checkpoint prepared, 6 December 2026

User explicitly requested committing/pushing the current working tree to repository
main. All 86 unit/component tests, TypeScript, full ESLint and whitespace checks pass.
Private .data/ and .env.local remain ignored and excluded; source/docs credential-pattern
scan found no matching credentials. Upstream main was fetched and matched local HEAD
before the new commit. No active CMS/geography import or launch approval is implied.

Latest quote production build did NOT pass. Its pending process exited with a Turbopack
node pooled-process spawn ENOENT error in CSS compilation. Retrying with the explicit
Node bin directory in PATH reproduced the failure. This remains a build/environment
limitation to investigate; do not report the latest build as passed or merely pending.
Earlier successful builds predate the quote changes. Quote tests/typecheck/lint pass.

Exact next task: resolve/reproduce the Turbopack build failure, then connect B33-B35 CMS
composition/published copy to the existing quote route and staff preview, complete field/
source parity and isolated quote edit/retry/save-resume checks. H02 remains open; CRM
submission/delivery disabled, success copy gated, all holds/bindings/drafts preserved.


## Historical checkpoint - Quote copy contracts and draft recovery actions, 6 December 2026

Session-end handoff saved in docs/SESSION-HANDOFF.md; reusable new-chat prompt in docs/RESUME-PROMPT.md. Latest quote build remains unverified at compilation; inspect it before retrying.

Added B33 form-copy, B34 summary-copy and B35 recovery/success-copy fields through
existing BlockContent validators/editors and Page Studio serialization. QuoteForm accepts
these copy groups while retaining its existing single draft/CAS/save/step state. Added
summary edit action (returns/focuses existing service field) and draft-save retry using
latest entries. Form/summary labels and helper copy are configurable. Success copy is
stored but never displayed without backend lead acceptance; submit remains disabled.
No duplicate quote store, contact persistence, CRM delivery or booking claim introduced.

Three quote experience contract/editor/render tests pass; TypeScript and targeted lint
pass; production build is still compiling (execution session 26602), not accepted yet. Actual CMS block selection/composition and full supplied
field parity (including frequency/details helpers), source mappings, unsaved preview and
HTTP/browser recovery checks remain OPEN. Exact next task: connect B33-B35 composition/
published-copy selection to the existing quote route and preview without duplicating the
form/summary state, then verify edit/retry/save-resume flows. Preserve H05 estimator/
pricing gates and real consent/acceptance requirements. H02 OPEN; no active source
import/publication or geography changes. Existing drafts/bindings/holds preserved.


## Historical checkpoint - B31/B32 HTTP/browser roundtrips verified, 6 December 2026

Completed disposable production HTTP workflow checks for exact brand paragraphs,
standards/inline links and partner criteria/enquiry-email subjects. Stale CAS and a
third partner criterion are rejected; separate review save works but premature
publication remains rejected. Public/auth draft isolation and CRM-disabled checks pass.
Browser verification confirms private previews, exact standard whitespace/newlines and
criterion whitespace after save/reload, cleared reviewer after content change, canonical
inline href and preserved mailto subject. No third criterion control or content appears.

Receipts: docs/h02-organisation/http-verification.json and editor-browser.json.
TypeScript, targeted lint and diff checks pass. Existing full 83-test/build acceptance
remains the regression baseline. No active CMS/geography writes or source import;
all temporary fixture data removed, original capture unchanged. Publication capabilities
stay disabled pending broader H02/source acceptance; supplied brand claims are not
independently verified by synthetic editor tests. Partner third-slot hold remains.

Exact next implementation: B33-B35 quote-entry/summary/recovery variants using existing
quote draft state and disabled CRM delivery, then B39 true-404 recovery and remaining
media variants. H02 OPEN; preserve existing drafts/snapshots, 20 bindings, 72 original
holds and 18 proof holds. Completed verification subtask ticked in handoff plan.


## Historical checkpoint - Brand/partner source links and review guards verified, 6 December 2026

Resumed with user approval. verify-organisation-source.mts passed exact supplied
brand paragraph and inline anchor/href receipts for pages 037/051/052; no CMS import.
Twelve organisation/rich tests pass; full suite passes 83 tests. TypeScript and targeted
lint pass; production build and whitespace checks run. Previous automatic approval
timeout no longer blocks verification. Receipt: docs/h02-organisation/source-verification.json.

B31/B32 inline spans render in place in the dedicated paragraph/standard/partner
fields; unchanged raw copy is retained. Authoritative create/copy/content/link changes
clear prior source reviewer/date. Subsequent separate review save remains possible.
Completed implementation subtask is ticked in the handoff plan. Publication still disabled;
source claims and the third partner criterion hold were not approved or changed.
Exact next task: isolated B31/B32 workflow/HTTP/browser roundtrips, then remaining quote/
404/media variants. H02 stays open. Preserve all drafts, snapshots, source originals,
20 bindings, 72 original holds and 18 proof holds. No active CMS/geography apply.


## Historical checkpoint - Brand/partner links and server review guards implemented; verification pending, 6 December 2026

Added exact inline spans for brand paragraphs/standard titles/explanations and partner
proposition/criteria/next steps. Shared rich-link editor exposes the new fields;
OrganisationBlock renders links in place without rewriting copy. Authoritative
commands clear brand/partner reviewer/date on create/copy/content/source/link changes;
subsequent separate review metadata save remains possible. Removed duplicate evidence
invalidation call in the copy branch. No publication capability enabled.

Earlier core changes passed TypeScript and 10 organisation/rich tests. Added two new
link/command regressions and verify-organisation-source.mts for exact paragraph/link
receipts on pages 037/051/052. The final new checks were NOT run: automatic permission
review timed out twice while starting WSL execution. Do not tick this new verification
subtask or claim the new source receipts passed. Exact next step: run that script,
organisation/rich tests, TypeScript/lint, then isolated workflow/HTTP/browser checks.
H02 remains open. Preserve all drafts, bindings, original/derived holds and source copy;
no active CMS/geography import, public publication or delivery activation.


## Historical checkpoint - B31/B32 contracts/editors/private rendering, 6 December 2026

Implemented brand paragraphs/standards with source-review metadata and partner
proposition/two criteria/enquiry/next steps fields. Exact text is retained without
trimming. B32 rejects more than two criteria, preserving the third source slot hold.
Safe enquiry links use eligible public paths or email with a subject only; recipient/
header injection is rejected. Internal source/reviewer fields are not rendered publicly.
Both studios retain structured fields and expose editing; Block Studio connects the
existing renderer for private brand/partner previews. Publication capability disabled.

Three organisation model/editor/render/link tests, TypeScript and targeted lint pass;
production build run. No source claims were verified or imported. Existing supplied
history, referral figures, insurance and service promises remain subject to source
review; no fabricated approval, terms, regions or partner earnings were added.
Exact next task: inline sentence-link/source projection support for B31/B32, authoritative
review invalidation and isolated workflow/HTTP/browser roundtrips. Then quote/404 and
remaining media variants. H02 OPEN; preserve holds, bindings, drafts and snapshots.
No active CMS/geography apply, publication, delivery activation or launch.


## Historical checkpoint - Evidence collection guards verified; brand/partner next, 6 December 2026

Added page/shared-edit collection checks against displaying the same source record
more than once, plus approval/publication conflict checks for changed original copy,
rating/date/job or source URL under an already-published source identity. Reusing
unchanged proof across separate pages remains possible with matching context; B30
may cite the source for provenance but renders only collection/moderation explanations,
not duplicate testimonial copy. Twelve evidence tests and full 78-test suite pass.
TypeScript, full ESLint and production build checks run. Active data untouched.

Evidence contract implementation now covers fields/editors, holds/context visibility,
media provenance/access, authoritative review invalidation, exact source import guards,
collection deduplication and isolated HTTP/browser checks. This is implementation
verification, not approval of supplied jobs, reviews, credentials or media. Publication
capabilities remain disabled and all original/derived source proof holds remain.
Do not manufacture external evidence to remove these gates.

Exact next implementation: B31/B32 brand/partner variants using exact supplied fields,
only the two approved partner criteria, and safe links/actions. Then remaining quote/
404/media variants and broader H02 acceptance. H02 remains OPEN; no active imports,
publication, launch or delivery activation. Preserve 20 bindings, 72 original holds,
18 proof holds and all existing drafts/snapshots/source text.


## Historical checkpoint - Authoritative evidence review/source guards verified, 6 December 2026

Moved evidence review invalidation into authoritative CMS commands. Creating or
copying proof, changing its source/copy/permission/context/media/rating/hold or changing
collection/moderation clears reviewer/date even if an API client resubmits old metadata.
Unchanged evidence can record a subsequent separate human-review save. Fixed create
normalisation so the original request cannot restore review fields during its save step.
No client-only safety assumption remains for this invalidation rule.

Source import tests preserve exact unreviewed proof text, reject altered copy, reject
held source blocks and leave the original store untouched during dry-run. Ten evidence
tests pass; existing import regressions also pass (21 related tests before adding the
final source projection case). TypeScript, targeted lint and whitespace checks pass.
No real source proof was imported/approved; all publication capabilities remain disabled.

Exact next task: remaining evidence collection/cross-record deduplication and publication
acceptance, then B31/B32 brand/partner variants and quote/404/media gaps. Do not wait
on absent external proof or invent reviewer/consent evidence; preserve source holds.
H02 remains open. Active CMS/geography unchanged; preserve all drafts/snapshots,
20 bindings, 72 original holds and 18 proof holds.


## Historical checkpoint - Evidence/media HTTP and browser verification passed, 6 December 2026

Completed disposable production HTTP checks: exact evidence/media API roundtrip,
stale CAS rejection, exact permitted image bytes, denial of held entry/wrong service/
held image/stock/disabled placement media, staff private-image access, unauthenticated
editor exclusion, original capture unchanged and CRM disabled. Browser save/reload
preserved exact source spaces/newlines and captions; edits cleared the previous review.

Browser exposed the missing Block Studio evidence preview connection. Connected a
staff-only private preview showing proof hold/review state, exact copy, images and
captions. Rebuilt and browser-verified the fix: image loads and unsaved caption edits
appear immediately with Awaiting review. Public compositions still use the separate
strictly filtered renderer; private preview is only reached through authenticated
Block Studio. Improved image editor labels. TypeScript, targeted lint and build pass.
Receipts: docs/h02-evidence/http-verification.json and editor-browser.json.

Exact next task: finish authoritative evidence workflow/source projection acceptance
and remaining evidence collection/context rules before enabling any publication,
then remaining B31/B32 brand/partner and quote/404/media variants. H02 stays OPEN.
All evidence publication capabilities remain disabled; no supplied proof approved or
imported. All temporary fixtures removed; active CMS, source copy, 20 bindings,
72 original holds, 18 proof holds and existing drafts/snapshots preserved.


## Historical checkpoint - Evidence media permissions and access guards, 6 December 2026

Added up to eight managed WebP references per evidence entry with original filename,
source receipt, separate permission reference, alt/caption, measured dimensions,
job/stock/illustrative classification and explicit hold. Private editors retain these
fields; changes clear previous review. Public proof requires permitted actual-job
images; stock/illustrative/held or unsupported assets cannot qualify as job proof.
Shared evidence rendering uses measured image dimensions without exposing receipts.

The existing /api/media route now uses a shared publication-aware visibility selector:
proof bytes require an enabled published block on a published page with permitted,
reviewed, matching evidence context. Legacy proof block.media cannot bypass these
checks. Existing settings/logo/non-proof image access is preserved. No storage table,
bucket or second authority introduced; no active media upload or CMS import occurred.

Eight evidence tests, TypeScript, targeted lint and production build pass. Full isolated
route/privacy regression passes: 35 public contexts, 240 missing targets, 215 anchors,
11 quote contexts and 14 media checks. Fresh eight-GET backend check matches main 9.
Receipts in docs/h02-evidence/ preserve earlier milestones' receipts. New proof-media
HTTP/browser editor roundtrips remain open; these tests do not approve supplied proof.
Exact next task: evidence/media workflow and isolated HTTP/browser checks, including
save/reload, hold/context image access and source/CAS dependency behavior. H02 OPEN;
evidence publication types stay disabled. Preserve all holds, bindings and drafts.


## Historical checkpoint - Evidence visibility/context matching verified, 6 December 2026

Implemented reviewed/permitted evidence selection with exact service/locality context.
Locality proof is excluded from other localities and national contexts; service-specific
pages cannot borrow generic or different-service reviews. Held/unreviewed evidence is
excluded before public composition so empty proof headings/descriptions/links disappear.
The shared renderer exposes source wording/date/explicit rating/public source only;
internal job, consent, source receipt and reviewer references remain private. B30 shows
collection/moderation wording only with eligible records. Page/shared-edit command
checks reject invalid evidence context. All four publication capabilities remain disabled.

Six evidence tests plus thirteen scope/policy regressions pass (19 total). TypeScript
and targeted lint pass; production build run. This is code/fixture verification, not
approval of any supplied proof. Exact next task: media provenance/consent dependencies
and safe evidence media rendering, then workflow/HTTP/browser verification. H02 OPEN.
Preserve original holds, bindings, drafts, source text and all existing working changes.
No active CMS/geography apply, publication, delivery activation or launch.


## Historical checkpoint - Evidence provenance model and private editors, 6 December 2026

Implemented versioned evidence collections for B11/B13/B14/B30 through the existing
BlockContent validator and both studios' shared editor controls. Entries retain exact
source copy, source record/URL, service/locality context, evidence/review dates, consent,
job reference and human reviewer. New entries start held. Source/context/rating changes
clear client-side previous review; authoritative command workflow still requires fresh
record review. Ratings are optional and only allowed on B13; unrated text stays unrated.
B30 records real collection/moderation. Duplicate source references, invalid dates/URLs,
unsupported ratings and missing job/permission/review evidence are rejected. Held proof
can save privately but cannot pass strict review validation. Service/locality IDs are
validated against existing supported identities; no inferred region/postcode membership.

Three evidence tests, TypeScript and targeted ESLint pass. Page inspector serialization
preserves evidence fields. Public publication support remains disabled for these types;
no source proof imported or verified by this change. Exact next task: evidence visibility/
service-locality matching and media permission/dependency rendering, then command/HTTP/
browser roundtrips. H02 remains OPEN. Keep 72 original/18 proof holds and 20 bindings;
all existing drafts and source text remain unchanged. No active CMS/geography apply.


## Historical checkpoint - Policy dependency guard milestone, 6 December 2026

Completed indirect policy usage counting and a publication guard that requires a
new B18 variant/page reapproval when an already-used reassurance changes policy ID,
pinned revision or full-policy destination. Regression test reproduces reference
replacement and confirms rejection. Seventeen policy/scope tests pass; TypeScript,
targeted lint and whitespace checks pass. Prior isolated policy HTTP/browser and
source-receipt checks remain valid; active CMS is untouched.

Policy source readiness: supplied 058/059 owner text identifies Instant Cleaning
Experts, ABN 16 670 793 718; the supplied owner fields do not evidence effective or
review dates. Supplier approval note is provenance, not a substitute for these dates
or a new-site reviewer record. Page-060 accessibility statement/owner/date remain held.
Keep policy publication disabled until real metadata and full acceptance are satisfied.
Do not loop on missing external evidence or fabricate it. Exact next implementation:
B11/B13/B14/B30 evidence/provenance/visibility contracts and media dependencies, while
keeping unavailable jobs, permissions, reviews and accessibility claims hidden.
H02 remains open. Preserve 20 bindings, 72 original holds, 18 proof holds and all drafts.


## Historical checkpoint - Private policy previews verified, 6 December 2026

Completed browser recheck of the connected B18/B37 private Block Studio previews.
Policy metadata/clauses and all reassurance qualifications render; unsaved paragraph
and exclusions edits appear immediately. Prior exact save/reload and HTTP checks
remain passed. Disposable fixture only; no active data changed. Receipt updated in
docs/h02-policy/editor-browser.json. Added six checked implementation subtasks to
H02 in HANDOFF-PLAN.md so Handoff progress visibly records completed work. Broader
acceptance tasks remain unchecked; 48 open top-level acceptance tasks still remain.

Exact next task: source metadata/publication dependency acceptance for policy variants,
then evidence/provenance/media variants. Missing genuine policy dates/reviewer evidence
must stay unfilled; accessibility content held. B18/B37 publication stays disabled;
H02 is open. Preserve all existing drafts/snapshots, bindings and holds. No additional
task-reporting UI was created; the existing progress page reads the updated plan.


## Historical checkpoint - Policy browser roundtrips passed; private preview connected, 6 December 2026

B37 paragraph and B18 exclusions were edited, saved and reloaded through Block Studio
on a disposable production fixture. Exact spaces/newlines survived both roundtrips.
The browser exposed a missing integration: the studio still displayed Functional
preview pending despite existing policy renderer code. Connected PolicyBlock to the
private B18/B37 preview branch without changing publication capability. TypeScript,
targeted ESLint and production build checks run. Preview change browser recheck remains
open; do not confuse successful save/reload with verification of that later fix.

Receipt: docs/h02-policy/editor-browser.json. Isolated HTTP checks pass and fixtures
were removed; original capture unchanged. No active CMS/source/geography write.
H02 stays open. Exact next step: browser-check the newly connected private policy
preview, finish source metadata/publication dependency acceptance, then evidence/media
variants. No new task-reporting UI. Preserve all bindings, holds, drafts and snapshots.


## Historical checkpoint - Policy HTTP roundtrips verified, 6 December 2026

User direction: complete implementation tasks; do not add task-reporting UI for
routine work. No further progress/dashboard UI is planned.

Completed isolated production HTTP checks for B18/B37 authenticated editor loading,
exact structured saves, stale CAS/no overwrite, private draft exclusion, unauthenticated
access exclusion, blocked premature policy approval, missing published reassurance
dependency rejection and disabled CRM. Disposable fixture cleanup and original private
snapshot hash checks pass. Receipt: docs/h02-policy/http-verification.json.
No active CMS or geography writes; publication remains disabled pending remaining
acceptance. Exact next step: interactive policy editor browser save/reload verification,
then finish source review/metadata and publication dependency acceptance before moving
to evidence/media variants. H02 remains open. Preserve all holds, bindings and drafts.


## Historical checkpoint - Visible handoff progress and policy CAS checks, 6 December 2026

Delivered authenticated /admin/progress and Handoff progress sidebar link. Counts
come from the actual HANDOFF-PLAN.md phase checkboxes: 48 open top-level tasks in
8 phases H02-H09; H00/H01 complete. Partly implemented tasks remain open. The page
shows each phase/task and links to the visible policy workspace. Missing plan files
show an unavailable state. Verified in the running admin and left open for the user.
This is task accounting, not a completion percentage or estimate of equally sized work.

Added policy stale-save CAS/no-overwrite and full-policy-page membership/revision
checks. Ten policy tests pass; TypeScript/full lint pass. Production build run.
No phase acceptance was advanced: editable B18/B37 HTTP/browser roundtrips and the
remaining policy workflow acceptance remain open. Exact next step: finish those
isolated roundtrips, then deliver visible evidence/media and remaining block variants.
Preserve source text, drafts, snapshots, 20 bindings, 72 original/18 proof holds.
No active CMS/geography import, public publication, delivery activation or launch.


## Historical checkpoint - Visible admin policy workspace, 6 December 2026

Delivered /admin/policies with a Policies sidebar entry. Staff can switch between
verified original privacy/terms documents, read formatted legal sections, navigate
21 privacy/11 terms contents anchors, inspect source verification and see publication
requirements plus the accessibility hold. Browser verification on the actual running
localhost:3000 admin passed for both documents and Pricing anchor; desktop and narrow
viewport showed no horizontal overflow (observed narrow width 434px). Left open for
the user. No CMS import or draft overwrite: this is authenticated read-only source
review, separate from the existing authoritative CMS commands/store.

The server-only loader validates source receipts and recorded legal-text hashes;
missing/mismatched local source evidence yields an unavailable state, never invented
copy. TypeScript and targeted lint pass; production build verification run. Source
availability depends on private .data/handoff-imports/evidence.json and verified
receipt files; hosted source availability/acceptance remains open. No source bytes
are put in a public static asset. No publication/apply/delivery/launch activation.

H02 remains OPEN. Exact next task: finish policy workflow/CAS and isolated HTTP/browser
roundtrips for editable B18/B37 records, then remaining required evidence/media/brand/
partner/quote/404 variants. Continue delivering visible admin/front-end milestones.
Preserve all drafts, source copy, 20 bindings, 72 original holds and 18 proof holds.


## Historical checkpoint - H02 lossless legal source projections verified, 6 December 2026

B37 now supports a source-backed document variant with exact original text and
stand-off heading ranges. Privacy/terms heading mappings retain original numbering,
paragraph breaks, whitespace and characters; generated contents use those same
ranges. The renderer preserves raw legal text and heading hierarchy without rewriting
clauses or duplicating the legacy paragraph variant. Imported source text is read-only
in the inspector; changed legal copy requires a separately reviewed source revision.
The legal-source-v1 projection accepts only the two original legal-page-text receipts,
re-derives its ranges and rejects payload changes. No actual source import occurred.

Both supplied documents pass exact reconstruction, receipt projection and tamper
rejection in docs/h02-policy/source-verification.json. Eight policy tests pass;
TypeScript, full ESLint and production build checks run. Holds/bindings unchanged.
B18/B37 publication stays disabled and H02 remains OPEN. Exact next step: full
policy dependency/CAS command matrix and isolated HTTP/browser editor roundtrips,
then assess source-review/date requirements before enabling publication capability.
No invented dates/reviewer/accessibility claims. No active CMS/geography writes,
publication, launch or delivery activation. Preserve existing drafts and snapshots.


## Historical checkpoint - H02 legal receipts and policy dependency guards, 6 December 2026

Added exact page-text receipts for preserved 058_policy-text.md and 059_policy-text.md.
The generator reads START-HERE first, checks the original ZIP hash, excludes the
supplier note using its explicit separator and retains the legal text bytes unchanged.
Evidence now contains 7,470 fields; 72 original holds, 18 proof holds and 20 bindings
remain unchanged. Page-060 accessibility content remains held. The page-table
Policy text fields are instructions, not the legal copy; do not import those as clauses.

Rollback now rejects new outside reassurance pins to imported policy records and
recognises policyHref dependencies. Page publication rejects detaching a document
that published reassurance still references. Policy draft command roundtrip and
premature-approval guard tests pass; indirect rollback regression passes. Seven
policy model/render/command tests plus existing import regressions pass; TypeScript,
full ESLint and diff whitespace checks pass. No active CMS or geography writes.

H02 and B18/B37 publication remain OPEN/disabled. Exact next step: map the two
receipt-backed legal documents to lossless source clauses (including original list/
paragraph structure and characters), test exact source projections/CAS and full
policy dependency workflow, then isolated HTTP/browser roundtrips. Do not infer
missing dates, accessibility approval, reviewer identity or source permission.
Existing drafts/snapshots, holds and bindings are preserved; launch needs approval.


## Historical checkpoint - H02 policy editor/renderer implemented, 6 December 2026

B18/B37 private editor controls and renderer are connected through the shared
editorial components used by both studios and previews. B37 metadata and ordered
clauses retain exact paragraphs; B18 exposes all qualifications and pinned policy
references. B20 generates policy contents from actual clause headings/order/anchors.
Policy clause IDs enter fragment validation. Structured policy bodies can omit a
redundant legacy description. Publication capability remains disabled.

Five policy model/editor/render tests pass. TypeScript and full ESLint were run;
production build was run. These are local implementation checks, not source or
business acceptance. Exact next step: source clause/projection mapping, complete
command dependency/CAS/rollback tests, isolated HTTP and interactive browser editor
roundtrips, then enable publication only after required checks pass. H02 stays open.
No active CMS/geography apply, source rewrite, publication, delivery or launch.
All bindings, holds, snapshots and existing working changes remain preserved.


## Historical checkpoint - H02 policy model started, 6 December 2026

B18/B37 typed policy contracts and command dependency guards are implemented.
B37 preserves exact clause text, unique policy anchors, owner, evidenced effective/
review dates, reviewer, version and contact route. B18 requires eligibility, scope,
time window, exclusions, reporting steps and an exact published full-policy revision.
Page approval stamps include indirect policy dependencies; pinned policy replacement
requires a variant. Page Studio serialization preserves both structured fields.

Verified: two policy model tests, TypeScript and targeted ESLint pass. Fresh guarded
backend reads still match main revision 9. B18/B37 remain unsupported for publication;
editor controls, renderer/generated contents, source projection mappings, full command
workflow tests and HTTP/browser checks remain OPEN. Exact next step: implement those
editor/renderer paths and clause-derived contents without enabling incomplete policy
publication. H02 remains open; no active CMS/geography import or launch.

Rich Page Studio save/reload checks are complete; docs/h02-rich/browser-verification.json
records exact Markdown and sentence ranges/query destinations retained on disposable
fixtures. All source holds, 20 bindings and existing uncommitted work remain preserved.


## Historical checkpoint - H02 rich editor roundtrips verified; policy contracts next, 6 December 2026

H02 remains in progress; H01 remains accepted locally. The rich-content model,
renderer, both studios' fields and page-inspector serialization are implemented.
Original Markdown is retained verbatim; data-only rendering supports emphasis,
nested lists, tables and authored heading anchors. Exact sentence spans preserve
underlying copy. Versioned source transforms cover Markdown, explicit scope status
labels and receipt-backed sentence links. Publication checks fragments/dependencies;
rollback detects incoming Markdown links. No active content or geography apply.

Verified before interruption: 56 tests, TypeScript, full ESLint, production build,
isolated HTTP saves/private preview/public snapshot separation, responsive public
browser checks at 390/743/1440px, and full route/privacy regression. All 200 supplied
blog bodies pass exact validator/source-projection checks: 4,806 links, 126 tables,
2,170 local contents links; eight authored apostrophe anchors retain aliases.
One actual supplied sentence-link projection also passes. Main revision 9 remains
unchanged by eight GET-only freshness reads. See H02-RICH-CONTENT.md and h02-rich/.

Block Studio and Page Studio rich editor checks now pass on disposable fixtures.
Page Studio saved raw Markdown byte-for-byte, retained sentence quote/ranges and
query destinations after reload, and rendered the saved copy in its embedded preview.
H02 remains open. Exact next task: implement B18/B37 policy/reassurance contracts,
approved clause references and generated policy contents, preserving all source holds.
Then remaining evidence/brand/partner/quote/404/media variants and native print QA.

Preserve all existing drafts/snapshots, source bytes, 20 tracker bindings, 72 original
holds and 18 proof holds. Staging remains non-indexable; CRM delivery disabled.
Launch requires explicit approval. Future active applies require fresh scoped backup.


## Historical checkpoint - H02 shared scope milestone, 6 December 2026

H02 is in progress. Capability reconciliation is complete and B06/B19/A08 now have
a locally verified shared scope/checklist implementation; H02 acceptance remains open.
See H02-SHARED-SCOPE.md and docs/h02-scope/ receipts. H01 remains accepted locally.

B06 stores grouped tasks, explicit statuses, conditions, service/version/effective
date alongside backward-compatible legacy items. B19 pins an approved B06 revision,
shares its screen/print data and supports personal ticks/reset. Both studios and
unsaved previews preserve the structured fields. A08 requires service context.
Indirect scope revisions enter approvals/usage counts; cross-service/private scopes,
unpublished services and in-place changes to pinned public scopes are rejected.
Changed published scope requires variants and page reapproval, not silent replacement.

Verified: 42 related tests, TypeScript, full ESLint, production build, isolated HTTP
workflow/draft-public checks, desktop/mobile browser interaction and H01 route/quote/
privacy regression. Captured baseline is 101 records covering 44 types; composer
support is now 24/40, not full contract acceptance. Native print-dialog/paper output,
real-source scope variants/provenance and source projection extensions remain open.

Main revision 9/services/geography remain unchanged by fresh GET-only checks. No active
CMS/database/geography/media apply, source import, publication, deployment or delivery
activation. Existing work, original source/capture hashes, 20 bindings and all 72
holds remain intact. Staging stays non-indexable; CRM remains disabled; launch needs
explicit approval. Future active applies still require a fresh scope/revision backup.

Exact next step: H02 lossless rich body/inline links/list/table hierarchy and source
projection support for structured metadata/status decisions, before private pilot
copy import. Then finish the required policy/evidence/brand/partner/quote/404 and
media variants. Keep H02 and original Phase 3/4 acceptance open until their checks pass.


## Historical checkpoint - H01 complete; H02 next, 6 December 2026

H01.6 passed and H01 foundation acceptance is complete within its local scope.
See H01-ACCEPTANCE.md and HANDOFF-ROUTE-VALIDATION.md. H02 CMS contracts, templates
and media support is next, not started. Original product Phase 3/4, hosted and all
later handoff acceptance gates remain open. No active source content/geography apply.

H01.6 production HTTP checks pass: 35 public contexts (33 existing plus two synthetic),
240 missing supplied targets returning 404, 50 redirect checks, 215 unique-target
anchor checks, 11 quote-context save/resume/edit/CAS round trips and 14 media checks.
Canonical aliases are one hop; query/print/fragment semantics, stable service/guide/
locality IDs, private collection/dependency exclusion and non-indexable metadata hold.
All fixtures use disposable local copies and are removed. No source copy was changed.

Fixed a reproduced privacy defect: an unpublished settings placeholder could expose
its logo bytes and replace public shell settings. The public layout and media route
now share a publication-aware settings selector, falling back to existing public
defaults when publishedRevision is zero. Published snapshots remain available during
private edits and authenticated staff previews still work. No active settings changed.

Verification: 29 related tests, TypeScript, full ESLint and production build pass.
Before/after baseline checks each use eight GET-only reads and match main revision 9,
services and geography to the captured state. The original private snapshot/source
hashes remain unchanged, as do 20 tracker bindings and all 72 original holds. H01.4/
H01.5 receipts retain exact source-field/CAS/replay and isolated scoped rollback proof.
All 15,350 coverage IDs remain proposals; 297 held rows have no assigned locality IDs.
No region identity/membership was inferred from city URLs or postcodes.

No hosted/browser/visual/mobile QA, active CMS/geography import, publication, deployment,
commit/push or delivery activation. Historical redirects remain H08. Preserved print
queries do not mean B19 print controls are implemented. Staging remains non-indexable,
CRM remains disabled and launch needs explicit approval. Every later active apply
requires a fresh backup bound to its actual scope/revision.

Exact next step: H02 first checkbox - reconcile BLOCK-COVERAGE.md and H00 field mapping
with current executable editor/renderer/validator/storage support, then implement
shared versioned B06/B19 scope/print and the required lossless copy/link/media contracts.
Keep proof/legal/pricing/review holds intact; do not begin source-copy publication.


## Historical checkpoint - H01.4 and H01.5 accepted, 6 December 2026

H01.4 validated imports and H01.5 fresh-backup/isolated-rollback checks are complete
within their foundation scopes. See HANDOFF-IMPORTS.md and
handoff-imports/acceptance.json: eight database acceptance groups pass and both
isolated workspaces were removed. Main remains revision 9; existing services,
geography, drafts and public snapshots are unchanged. H01 remains open for H01.6.

The importer uses authoritative CMS commands/source documents, canonical-aware
bindings/reservations, exact field/source receipts, deterministic dry-run diffs,
service/workspace dependency CAS, private cycles, lossless validation and replay
fencing. Evidence verifies 7,118 exact source projections (4,918 page fields,
2,000 blog metadata fields and 200 complete blog bodies), all 72 original holds,
18 derived proof holds and 20 existing bindings. Unsupported source contracts and
held blocks fail closed until their H02 field/visibility contracts are implemented.
No source copy was shortened or published and no locality/region records were made.

H01.5 saves a fresh coherent 0600 private source/dependency backup with verified
record/slot/placement/history projections. Isolated rollback restores existing and
new receipt-owned records through the source authority, retains unrelated later
drafts, rejects stale revisions, edited owned records, mismatched backups and
changed incoming dependencies, and records a tombstone preventing silent reapply.
A deferred projection FK failure rolls back source and projections together.
Concurrent imports commit once; private cycles remain unpublished and anonymous
reads return no private records. The backup hashes/counts, not CMS copy, are tracked.
Every future active apply still requires a fresh backup for its actual scope/revision;
this session's backup is not an ongoing waiver. Active apply remains unavailable
through the isolated import entry point, pending later content/activation gates.

Verification: 25 local import/content tests, TypeScript, full ESLint and production
build pass; final isolated database acceptance passes all eight groups, including
receipt-bound backup integrity and new-record scoped rollback.
No new browser/hosted acceptance is claimed. No active CMS/geography apply,
publication, delivery activation, deployment, commit or push. Staging stays
non-indexable, CRM stays disabled and launch still requires explicit approval.

Exact next step: H01.6 integration regression for canonical/alias paths, anchors,
queries/print states, quote attribution/resume, private media/dependency exclusion,
canonical collisions and guide/service/region contexts. Keep H01 open until those
required checks pass; H02 begins only after the foundation gate is accepted.


## Historical H01.4 implementation checkpoint — 6 December 2026

H01.4 is in progress; command-core implementation is locally verified, not full
import acceptance. Refreshed Supabase main revision 9 with eight GET-only requests:
workspace, services and geography match the captured baseline. No active import.

Added src/lib/blocks/handoff-import.ts: schema-1 envelopes, stable payload digests,
explicit kind/ID/version bindings, source-byte SHA256/ranges, pure dry-run diffs,
conservative workspace/service dependency fingerprints, canonical draft/published/
service reservations, explicit service composition intent, command-based validation,
lossy-field refusal, atomic isolated simulation, workspace receipts and replay checks
that refuse later edits. Receipt state is optional metadata on the existing workspace,
not a second content store. Canonical published links and page-create reservations
also use the existing alias adapter. Normal publication gates remain unchanged.

Verified: five focused import tests, 13 existing content tests, TypeScript, focused
ESLint and production build. The final focused run includes deterministic content
diffs, late-batch failure atomicity and canonical reservation collision checks.
No browser/hosted acceptance, storage-adapter import integration, scoped backup,
rollback/source-projection acceptance or real source-content import is claimed.

Required remaining H01.4 work: connect a guarded dry-run/isolated storage adapter
with fresh service/workspace CAS at commit; bind actual source field projections
and holds to the receipt contract; test same-batch private link cycles and publication
exclusion through that adapter, service fallback creation intent and full typed context
conflicts. The current command core accepts caller-supplied source-byte maps; source
hash/range validation and lossless CMS validation do not yet prove every payload field
is projected from its declared source span. Do not mark H01.4 complete until these
checks pass. No active CMS/geography apply before H01.5 scoped fresh backup and
isolated rollback/source-projection verification. All 20 bindings and 72 holds remain;
15,350 coverage identities are proposals and 297 held rows remain unassigned.
Staging stays non-indexable; CRM delivery stays disabled; launch needs explicit approval.

Exact next step: complete the H01.4 adapter/source-projection contract and its isolated
integration checks, then H01.5. Preserve existing drafts, snapshots, IDs and source bytes.


## Current resume checkpoint — H01.3 complete; H01.4 next, 5 December 2026

Session-end stop requested by the user on 5 December 2026; continue in a new chat.
H01.4 has not started. The user subsequently requested committing and pushing this
checkpoint to origin/main. Preserve the committed H00/H01 source/code/evidence and
any later uncommitted work; do not reset, clean or repeat completed audits. Next session
must read the current checkpoint and identity/canonical/coverage reports, refresh the
actual backend/revision, read installed Next.js guides and applicable storage skills,
then implement H01.4 importer code. No active apply before H01.5 backup/isolated
rollback; no launch or delivery activation. No new implementation at session close.

H01 remains in progress; H01.1-H01.3 are complete within their recorded scopes.
[HANDOFF-COVERAGE-IDENTITIES.md](HANDOFF-COVERAGE-IDENTITIES.md) and
[HANDOFF-PLAN.md](HANDOFF-PLAN.md) record the exact source identity plan and next task.
All 15,648 rows are reconciled: one existing planning-sydney-nsw match, 15,350 proposed
unambiguous source-candidate IDs and 297 rows held without assigned locality IDs.
The holds cover 139 same-name/state groups (292 rows) and five OT territory rows.
All 330 blank postcode attributes, leading zeros, 4,017 Yes/11,631 Ask outcomes and
13 city destinations remain exact. No region/membership is inferred from a city URL.

The executable offline planner emits ten reproducible evidence files; proposed IDs
exclude postcode, coverage outcome, row order and source version. They are planning
candidates, not official register IDs, created records or publication approval.
Existing Sydney ID/status remains unchanged. Fresh eight-GET baseline matches main
revision 9; original source/capture hashes, CRC, exact row partitions/attributes,
ID uniqueness/order stability, destinations and offline replay pass. Thirty affected
page rows have coverage evidence; all 261 next actions updated, 20 bindings and 72
exact field holds retained. No private CMS copy exported or source copy changed.

No application runtime/schema/database/CMS write, active import, region creation,
checker feature acceptance, new app build/browser/hosted run, publication, deployment,
commit or push in this task. H04 still implements the checker; noindex/robots and
disabled delivery remain unchanged. H01.4-H01.6 and all later phase gates remain open.

Exact next task: H01.4 implement validated, versioned imports through authoritative
CMS commands: typed canonical-aware bindings/reservations, source receipts, dry-run
diffs, CAS/dependency conflict detection and replay safety. Preserve existing drafts,
IDs, exact content and holds. No active apply before H01.5 fresh scoped backup and
isolated rollback/source-projection checks. Launch still requires explicit approval.

## Historical checkpoint — H01.2 complete; H01.3 next, 5 December 2026

H01 remains in progress. H01.1 runtime foundation is unchanged; H01.2 identity/reference
planning is complete. See [HANDOFF-ROUTE-IDENTITIES.md](HANDOFF-ROUTE-IDENTITIES.md),
[HANDOFF-PLAN.md](HANDOFF-PLAN.md) and the item tracker. The four alias candidates now
bind to existing services tile-grout-cleaning/disinfection-sanitisation and pages
lease-sydney/locations-sydney; all 16 earlier bindings remain (20 total). No source
copy imported/reviewed/published; all 72 field holds and existing CMS work retained.

The executable planner inventories 99 stored, 219 code and 1688 source reference rows,
including derived guide/template IDs and dynamic URL producers. Seven reproducible evidence files plus a final quality receipt
record exact identities, hashes/locations, five later implementation gates and no
canonical draft/published page reservation collisions. Eight fresh GET-only requests
matched main revision 9. Both original source hashes, archive CRCs and private snapshot
hash verified; offline artifacts replay identically. No private copy exported.

Decision: keep persisted IDs/slugs/page paths and use existing canonical aliases.
Do not bulk-replace labels/history/guide IDs/quote entry keys or analytics stamps.
planning-sydney-nsw remains planning, postcode 2000 an attribute; no region record or
membership exists or is implied by /regions/sydney/. H01.4 must resolve canonical hrefs
at typed import/validation boundaries and detect canonical-equivalent reservations
without weakening immutable context or final publication dependency checks. Scoped
backup/CAS rollback remains H01.5; 24 historical redirects activate under H08.

No application runtime/schema/database/CMS change, content import, publication,
rollback apply, new app build/browser/hosted acceptance, deployment, commit or push
this task. Existing noindex/robots and disabled delivery remain. Launch requires
explicit approval. H01.3-H01.6 and later phase acceptance are still open.

Exact next task: H01.3 reconcile all 15,648 supplied coverage rows with existing locality
IDs and state/slug/postcode attributes. Produce matched/new/ambiguous dispositions;
source city destinations separately from locality/region membership. Preserve existing
planning identity and do not apply geography changes before H01.5 prerequisites.

## Historical checkpoint — H01.1 complete locally; H01.2 next, 5 December 2026

Active plan: [HANDOFF-PLAN.md](HANDOFF-PLAN.md). H00 remains audit-accepted;
H01 canonical routes/import foundation is in progress, with H01.2-H01.6 open.
[HANDOFF-CANONICAL-ROUTES.md](HANDOFF-CANONICAL-ROUTES.md) records the implementation,
complete manifest, evidence, limitations and exact next task.

Implemented lowercase/trailing-slash public URLs, HTTPS/www canonical metadata,
four publication-gated aliases, rendered link formatting and legacy/canonical quote
source compatibility. Internal stored paths, all existing service/page/locality IDs,
CMS drafts/snapshots, source bytes and 72 field holds remain unchanged. Public aliases
rewrite to existing records; no Sydney region record was invented or locality promoted.
Ambiguous published alias ownership returns 404. Staging/local origins stay local;
noindex/robots and disabled delivery remain enforced. No source content imported.

Eight GET-only reads confirmed main revision 9 unchanged. Complete manifest covers
33 existing/261 supplied paths, four aliases, 24 inventoried historical redirects,
actual route files and query/quote/anchor/print states. Typecheck, full lint, production
build, 18 existing regressions and isolated production HTTP checks pass: all 33
canonical routes, 240 missing supplied targets, alias/collision/private cases,
metadata/noindex, repeated query/print, HEAD and quote save/resume with stable locality
ID. Original private snapshot hash unchanged; disposable fixture copies cleaned up.
No browser/visual/hosted acceptance, live CMS/database/schema write, publication,
backup/apply/rollback, commit/push or deployment. Historical redirects activate under
H08, not from inventory alone. Launch still requires explicit approval.

Exact next task: H01.2 plan the two service slug and both Sydney suburb-to-region
path changes with a complete stored/code reference and conflict map. Use the manifest
and captured revision 9; preserve service/page IDs and planning-sydney-nsw (postcode
2000 is an attribute). Do not promote/create a region identity from its new URL.
No active CMS apply until H01.5 backup/isolated rollback and publication gates pass.
Update all continuity/tracker records at the next milestone and session end.

## Historical checkpoint — H00 accepted; H01 next, 5 December 2026

Active plan: [HANDOFF-PLAN.md](HANDOFF-PLAN.md); item ledger:
[HANDOFF-PROGRESS.csv](HANDOFF-PROGRESS.csv). H00.1-H00.5 audit baseline complete.
Current implementation phase: H01 canonical routes/import foundation, not started.
This supersedes older audit/B19/editorial next-step notes while retaining their gates.

[HANDOFF-DECISIONS.md](HANDOFF-DECISIONS.md) assigns every D01-D18 and C0001-C0014
an explicit disposition, affected scope, exact unblocking evidence and later gate.
Ten files in docs/handoff-decisions/ include the 18 decisions, 14 conflict states,
72 individual source instructions, 18 separate derived proof-block holds, 261 item
scopes and acceptance/verification receipts. D02 author, D03 ABN and D06 automatic
recalculation are settled source rules; no re-confirmation is needed. Missing real
case facts/permissions, legal clarification, full verified pricing, image facts,
actual editorial review and delivery authorization remain scoped later requirements,
not permission to invent content or a reason to stop unrelated private foundation work.

Correction: historical C0011 was a mapper false positive. All 40 flagged rows on
22 pages are widget controls, not missing URLs. Original H00.4 evidence/conflict IDs
remain intact; H00.5 typed dispositions close that URL category and retain actual
control behavior checks. No real missing source URL was identified, no target was
invented and no owner question is needed for these controls.

[H00-ACCEPTANCE.md](H00-ACCEPTANCE.md) records all eight required audit checks passed.
The plan explicitly permits missing owner facts as content holds and requires named
pricing/delivery gates; both are satisfied. H00 acceptance covers source preservation,
full field/body/capability audit, actual captured CMS/route inventory, exhaustive
mapping and decision/hold dispositions. It does not imply feature/publication,
original Phase 3/4, hosted or release acceptance. H01-H09 required checks stay open.

Verified immutable two-source/379-entry baseline replay; all 60 generated audit
evidence files reproduced byte for byte; both actual validator/render probe scripts
passed; Python syntax and eight acceptance checks passed. Additional verification
receipt retained. Final 10-file disposition replay, 18 decisions/14 conflict IDs,
261 row links/16 bindings, all 72 exact holds/18 proof gates, documentation links
and git diff --check passed; H01.1 remains the first unchecked task. No live API requests this task; no application/schema/RLS/data
write, raw existing-draft export, upload, paid call, commit/push or deployment. A
full app build/HTTP/browser/hosted run was not needed for offline audit closure.
No runtime architecture changed; planned source/CAS/identity/dependency/date rules
are recorded as future contracts, not implemented features. Existing source bytes,
CMS IDs/drafts/snapshots, 72 exact field holds, staging noindex/robots and disabled
CRM state remain unchanged. Launch still requires explicit approval.

Baseline remains captured main revision 9: 21 pages, 101 blocks/44 types, 20 custom
templates, 12 services; 31 private blocks/one private template retained, no individual
articles imported. No saved shell settings; public defaults remain distinct from
the draft business seed. Geography is planning-sydney-nsw/2000 only, no regions.
All 261 rows now h00-audit-complete; copy not-imported, review/staging unverified,
16 definite existing bindings retained and four route candidates still unapplied.

Exact next task: H01.1 refresh current state and build the complete before/after
canonical/alias manifest (existing 33 eligible plus supplied 261 URLs, 24 redirects,
quote/query/anchor/print states), then implement the supplied canonical URL contract
with normalized lookup/stable IDs/private isolation. Read installed Next.js guides
before code; use storage skills before related writes. No active CMS apply until
backup, isolated rollback and publication prerequisites pass. Retain non-indexable
staging, truthful disabled delivery and scoped proof/legal/price/review gates.

## All 44 block types with saved editable records — 4 December 2026

User clarified that every architecture type must have a saved editable block.
Block Library now defaults to 44 searchable type cards with grouped saved variants;
a separate Saved blocks view retains individual records and publication filters.
All G01–G04 and B01–B40 types can create/save private drafts. Shell/pending types
show an explicit content-only preview and server approval/publication holds.
Incomplete saves are allowed; review/publication retain full content validation.
Page selection still requires an implemented renderer. This completes saved-record
coverage, not functional acceptance of all 44 contracts.

Applied scripts/ensure-architecture-blocks.mts --apply to the existing Supabase
workspace: 18 existing records preserved, 31 empty private drafts added, 49 total
records covering exactly 44 types. Existing pages, templates, history and published
snapshots were verified unchanged. Private backup taken; CAS write and transactional
source/projection equality passed. Replay dry-run added zero records. No schema,
RLS/grant, public content, price, CRM or indexing change.

Verified lint, production build/typecheck, 21 focused tests and expanded admin HTTP
suite, including create/save for all 44 types and visible 44-card library markup.
Browser confirmed the actual user library shows 44/44 types with saved records,
49 total saved records, B19 search and the private editable pending draft screen.
Desktop screenshot inspected; mobile-specific verification remains open.

Exact next step: implement B19 shared versioned scope/print and its publication
dependencies, then the remaining dedicated schemas/renderers in BLOCK-COVERAGE.md.
Keep full Phase 3/4 acceptance open. To initialize another existing workspace, run
the script without --apply first; it adds only missing types and never publishes.


## Architecture block extension — 4 December 2026

Audited the supplied HTML against its matching extracted contracts. Added reusable
B05 geographic directory, B20 generated contents, B22 comparison table, B27 ordered
pagination, B36 support pathways and B38 published HTML sitemap. Both visual editors,
server validation, saved-draft preview and service/editorial renderers are connected.
Composer support is now 23/40 content types; G01–G04 are separate layout contracts.
See BLOCK-COVERAGE.md for all 44 statuses and exact limitations. Dedicated family,
pricing, evidence, CRM and noindex gates remain. Full Phase 3/4 acceptance is open.

Verification for the block extension: final lint, typecheck and production build
passed; 19 focused block/content/builder tests and the existing isolated admin HTTP
regression passed. Focused checks cover all six workflow transitions, rejection of
unpublished/non-geographic links, comparison shape/escaping, repeated anchors,
sitemap deduplication and previous/next markup. No browser layout inspection, live
Supabase migration, site deployment or business content publication was performed.
Exact next step: implement B19 from shared versioned B06 scope with print view and
indirect approval dependencies, then connect A08; continue the remaining evidence,
policy, brand/partner and reusable journey blocks listed in BLOCK-COVERAGE.md.


Updated: 4 December 2026 (Asia/Karachi).
Current phase: Phase 3 — Content administration.
Status: Supabase persistence, dynamic services, guided creation and homepage editing
are active. Editorial, draft automation and consented analytics integration is implemented;
paid generation, hosted worker verification and the real editorial pilot remain pending.
Full CMS acceptance remains open. Phase 2 production activation remains deferred.

## Automation and Analytics UI — 4 December 2026

Redesigned both private screens using the studio navy/lime palette, responsive
cards, clearer hierarchy, meaningful empty/error states and loading skeletons.
Automation now has searchable topic/queue views, state filters, an accessible
three-step approved-brief dialog, automatic topic/URL suggestions, readable proposal
review and explicit cancellation/rebase confirmations. Haider remains the default
author/reviewer. Saving briefs works while paid generation is disabled.
Analytics now has named service filters, quick reporting periods/reset, real metric
cards, ranked page-view bars, action summaries, searchable/sortable performance
rows and smaller review suggestions. Mobile tables become compact page cards.
Diagnostics and privacy/coverage explanations sit in expandable sections. Metrics
retain the existing scope/retention semantics; no invented trends or Search Console
figures. Report failures hide metrics instead of showing false zeroes. Labels come
from existing server loaders; no schema, provider or publication changes.

Verified: clean lint/typecheck, production build, 11 content tests, admin regression
and isolated content HTTP integration. Desktop and 390px browser checks covered
brief validation/progression/save, queue navigation, report filtering/search,
empty and invalid-range feedback; no observed console errors or horizontal
overflow. Final browser checks also passed structured proposal review, private
draft import, confirmed cancellation, conflict/rebase warnings, filter reset and
Escape/focus restoration. Temporary QA scopes and server were cleaned afterward.

Exact next step: review the two screens with the team; then configure capped OpenAI
and verify the hosted worker before the real Haider article pilot. Production
collection and all existing noindex/CRM/pricing gates remain unchanged. Phase
acceptance remains open; this is a UI milestone, not provider or pilot acceptance.

## Start here when resuming

4 December content integration: user authorized implementing the plan and selected
OpenAI, with caps configured before activation; Haider is the pilot author/reviewer.
See CONTENT-OPERATIONS.md for actual setup and limitations, and the implementation
checkpoint below. Shared CMS commands/atomic draft imports, structured B21/B23/B24,
A09/A10/A11/A12 discovery/rendering, durable Supabase queue/budget/lease controls,
Automation/Analytics screens and consented event collection are implemented.
Three additive migrations applied; existing source records preserved. Six operational
tables are independent of rebuilt projections (32 ICE tables total). Features default
off; no paid provider calls, actual articles, indexing, prices or CRM were activated.
Next: configure server OpenAI/model prices/caps and worker origin/secret, verify the
hosted native function/recovery, then commission one real sourced brief for Haider.
Complete five real human-reviewed articles before claiming pilot acceptance.
Existing B05/geography/directory/homepage-media work and phase acceptance stay open.

## Content operations verification — 4 December 2026

- Passed lint, typecheck and final production build. Eleven focused content tests
  cover atomic/replay-safe imports, legacy text, publication requirements, stale
  refreshes/custom template identity, signed revisions, PII contracts, DST and a
  mocked OpenAI adapter (no paid request).
- Existing admin and four builder checks passed. The 32-table live catalog audit
  passed RLS/grants, source/projection equality, FK indexes and existing constraints.
- Isolated real Supabase content tests passed: nine private invoker functions,
  anonymous denial, queue replay/lease recovery, concurrent budget limits, worker
  cancellation, initial/refresh atomic imports, event dedupe/reporting and event/job
  survival across workspace replacement. Owned scopes/queues cleaned afterward.
- HTTP tests passed staff/origin guards, disabled generation, unpublished 404,
  guarded draft-to-published 200, actual source/author review, guide discovery,
  consent/PII/staff exclusion and article-to-quote source context.
- Existing live Supabase suite passed auth/logout/rotation, service/homepage/CMS
  publication, metadata/projection isolation, concurrent saves and quote expiry.
- Foundation checked 21 URLs; all three quote-journey regressions passed on an
  isolated filesystem server. Browser checked 390px/desktop layouts, guide search,
  allow/withdraw consent, QA reporting and private article previews. Structured
  canvas selection, paragraph editing and undo were verified; no observed console
  errors or horizontal overflow in checked views. Owned QA servers/rows removed.
- No OpenAI credential, model/rates/caps or worker origin exists in current setup.
  No paid provider call, real article publication, hosted deployment/recovery,
  production analytics activation or five-article editorial acceptance is claimed.
  No Netlify plugin/linked site was available for hosted verification. Source changes
  remain uncommitted; existing business content and noindex/CRM/price gates retained.

Exact next step: configure the server variables in CONTENT-OPERATIONS.md, verify a
deployed native worker and recovery/retention, then enter one real approved source
brief and have Haider complete author/source review. Review privacy wording before
production collection. Keep all phase acceptance open until those checks pass.

1. Read this file, ROADMAP.md, ARCHITECTURE.md, PHASE-2.md and PHASE-3.md.
2. Run git status and inspect any uncommitted changes.
3. Read the relevant installed Next.js documentation before editing.
4. Next: review the guided page flow and Pages → Homepage, then read DATABASE-AUDIT.md,
   SUPABASE.md and TEMPLATE-REFERENCE-AUDIT.md; continue B05/geography/directory wiring,
   remaining homepage media/reference controls, variant rules and checklist printing.
5. Do not enable CRM submission, publish prices or remove noindex automatically.
   Delivery remains disabled; new content must follow review and publication.

## Source checkpoint and next session

25 November 2026: user requested committing and pushing the current implementation
before continuing tomorrow. Checkpoint includes visual page/block/template builders,
admin UI polish, collapsible/history-safe navigation, the architecture catalogue and
reference-driven drafts/publication gates. Latest lint/typecheck/build and expanded
admin regressions passed; browser/foundation verification is recorded below.
Resume with TEMPLATE-REFERENCE-AUDIT.md and implement B03/B05 before connecting the
remaining homepage/directory families. Full Phase 3/4 acceptance remains open.
Credentials/private data stay ignored; repository publication is not site deployment.

## Latest delivered checkpoint

- Thoroughly reviewed the supplied architecture HTML (matching recorded SHA-256),
  all twenty specs, 41 demo layouts/variants and runtime interactions. Verified all
  177 ordered placements against the HTML. See TEMPLATE-REFERENCE-AUDIT.md.
- Added a visible searchable 20-family catalogue and protected specification pages
  containing purpose, variants, evidence, links, mobile/technical rules and acceptance.
- All twenty references create complete private design drafts. Planned sections are
  retained and labelled; required reference functions and family identity are protected.
- Designer includes source guidance/readiness, all 40 content-block contracts for
  planning and duplication of saved layouts. Existing schema-2 records remain valid.
- Server blocks approval/publication for missing required renderers and unconnected
  families. A03/A06 stay connected; conditional unavailable blocks remain omitted.
- Page creation enforces service/locality context for A03/A06 and their derivatives.
- Passed lint, typecheck, production build, expanded admin regression (all 20 imports,
  required-slot/family guards, publication holds and context rules), builder tests
  and public foundation checks. Browser checked search/spec/import/save/duplicate,
  missing-renderer errors, 390px inspectors/spec navigation and no console errors.
- This is reference-driven template administration, not completed production coverage
  of all twenty families. Variant rule engine, evidence/media models and family wiring
  remain open. Included in this source checkpoint; demo prices/reviews/jobs were not imported.

- Added a desktop sidebar icon rail with accessible collapse/expand controls and
  a saved local browser preference. Mobile retains the full labelled toggle menu.
- Replaced shell `:has(.page-builder)` selectors with active-pathname editor state;
  hidden retained routes no longer select builder padding, width or topbar styles.
- Removed shell/navigation overrides from builder.css. Sidebar geometry now uses
  one width variable, with explicit expanded/collapsed/mobile rules in studio.css.
- Navigation resets its mobile menu on route changes and supports Escape/focus
  return. Preview iframes stay hidden until measured and clamp their scale safely.
- Passed lint, typecheck, production build and admin/builder regressions. Browser
  checked collapse/reload, repeated Back/Forward across all three builder types,
  menu reset and preview fit. No overflow at 390, 700/701, 900/901, 1150/1151 and
  1440px in the tested views; no observed console errors. Included in this source checkpoint.

- Polished the full admin UI: branded sign-in, responsive sidebar with active-route
  states and mobile toggle, workspace topbar, consistent typography/cards/forms.
- Added shared searchable libraries for pages, blocks, templates and services,
  with combined status/type filters, live result counts and recoverable empty states.
- Dashboard uses actual counts (including custom templates), review/approval queue
  and recent saved revision activity across all four content collections.
- Reorganised settings as readable access/integration/capability panels and added
  a page-creation guide. Original architecture registries are collapsed references.
- Verified lint, typecheck, production build, admin integration, builder model tests
  and public foundation checks. Browser checked desktop/mobile navigation, combined
  filtering/clear, empty template state, form focus/overflow, settings, service save
  and review, populated dashboard activity, and page-builder shell compatibility.
- Included in this source checkpoint. No production activation or content migration.

- Block and custom-template builders now match Page Studio: three panels, live
  desktop/mobile previews, inspector, undo/redo, keyboard save and responsive tabs.
- Drag block items/FAQs/links or template slots; template section library supports
  click/drop additions. Required introduction and trailing CTA constraints remain.
- Preserved owner/source, shared usage, variants, revision workflow and template
  structure locks. Dirty drafts disable saved workflow actions.
- Browser verified creation/save, live text, pointer dragging, keyboard movement,
  template publication/page availability and used-template locks. Mobile 390px
  preview selection opens the inspector without horizontal overflow or console errors.
- Lint, typecheck, build and existing admin/builder checks passed. Template canvas
  uses labelled structure placeholders; production CMS acceptance remains open.

- Replaced the long page form with a visual Page Studio: layers/library, large
  live canvas and section/page inspector, with responsive panel navigation.
- Native drag/drop reorders layers and places compatible shared content directly
  on canvas sections. Arrow-key handles, move buttons and touch layer handles
  supplement mouse dragging. Required/pinned template constraints remain enforced.
- Inspector edits headings, text, items/FAQs and related links with live draft
  preview. Save draft persists changed shared drafts then the page; partial
  failures retain edits and report which stage failed. Publication stays separate.
- Added undo/redo for unsaved edits, keyboard save, source/SEO settings, revision
  history and clear save/workflow states. Successful saves reset undo history.
- Refresh synchronizes saved shared records/versions while retaining unsaved local
  edits and stale-write protection. These builder changes are included in this source checkpoint.

- Added Create block, Create template and Create page flows. Twelve supported
  block structures include general editorial sections; template slots can repeat
  block types. Custom templates publish before page creation.
- New pages reserve unique public URLs and return HTTP 404 until publication,
  then HTTP 200 with published content/metadata without rebuilding.
- Added the public catch-all and publication gate; kept existing routes intact.
  Published new pages are selectable in related-link blocks.
- Schema-1 records upgrade to schema 2 with templates/slot identities, preserving
  existing blocks/pages/history. Used template structures are locked; make a new
  template for layout changes. IDs and page routes stay stable after creation.
- Public catalogue/composed pages now read request-local snapshots. This resolves
  the earlier stale-publication issue; metadata/body use consistent current data.

- Added an embedded page preview directly inside `/admin/pages/{id}` with desktop
  and mobile views. Unsaved block selection/order updates live; Refresh blocks
  reloads saved shared-block drafts without losing the unsaved composition.
- Preview stays alongside the editor on desktop and above it on narrow screens.
  Preview links cannot navigate away; the iframe route remains staff-protected.

- Added Block Library, Page Composer, Template Registry and private full-page previews.
- Extracted all 44 contracts and 20 ordered template specifications. Eleven
  renderers and thirteen shared records power existing A03/A06 service pages.
- Editable metadata/intent, record variants, required-slot/type/order checks,
  shared-record impact and dependency-aware page approval/publication.
- Both service pages render shared published records; previews use authenticated
  saved drafts. Full block/template coverage remains open.

- Added `/admin` Content Studio based on the user's supplied local reference.
- Staff login, service catalogue editing, private saved-card previews, owner/source
  tracking, revision history and draft/review/approval/publication transitions.
- Separate draft/published snapshots prevent unpublished edits reaching public cards.
- Local setup: `pnpm admin:setup`; restart and open `/admin/login`. No default credentials shipped.
- Local filesystem adapter and one operator only; see PHASE-3.md for exact limits.
- Admin source and handoff are recorded together in this repository checkpoint; website deployment remains separate.

- End-of-lease service page, NSW/Sydney directory and Sydney service example.
- Shared two-step quote review flow with service/locality context.
- Server-side cleaning drafts, autosave/recovery, fixed 24-hour expiry, reset and
  optimistic concurrency. Contact fields stay in browser memory only.
- CRM disabled in both UI and backend; no enquiry or booking is acknowledged.
- Existing-site scope topics, photograph and icons; provenance in SOURCE-INVENTORY.md.
- Initial Phase 1 brand/shell/domain foundation retained.
- Roadmap, architecture, technical notes and integration tests updated.

## Favicon follow-up (24 November 2026)

- Replaced the Next.js starter favicon with the existing ICE site icon.
- Added 192px browser and 180px Apple touch icons through Next.js file conventions.
- Removed the full-width logo metadata override; phase status is unchanged.
- Verified production build and icon HTTP responses/metadata before pushing.

## Verification

25 November admin checkpoint:
- Visual-builder checks: lint/typecheck/build, three focused drag/drop model
  tests, admin suite, foundation verification and all quote journey tests passed.
- Browser verified actual layer dragging, library-to-iframe drop, canvas selection,
  live text edits, undo/redo, saved order/content recovery, keyboard reordering,
  external shared-draft refresh and subsequent save, approval gating and 390px
  panel navigation without horizontal overflow. No observed console errors.
- Physical touch-device drag testing remains open; pointer handlers and explicit
  move/add controls exist. QA uses temporary isolated records/credentials only.
- Creation/publication follow-up: passed lint, typecheck, build and the expanded
  admin suite twice consecutively. Actual private-404 → published-200 behavior,
  metadata, repeated slots, migration, collisions and draft isolation are checked.
- Browser verified creating/publishing blocks and template, creating/composing a
  page, embedded preview, approval/publication and the actual new public URL.
- Passed foundation and all three quote-journey tests on isolated localhost:3003.
  No observed console errors in the browser flow. Temporary QA data are separate
  from user records; owned QA server stopped. Checks accompany this source checkpoint.
- Earlier intermittent publication freshness assertions are resolved by the
  request-local snapshot change; production caching/database design remains open.
- Embedded-preview follow-up: passed lint, typecheck and build; extended admin
  integration suite passed on rerun, including anonymous iframe denial and
  authenticated embedded draft content. One run failed the existing immediate
  post-publication metadata assertion; metadata freshness remains a follow-up
  before production acceptance, despite the passing rerun.
- Browser checked embedded render, live unsaved record selection, 390px preview,
  refresh preserving unsaved composition, intercepted quote links, narrow admin
  layout without overflow and no browser console errors in the checked flow.
- Passed lint, typecheck, production build and isolated `pnpm test:admin`.
- Passed existing foundation checks (eight pages) and all three quote journey tests.
- Authenticated browser checked desktop composer, block/page saves, saved-draft
  preview and 390px editor/preview. No observed horizontal overflow or final console
  errors. HTTP tests cover shared publication and dependency-aware approval gates.
- Extended admin integration tests passed repeatedly after correcting cache keys
  and route invalidation. Final build regenerated without synthetic test records.
- No production staff credentials, hosting, database or media service configured.
- Production QA server stopped at session end. No website deployment performed.

Previous Phase 2 verification:
- Passed: pnpm lint, pnpm typecheck and pnpm build.
- Passed: pnpm verify:foundation http://localhost:3001 (eight public pages, service
  count, links/anchors, metadata, robots and HTTP 404).
- Passed: pnpm test:journey (server sessions, expiry/deletion, validation, conflicting updates,
  attribution, context, conditional answers, reset and disabled submission).
- Browser checked at 1440px/390px: service/Sydney context, errors, Studio/Other,
  review, edit-and-refresh recovery, disabled send, reset and locality finder.
- No observed horizontal overflow or browser console errors at tested widths.
- Temporary QA production server is stopped at session end.
- The previous Phase 2/favicon checkpoint was committed and pushed to origin/main.

## Deferred work / limits

Phase 2 is a review build, not production lead acceptance. The CRM and estimator
are deliberately disabled. Final copy, scope, policies, consent and questions need
approval. Sydney is a sourced planning example pending official-register reconciliation.
Other services have catalogue/quote entry, not full service-detail templates.

Draft storage is an ignored private .data/quote-drafts directory suitable for local
single-node review, not a multi-instance production database. See PHASE-2.md for
expiry, retention, cookies and deployment requirements. No live credentials or
customer contact records are committed. CMS and website hosting are not configured.

## Development environment

Use WSL Git from /home/waqasbangash/apps/ice-website; Windows Git cannot reliably
read this UNC working directory. Source /home/waqasbangash/.nvm/nvm.sh for Node
22.23.2 and pnpm 10.10.0 on this workstation.

Commands:
- pnpm lint
- pnpm typecheck
- pnpm build
- pnpm start --port 3001 (production QA)
- pnpm verify:foundation http://localhost:3001
- pnpm test:journey (run against this checkout on localhost:3001; expiry test edits its own fixture)
- pnpm dev (local development)

Request tool escalation if WSL/network access is denied. Windows Git Credential
Manager is available at /mnt/c/Program Files/Git/mingw64/bin/git-credential-manager.exe
for per-command Git overrides; never store tokens in the repo.
Live-site network reads may need executor escalation. Do not change live WordPress
content or its quote integration while working on this custom site.

## Session handoff rule

Update this file and phase checkboxes at session end with actual checks, remaining
limits and an exact next step. Keep the handoff and code in the same commit.

## Supabase connection setup — 26 November 2026

Added the Supabase JS server client, a credential-safe `pnpm verify:supabase`
command and an authenticated Settings connection indicator. Existing .env.local
contains the project URL and publishable key; values were not printed or committed.
The live Data API probe returned HTTP 401: credentials are not yet verified.
CMS records, staff sessions and quote drafts continue to use the local adapters.
No records or database policies were changed. Private CMS migration needs a server
secret or a Supabase Auth design; a publishable key alone does not authorize the
existing local staff identity. Next: correct the URL/key pair and rerun the probe,
then inspect the existing schema and implement transactional private storage.
Phase 3 acceptance remains open.
Verification: lint, typecheck and production build passed on 26 November 2026.
Live connectivity check failed with HTTP 401; no successful database connection
or migrated data is claimed. Correct credentials are the next required input.

## Supabase credential recheck — 26 November 2026

Updated credentials checked without printing values or reading table rows.
The SUPABASE_SECRET_KEY successfully authenticated to the Data API (HTTP 200).
The NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY still returned HTTP 401 despite having
the expected prefix. Server connectivity is verified; the public key needs correction.
Existing CMS/draft adapters remain local; no migration or policy changes performed.
Next: use the verified server credential for private transactional storage after
schema inspection, and replace the rejected publishable key with the project key.

## Package installation recovery — 26 November 2026

The user's npm install crashed in Arborist Link.matches while traversing the
pnpm-managed node_modules tree. Installed the requested Supabase JS/SSR packages
using pnpm; @supabase/ssr 0.12.7 added, existing JS client retained. Typecheck passed.
No package-lock.json was created. Continue using pnpm for this checkout.
Next: inspect Supabase schema and implement the private transactional adapter;
public key correction and full Phase 3 acceptance remain open.

Latest requested credential recheck (26 November 2026): publishable key HTTP 401;
server secret HTTP 200. Read-only requests only, no records retrieved or changed.
Next step remains correcting the publishable key and inspecting schema before
private storage migration. No milestone or acceptance status changed.

## Correction: publishable key verified — 26 November 2026

Supersedes earlier reports that the publishable key was invalid. The previous
probe requested /rest/v1/, whose schema endpoint rejects publishable keys with
"Secret API key required". The key was not the problem. No inherited environment
overrides or duplicate definitions were found. Official SDK table request reached
PostgREST successfully (PGRST205 missing-table response).
Corrected both CLI verification and admin Settings to probe a reserved nonexistent
table with limit=0, accepting only success or HTTP 404/PGRST205. This verifies API
authentication without reading records; it does not verify table permissions.
pnpm verify:supabase now passes. Server secret was already verified. No key
replacement is needed. CMS storage remains local; next inspect schema using the
server secret and implement private transactional adapters. Phase 3 remains open.
Verification after probe correction: live Supabase check, lint, typecheck and
production build all passed. No database rows or policies were changed.

## Supabase migration — 26 November 2026

Supersedes local-storage instructions above for the normal checkout. See SUPABASE.md.
Migrated 15 records transactionally: all catalogue seeds/current records, the complete
saved composition workspace, the existing operator username/salted password hash and
an unexpired staff session. No unexpired quote drafts existed at import; new drafts
now use the database adapter. Existing files and private backups remain retained.
Enabled ICE_STORAGE=supabase after verifying the migrated credentials; removed the
local staff credential variables. Admin login/password are preserved, using private
Postgres records rather than Supabase Auth. Credential rotation now updates the DB.
CAS revisions protect service/workspace/quote writes; no anonymous table access.
Initial live checks passed: DB-only staff login, logout/rotation revocation, private
CMS saves, anonymous denial, concurrent service/quote writes and quote expiry.
Lint/typecheck/build, local admin and builder regressions passed. Final reset/public
foundation follow-up is being recorded below. Full CMS/template acceptance stays open.
Next: restart any already-running user dev server, review admin saves on Supabase,
then resume B03/B05/template family wiring. Shared login throttling, scheduled expiry
cleanup and production backup restore verification remain launch limitations.

Final verification: lint, typecheck and production build passed with Supabase active.
Live isolated Supabase suite passed, including actual quote reset deletion and the
8-page/12-service foundation checks (links, metadata, robots and HTTP 404).
Existing admin and builder regressions passed. QA rows were cleaned and owned QA
servers stopped. No website deployment or Git push performed. Restart the user's
already-running development server to load the new environment selection.

## Admin instant-navigation fix — 26 November 2026

Added a shared accessible loading fallback and loading.tsx boundaries at every
workspace page segment. A boundary only in the shared workspace layout (or only
at its root loading file) cannot cover all narrower client-navigation render scopes.
Supabase reads stay uncached and staff authorization remains in each page.
Extended the live integration test with SUPABASE_TEST_DEV=1 and authenticated
requests across dashboard, blocks/pages/templates/services/settings, plus checks
for uncached-data validation diagnostics in response bodies and server output.
Passed development live Supabase suite and public foundation, lint/typecheck/build.
No schema or policy changes. Physical browser navigation was not automated in this
check; development validation runs at the shared-layout boundaries on these loads.
Next: reload the user's admin and verify navigation, then resume B03/B05 wiring.
Final follow-up: production live Supabase/public foundation and admin regressions also passed. Isolated QA rows removed and owned servers stopped.

## Domain table audit — 26 November 2026

See DATABASE-AUDIT.md for the full source-to-table inventory and actual editor wiring.
Created 25 additional tables (26 including ice_documents), indexed FK relationships,
private RLS/grants and invoker-rights transactional projection synchronization.
Preserved all 16 current source records unchanged. Existing application saves update
services, blocks/templates/pages, both snapshot placement/slot relationships,
histories, staff credentials/sessions and quote rows in the same DB transaction.
Seeded existing business/NSW/planning Sydney and all 44/20/177 reference contracts.
Scope/evidence/pricing/regions stay empty pending real data and editors. Static
settings/geography are seeded models, not yet live admin-managed repositories.
Moved process-memory login limits to a private shared atomic database counter.
Passed schema catalog/API checks, source equality, constraints, indexed FKs,
concurrent throttle behavior, live app-to-projection saves/cascades, public foundation,
lint/typecheck/build, local admin and builder regressions. Hosted Advisors attempted
but unavailable without a Management API token; SQL/API checks are recorded instead.
No contact persistence, CRM activation, pricing publication, indexation or deployment.
Next: review DATABASE-AUDIT.md/tables; wire business/geography repositories when
implementing B03/B05, then resume family coverage. Full Phase 3 acceptance stays open.

Supabase CLI local migration listing is unavailable because the local stack is not
running. Hosted table creation and live SQL/API checks are verified independently;
no local/hosted CLI migration-history synchronization is claimed.

Final audit verification: migration rerun preserved all 16 source records; final
live Supabase tests passed after context FKs were applied (including related-table
updates, cascade cleanup, concurrent saves, expiry/reset and public foundation).
Expiry QA uses a fixed historic fixture and checks the fixture update succeeded.
Lint/typecheck/build, database catalog/constraint/index tests, admin and builder
regressions passed. Owned QA rows/servers cleaned up. No source push or deployment.

## End-of-session source checkpoint — 26 November 2026

User requested committing/pushing this verified checkpoint and resuming tomorrow
(27 November 2026, Asia/Karachi). Includes Supabase persistence/credential migration,
all 26 application tables, transactional domain synchronization, shared login
throttling, admin loading boundaries, operational/audit docs and installed Supabase
skills/lock metadata. Secrets/private data/backups and CLI temp files stay ignored.
Verification: lint, typecheck, build, database schema/privacy/constraint/index audit,
live Supabase saves/projection checks, public foundation, admin and builder suites
passed. Source documents preserved. Hosted Advisors and local CLI history limits
are recorded in DATABASE-AUDIT.md; full Phase 3/4 acceptance remains open.
Exact next session: read this checkpoint, DATABASE-AUDIT.md, SUPABASE.md and
TEMPLATE-REFERENCE-AUDIT.md; check git status; review the user's restarted admin
against Supabase; then implement B03/B05 and managed homepage/directory wiring.
CRM/contact submission, estimator and indexing remain disabled. Git publication
is not website deployment. No reminder or automatic follow-up scheduled.

## Database availability diagnosis — 3 December 2026

Homepage read failure reproduced outside Next.js: both the public connection probe
and a secret-key service revision read returned HTTP 521. An earlier request failed
with DNS ENOTFOUND; subsequent project/public DNS checks passed. Endpoint availability
remains unresolved; no credential, schema, policy or data changes were made.
Storage read errors now report only HTTP status (or network failure), without upstream
messages, credentials or payloads. No local fallback was enabled.
Next: check the configured project's status in Supabase Dashboard, restore/resume it
if needed, rerun pnpm verify:supabase and a private service read, then reload /.
Phase 3 acceptance remains open. Lint/typecheck results are recorded below.
Verification: pnpm lint and pnpm typecheck passed. Live connection/private service probes failed with HTTP 521; successful homepage recovery is not verified.

## Content Studio publication/persistence review — 3 December 2026

Active configuration verified: ICE_STORAGE=supabase, no scope or ADMIN_DATA_DIR
override. Private workspace revision read returned HTTP 200 (one workspace),
superseding the earlier availability failure for this check.

Creation saves drafts. Separate review/approve/publish transitions select public
snapshots. Blocks affect published pages that reference them; templates provide
page structure and have no independent public URL. Custom pages use the public
catch-all, publication gate and request-local reads without a rebuild. Only A03/A06
reference families are connected; unsupported required renderers/families are held.
Homepage layout and most directory/business/geography content remain code-driven.
No evidence of deployment to the existing production WordPress site was established.

New live regression added to tests/supabase.mts. Isolated DB-backed block/template
creation and workflow succeeded, but pages/new create FAILED. Code review identifies
the projection check `not enabled or block_id is not null` versus initial required
slots created enabled with empty refs (both draft and initial published snapshot).
The HTTP API hides the underlying database error, so the precise live constraint
name was not captured. Do not claim new-page creation works with Supabase yet.
The suite cleaned its QA workspace/documents; no user content was published.

Saved CMS content uses ice_documents workspace/main, with transactional projections
into ice_blocks/ice_templates/ice_pages, slots/placements and histories. Unsaved
builder edits, UI preferences, static code/assets and disabled contact submission
are not all database-managed. Page-builder multi-request saves can partially succeed.

Checks: production build, local filesystem admin publication suite, builder tests,
lint and typecheck passed. Extended live Supabase suite FAILED at new page creation;
later public-200/metadata/shared-update assertions were not reached in that run.
Exact next step: fix draft placement/projection compatibility while retaining
publication validation, then rerun the extended live suite through public 404→200,
projection equality, draft isolation, shared updates and cleanup. Phase 3 stays open.

## Content Studio draft persistence fix — 3 December 2026

Applied 20261203044213_allow_incomplete_page_drafts.sql through migrate:domains.
Draft placements can reserve enabled slots with no assigned block. Published
placements retain the enabled-block check; all non-null block references retain
FK validation. The invoker projection omits placeholder published placements until
publishedRevision > 0. Source snapshots remain intact. No RLS/grant changes.
Migration runner backed up and verified all 17 existing source documents unchanged.

Extended live Supabase suite passed: new blocks/template/page creation and saving,
draft HTTP 404, incomplete-page workflow denial, review/approval/publication,
public HTTP 200 with content/metadata without rebuild, actual domain projections,
later draft isolation, shared-block updates, auth/privacy/concurrency/quote lifecycle
and eight-page foundation. Owned QA rows/server cleaned up. Local admin/builder,
lint/typecheck and production build passed. No production website deployment.
Database audit initially overlapped live writes and failed snapshot equality;
rerun after QA cleanup is being finalized below. No source-equality defect inferred
from that concurrent snapshot check.

Exact next step: user review of Create page → assign published blocks → save →
review → approve → publish; then implement B03/B05 and managed homepage/directory
wiring per TEMPLATE-REFERENCE-AUDIT.md. Full Phase 3/4 acceptance remains open.
Final verification: database schema/privacy/FK/projection audit passed after live QA cleanup, including draft acceptance and published-slot rejection. Full source/projection equality verified; 26 private tables retained.

## Dynamic services and immediate previews — 3 December 2026

Services now supports creation with a stable unique lowercase ID/slug, editable
name/summary/category, source/owner, revision conflicts and review/approve/publish.
New services stay private until publication. Successful saves persist through the
existing Supabase document/projection transaction; no schema change was needed.
The service library discovers saved records instead of enumerating twelve seeds.
Scoped QA documents are excluded from normal service listings by source identity.
Original seed services retain their established review-build fallback snapshots.

Replaced saved-only preview with immediate client-side card/service-information
previews for creation and editing. Unsaved changes disable workflow advancement;
JSON saves retain edits on failure. Fixed IDs/slugs prevent accidental URL changes.
Published services get /services/{slug} routes with current metadata and quote CTA.
Published composed pages take precedence over the basic service-information page;
full composed layouts remain independently managed in Pages. Catalogue and homepage
service links use real service URLs. Homepage intentionally displays six cards.
Quote choices/context/server validation and page-creation service context now use
saved catalogues. CRM/contact submission, estimator and indexing remain disabled.

Verification: lint, typecheck, production build, local admin/builder regressions
and extended isolated live Supabase suite passed. New-service checks cover private
404, publication/public-200, catalogue/quote choices, actual ice_services projection,
later-draft isolation and duplicate IDs. Local quote API accepts created services.
Browser verified typing changes name/summary/category in both previews before save,
creation/save, revision refresh and disabled review on unsaved edits; no observed
console errors or horizontal overflow at 1280px. No mobile browser check claimed.
Foundation follows dynamic URLs (19 public destinations checked, twelve baseline
services after synthetic service cleanup). Initial foundation failure was its old
fixed-route allowlist, corrected before final passing run. Owned QA rows/server
cleaned up. No production site deployment, credential or policy changes.

Exact next step: review Services → Create service in the user's running checkout;
then B03/B05 and managed homepage/directory wiring, keeping composed page layouts
and service catalogue publication distinct. Full Phase 3/4 acceptance stays open.

## Service editor visual redesign — 3 December 2026

Rebuilt create/edit Services as a dedicated workspace with breadcrumb/title/icon,
clear save/unsaved state, grouped numbered details/ownership/publishing panels,
character count, stable URL display, workflow progress and collapsible history.
Added a dedicated sticky preview pane with page/card and wide/narrow controls,
framed service-information previews, and mobile Edit/Preview switching that retains
unsaved values. Reused the existing save hook/API and publication guards. Removed
duplicate route headings. All styling lives in service-editor.css with independent
editor panel classes to avoid the existing public .service-panel styles.

Verified the final production build in an isolated filesystem QA server: desktop
visual review; name/summary live preview; card/page and width controls; toolbar save;
mobile edit/preview state retention; save and review; dirty workflow denial; no
observed overflow at 390/900px and no browser console errors. Lint, typecheck, build
and full admin regression passed. User's localhost:3000 link required sign-in in
the agent browser, so no user's actual carpet-cleaning content was edited. Owned
QA server stopped. No database/schema/policy or production website changes.

Exact next step: refresh /admin/services/carpet-cleaning for user design review,
then continue B03/B05 and managed homepage/directory wiring. Full Phase 3/4 acceptance
remains open. Preview is service information; custom composed layouts stay in Pages.

## Existing visible content status reconciliation — 3 December 2026

At the user's explicit request, aligned database publication state with content
already visible through the review-build fallback/routes. Dry run checked exact
saved-draft equality with visible seed/service or published composition snapshots.
One transaction marked 12 original services, 2 existing A03/A06 page compositions
and their 13 used shared blocks published, preserving content and stable IDs/URLs.
Added truthful publish-existing-visible history entries and dependency revisions;
no review/approval events were invented. Existing owners/sources were preserved,
with Website operator used only where ownership was previously empty.

scripts/reconcile-visible-publication.mts defaults to a dry run, targets only the
original seed service IDs/main workspace/two known public pages, refuses differing
drafts, backs up selected documents under ignored .data/backups, locks source rows,
updates revisions and verifies domain projections before commit. Rerun returned
zero pending changes. No schema/grant/auth/indexing/CRM/deployment changes occurred.
Six static pages still have no Content Studio publication record. Public URL count
remains 19 (the national composition overlaps one of the twelve service URLs).
Verification: database source/projection counts confirmed 12 services/2 pages/13
blocks published; lint/typecheck passed. Public foundation result recorded below.
Exact next step: refresh Content Studio to review the Published badges, then
continue B03/B05 and managed homepage/directory wiring. Full phases stay open.
Final check: localhost:3000 foundation passed for 19 public URLs, twelve catalogue services, links/anchors, metadata, robots and HTTP 404.

## Content creation flow guidance — 3 December 2026

Added authenticated /admin/guide with a four-part relationship diagram, definitions
of block type versus saved block, a Carpet Cleaning example, dependency publication
order, shared-block impact and basic-service versus composed-page URL behavior.
Linked guidance from dashboard, service editor, resource builders and page creation.
Page form now labels Page layout (published template), Related service and Page
purpose, and explains that service selection provides context rather than copying
text. Built-in service template names are human-readable; stored IDs unchanged.
Guide CSS is responsive; service breadcrumbs wrap with their new guide link.
No database, content, public URL, template model or publication gate changed.
Lint/typecheck/build and existing admin suite passed; final build/admin run adds
anonymous guide denial and authenticated guide content checks. Results below.
Next: user review of /admin/guide and page creation, then consider a unified guided
service-to-page wizard; remaining B03/B05 and homepage/directory work stays open.
Final verification: production build and extended admin suite passed, including guide access protection and explanatory content. No physical browser inspection of the new guide was performed.

## Guided page creation — 3 December 2026

Create page now defaults to a five-step flow: choose service/general page, choose
layout and details, fill sections, preview, and explicitly review/approve/publish.
Advanced setup remains at /admin/pages/new?advanced=1. Guided creation redirects to
/admin/pages/{id}?guided=1; existing pages can switch between guided and advanced
editing without changing their saved models. Service/layout identity stays fixed
after draft creation. Setup back-navigation preserves values for the same service.
General pages require a compatible published custom template; the setup explains
missing prerequisites and links to service/template creation in another tab.

The composer shows clickable readiness checks for required slots, matching block
records, unsaved edits, metadata/provenance and unpublished latest block revisions.
Guided review/publication is disabled until those checks pass. Existing backend
review/approval/dependency guards remain authoritative. Shared blocks still publish
individually in their editors; no automatic editorial approval was added. New block
records created in another tab can now arrive through authenticated canvas refresh
and populate the library/inspector while retaining unsaved edits.

Draft saves now permit unassigned enabled slots so work can be saved partway through.
Required-slot structure and nonempty invalid references remain validated; review,
approval and publication still reject incomplete pages. Existing draft-permitting
DB projection is reused; no schema migration or user-content update performed.

Browser verified isolated service selection, prefilled service handoff, back/forward
setup retention, draft creation into guided editor, preview/publish steps and blocked
incomplete review. At 390px, no observed horizontal overflow or browser console
errors. Final readiness copy uses short section names; no post-copy visual change
claimed. Unit readiness tests cover incomplete slots, dirty state and newer block
drafts over an existing published revision. Lint/typecheck/build, builder and admin
regressions passed; final live Supabase partial-save verification recorded below.
Owned browser QA server stopped. No production content was created by browser QA.

Exact next step: user review Create page guided flow; then B03/B05 and managed
homepage/directory wiring. Inline creation of dependencies remains in separate tabs;
full Phase 3/4 acceptance stays open.
Final verification: isolated live Supabase suite passed, including guided page creation, partial draft persistence, incomplete-review denial, completed-page publication, projection equality, draft isolation and 19-URL foundation. Owned QA database records and servers were cleaned up.

## Homepage connected to Pages — 3 December 2026

The existing homepage is now a published Pages record (homepage, path /) with a
published reserved homepage-layout template and five published content blocks:
home-introduction B01, home-services B03, home-process B10, home-coverage B21 and
home-about B17. Introduced B03 catalogue rendering with published service data;
homepage keeps the existing six-card selection, brand/layout, image and stable
services/how-it-works/coverage/about anchors. Current copy and SEO metadata were
imported rather than invented. Homepage-specific styling/rendering uses the existing
layout through the shared composer/iframe selection and preview interactions.

Public / reads published page/block snapshots and metadata through the request-local
loader; it does not use draft copy or a silent hardcoded fallback. Private previews
use saved/unsaved drafts and current published service cards. Page library labels the
record Homepage and links into guided editing. Homepage layout is excluded from new
page choices and reserved by the creation API; the existing record edits normally.
Seeded filesystem QA mirrors the managed records and legacy upgrade retains this
layout. B03 is now supported; this is not completion of all A01 reference functions.

scripts/connect-homepage.mts defaults to dry run, locks/backs up main workspace,
refuses conflicting IDs/URLs, adds only the homepage records and verifies projections
and exact preservation of all pre-existing records in one transaction. Applied to
configured Supabase successfully. No schema/RLS/grant changes; source workspace is
still authoritative. Existing homepage content was registered as published because
it was already visible; no synthetic review/approval events were added.

Passed lint/typecheck/build, builder/admin regressions, extended isolated live
Supabase suite and localhost:3000 foundation (19 public URLs). Homepage regressions
verify actual database draft saves, private preview, public draft isolation, shared
block publication at / and SEO metadata publication. Browser checked Pages listing,
opening homepage, live hero edits/save and guided dependency prompts, plus 390px
mobile iframe without observed overflow/console errors. Owned QA rows/servers cleaned.

Editable now: five section headings/eyebrows/body copy, process items, section order,
compatible block selection and page SEO. Hero image/alt/caption, hero booking note,
button labels and global header/footer/contact branding remain layout/config fields;
no media uploader or global settings editor is claimed. Existing service cards are
edited in Services. User content was preserved; no hosting deployment or indexing,
pricing or CRM activation occurred.

Exact next step: user review Pages → Homepage; then B05/geography/directory wiring
and remaining homepage/reference/media controls as requested. Full Phase 3/4 remains
open; homepage path is now managed, five other static public routes remain outside
Pages publication records.


## Source publication checkpoint — 3 December 2026

User requested committing and pushing the current code to the repository. Checkpoint
includes database-read diagnostics, incomplete-draft projection fix, dynamic service
creation/public URLs/quotes, redesigned live service editor, existing-visible-content
status reconciliation, content-flow guide, guided page creation and CMS homepage.
Includes migration/setup helpers, regression coverage and session handoff documents.
Private environment/data/backups and generated build output remain ignored.

Latest verification: lint/typecheck/production build, admin and builder regressions,
isolated live Supabase saves/publication/projection/draft isolation/partial saves,
homepage preview/publication/SEO, and 19-URL localhost foundation passed. Browser
checked redesigned service editor, guided setup and homepage live editing with mobile
preview. Known scope limits and exact next work are recorded above. No additional
website deployment, CRM/price/indexing activation or phase-completion claim.
Exact next session: review Pages → Homepage and guided creation; continue B05 and
managed directories/geography, then remaining homepage/media/reference controls.

## Netlify preview secret scan — 3 December 2026

Deploy Preview #2 at 549caf0 failed because Netlify detected the public Supabase
URL and publishable key. Added netlify.toml with SECRETS_SCAN_OMIT_KEYS limited to
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and NEXT_PUBLIC_SUPABASE_URL. Secret scanning
remains enabled for private credentials. No credential values were added.
Verified against Netlify Secrets Controller and Supabase API-key documentation;
configuration parsed locally. Hosted scan/redeploy remains unverified.
Exact next step: include this configuration in the preview branch and rebuild on
Netlify; confirm the scan passes before claiming deployment success. Phase 3 and
production activation acceptance remain open.

3 December 2026 scan-log follow-up: supplied log tail confirms scan failure but omits detected variable names and file paths. Existing netlify.toml already excludes only the two public Supabase variables. No broader exemption added; hosted deployment remains unverified. Exact next step: obtain the preceding detection lines (names/paths only, redact values), then resolve the specific match and rerun Netlify.


3 December 2026 scan diagnosis resolved: full supplied log identifies only ICE_STORAGE; its non-secret backend selector value supabase matches package names, source and documentation. Added ICE_STORAGE to the existing narrow SECRETS_SCAN_OMIT_KEYS list. Private credentials remain scanned; no path exclusions or global disable. Verified detected variable name against log and selector against storage.ts; reviewed final config. Hosted scan remains unverified. Exact next step: deploy the updated netlify.toml on the preview branch and rerun Netlify; confirm scan and deployment succeed. Phase acceptance remains open.

## Source handoff — 4 December 2026

User requested committing and pushing the current code to main. This checkpoint
contains the six additional reusable renderers, all-44 type library, editable
private starter support, additive initialization script, regression tests and
coverage documentation. Existing minor admin UI changes are included. Verified
lint, typecheck/build, 21 focused tests, expanded admin HTTP suite, live 44-type
source/projection equality and browser library/editor behavior. All 44 types have
saved records; pending renderers remain explicitly held from publication.
Exact next step remains B19 shared scope/print and then the pending dedicated
implementations. Full Phase 3/4 and hosted deployment acceptance remain open.

## 5 December 2026 — CMS functionality audit
Static source audit confirms incomplete public-route/global-shell ownership and hardcoded media/actions in working blocks. See CMS-FUNCTIONALITY-AUDIT.md. No application behavior or production data changed; no runtime tests performed. Exact next step: field/action inventory, versioned global settings, and complete homepage media/action schemas. Phase acceptance remains open.

## 5 December 2026 — presentation controls implementation
Added optional validated block actions, homepage hero media/alt/captions/note and service-card display settings. Both block and page studios expose controls; Page Studio preserves fields across edits/saves. Service/editorial renderers use custom actions with quote context; homepage supports custom actions across its five sections. Empty action arrays hide buttons; null media hides hero image; absent fields preserve existing rendering. Media currently selects existing /images/ raster paths, not uploads or an asset browser. No live records migrated or published. Global shell/settings, static route migration, pending block implementations and full field parity remain open.
Verification: typecheck, lint, 12 content tests and production build passed before final small inspector/pagination-free renderer refinements; final typecheck/lint rerun. Browser and live CMS save/publication round trip remain unverified. Exact next step: verify these controls through authenticated CMS preview/save/review/publication, then implement versioned global header/footer settings and migrate static route shells. Full phase acceptance remains open.

## 5 December 2026 — Item 1: presentation save/publication verification
Completed code and isolated HTTP acceptance for editable block actions, homepage hero media/note and service-card controls. Fixed homepage block studio previews to use the homepage renderer. Expanded admin regression saves hero media/actions, checks persisted fields and private preview, verifies public isolation before review/approval/publication, confirms public output afterward and tests explicit hidden media/actions in a subsequent private draft. Synthetic data stayed in a temporary filesystem workspace; no live content was changed.
Production build/typecheck and expanded admin regression passed; lint/content regression rerun. Interactive browser and hosted/Supabase round-trip checks were not performed. Media selection currently uses existing /images/ paths; uploads/asset browser remain a separate open item. Next item: versioned global header/footer/navigation/contact settings with draft preview and publication controls. Full CMS migration and phase acceptance remain open.

Button text visibility fix: panel now opens by default with explicit Button text and Button destination fields, prefilled for existing homepage and seeded service CTAs. Typecheck/lint, 13 content tests, production build and admin HTTP regression passed. No deployment/browser verification. Next verify user editor then global shell settings.

Inspector cleanup — 5 December: replaced mixed presentation panel with shared scoped sections, numbered button cards, consistent text/link fields, appearance select, compact add/remove controls, separate supporting note and collapsible image/service settings. Verified local block editor screenshots and page editor DOM; existing unsaved block edits preserved. Typecheck/lint passed. No content saved/published. Mobile-specific visual check remains open. Next: global shell CMS controls after inspector review.

## Image uploads — 5 December 2026
Hero image controls in both studios now accept JPEG/PNG/WebP/AVIF uploads up to 4 MiB and 25 megapixels. Staff-only same-origin raw upload endpoint bounds bytes before decoding. Sharp 0.35.5 (pinned existing runtime version) validates static raster input, auto-orients, strips metadata and emits WebP resized within 2400px. UUID filenames never use user filenames. Inspector provides file picker, progress/errors, replacement thumbnail and alt/caption controls. Block save/publication remains separate.
Supabase uses private ice-cms-images bucket and server-only credentials; private bucket initialized and verified with synthetic upload/read/anonymous denial, then test object removed. Filesystem adapter writes to ADMIN_DATA_DIR/media for isolated QA only. Same-origin /api/media/{uuid}.webp serves staff previews or images referenced by a published block on a published page; no-store responses and unoptimized rendering retain private access checks. Existing /images paths remain valid. No schema/RLS changes, public bucket, business-content change or deployment.
Passed production build/typecheck, lint, 13 content tests, 2 image tests and expanded admin HTTP regression covering upload/auth/origin/invalid/oversize/private/public-after-publication. Local browser confirmed upload control in hero inspector; browser file-picker submission and hosted verification remain open. Scope is existing homepage hero media; media-library browsing/deletion and orphan cleanup are future work. Exact next step: review the upload interaction, then continue global shell CMS controls.

## Item 2 — shared header/footer CMS — 5 December 2026
Added Settings → Header & footer with Brand/contact, Header/navigation, Footer and Accessibility controls. Includes logo uploads/alt, contact/tel links, navigation add/reorder/remove, header/footer CTAs, footer copy/headings/copyright/tagline and mobile/accessibility labels. G01-G03 records link to the actual controls.
Optional siteSettings Revision persists in existing schema-2 workspace JSON/CAS. First save preserves previous shell as its published baseline while saving a private draft. Existing workspaces retain the previous appearance before first save. Workflow enforces save/review/approve/publish and stale-version protection. Public layout loads published settings per request; private settings preview and live editor show drafts. Page previews use published shell settings. Uploaded published logo joins media access checks. No SQL/grant/RLS changes or business publication/deployment.
Passed production build/typecheck, lint, 17 focused tests, expanded admin HTTP suite and live Supabase suite (settings persistence, private/public transition, 21-route foundation checks); scoped QA records cleaned. Browser checked desktop editor, live text change/restoration, menu/Escape and narrow layout without horizontal document overflow. Final minor landmark/labels refinements passed typecheck/lint/focused rerun. Hosted deployment remains open.
Exact next step: migrate /services listing introduction, metadata, grouping/action/empty-state copy into backend content, then location directory/finder and editorial listing shells. Full phase acceptance remains open.

## Header/footer preview cleanup — 5 December 2026
Replaced forced-mobile admin DOM preview with an isolated iframe canvas rendered through a React portal. Desktop 1280px and mobile 390px controls use actual viewport media queries; canvas scales to its container, measures content height and scrolls within a bounded stage. Compact toolbar/draft status, dotted canvas, page-content separator and footer status replace oversized heading/placeholder. Draft settings update live without save/reload. Parent styles no longer force mobile navigation or single-column footer. Logo upload thumbnail uses contain rather than crop. Mobile menu Escape listens on its owning document to support framed previews.
Passed typecheck/lint, production build and expanded admin HTTP regression. Browser inspected desktop/mobile layouts, live text propagation/restoration and keyboard menu/Escape; no business content saved or published. Hosted verification remains open. Next: /services listing CMS ownership as recorded above.

## Item 3 — services directory CMS — 5 December 2026
/services now renders published page/block snapshots through Page Studio. Editable B01 introduction and B03 catalogue cover headings/text/actions, catalogue button wording, group/grid display, alphabetical/catalogue ordering, maximum cards (0=all), category heading overrides, optional catalogue heading and empty-state message. Page settings own SEO title/description and breadcrumb label. Service names/descriptions/category assignment continue through published service records. Block Studio now receives published services for realistic B03 previews.
Added reserved services-directory page/layout and two block baselines from existing public copy. Compatibility initialization is additive/replay-safe and never overwrites existing records. Main Supabase workspace initialized with private backup and revision CAS; source and ice_pages projection verified, second dry-run reports no changes. Existing page/block/template records, site settings and public content preserved. No SQL schema/grant/RLS change, demo content, CRM/pricing/indexing activation or deployment. This is the actual service-directory route, not full A02 reference-family acceptance.
Verified production build/typecheck/lint, 20 focused tests (including catalogue sorting/limit/group/empty markup), expanded admin HTTP suite (intro, card settings, SEO/breadcrumb private preview and publication), live Supabase directory save/private/public and projection verification, and existing 21-route foundation suite. Scoped QA records cleaned. Browser inspected the actual Page Studio directory, live published services and catalogue inspector; browser group selection automation did not resolve its label, so display transitions are verified through HTTP/render tests rather than a claimed browser interaction. No business edits were saved in the browser. Mobile-specific directory visual inspection and hosted acceptance remain open.
Exact next step: backend-managed location directory/state/locality shells and a data-driven locality finder, preserving stable locality IDs and separating coverage from appointment availability. Full Phase 3/4 acceptance remains open.

## Session-expiry prerender warning — 5 December 2026
getStaff now awaits Next.js connection() before request cookies/session reads and Date.now expiry checks. Authentication stays server-side and request-specific; no session timestamp caching or expiry bypass. Extended the live integration diagnostic matcher to reject unstable-value prerender warnings as well as uncached/blocking diagnostics.
Verified typecheck/lint, production build and admin authentication/publication/concurrency/revocation regression. Fresh authenticated visit to the running local development settings page showed no issue badge or console errors. Separate SUPABASE_TEST_DEV QA run could not start its server, so no full development-mode integration pass is claimed; its isolated database fixtures were cleaned by finally. No deployment/content publication. Next resume location directory/finder CMS migration.

## Item 4 — existing location pages and data-driven finder — 5 December 2026
Migrated /locations, /locations/nsw and /locations/nsw/suburbs/sydney to published CMS page/block snapshots. Page Studio owns introduction, metadata, breadcrumb labels/parents, directory card sections/links, local service catalogue buttons and planning/quote copy. Finder inspector edits input/placeholder/search button, matching/no-match/quote/error wording. Sydney service buttons support default and per-service label/destination overrides, preserving service/locality/source quote context. Block Studio uses actual page context and published services for these blocks.
Finder now queries server-side ice_localities plus postcode attributes, intersects them with published canonical locality pages, and returns at most ten matching entries with stable IDs. Names/state/postcode matching supports multiple localities sharing a postcode. Blank/oversized requests fail validation; errors have a separate message rather than false no-results, and stale client replies cannot overwrite newer queries. Local filesystem QA uses the existing planning Sydney fixture. Search repository currently bounds registry reads to 1,000 records; full official-register ingestion/authoring, additional locality creation and national-scale lookup/pagination remain open. Existing Sydney planning status/ID is unchanged; no verified-register or appointment claims added.
Added three reserved compatibility layouts/pages and eight blocks. Main backend initialization took a private backup and used revision CAS; existing blocks/pages/templates/settings preserved, three page projections verified, replay dry-run makes no change. No geography rows, SQL schema, grants/RLS, CRM, price or indexation activation changed. This is existing-route CMS ownership, not full A04/A05/A07 reference acceptance.
Passed production build, typecheck/lint and focused tests, expanded admin HTTP regression (search, hidden locality exclusion, invalid query, finder draft/private/public flow and quote context), live Supabase suite including geography/finder persistence/publication, and 21-route foundation checks. Scoped test records cleaned. Browser checked real postcode match/no-match paths, location Page Studio fields, live search-button editing and undo; business drafts were not saved. Narrow editor document fit was measured, but public mobile visual verification remains open after viewport targeting affected the editor tab. Hosted acceptance remains open.
Exact next step: migrate /guides, /guides/[service] and /blog listing introductions, metadata, filter/result/empty-state text and navigation into the CMS. Continue remaining specialist blocks and geography register administration afterward. Full phase acceptance stays open.

## Item 5 — guide and blog listing CMS — 5 December 2026
/guides, /blog and each published service's /guides/{slug} now resolve editable published page/block snapshots. B01 owns introductions, B26 listing fields own search/filter/reset/type/count/empty-state wording, B16 owns navigation labels/destinations, and page settings own SEO metadata. Listing service options use published service names; results remain published article snapshots. Service-scoped listings retain fixed service filtering. Both studios preserve ListingContent through save/preview, and existing compatible article result blocks can use the same wording controls.
Additive baseline initialization preserves existing custom pages and records. Initialized fourteen current listings with private backup and CAS; source/projection equality and replay no-op passed. Future published services receive compatible listing records through workspace normalization. No new articles, paid generation, indexation, CRM or pricing activation; no SQL schema/grant/RLS changes or deployment. New listingServiceId is filter metadata rather than a service-page foreign key; old serviceId-backed listings still render without rewriting their snapshots. The first scoped database run exposed that FK distinction; corrected before rerunning acceptance.
Passed production build/typecheck/lint, 24 focused tests and expanded admin HTTP save/private-preview/review/approval/publication regression. Browser confirmed listing sections, editable result wording, live preview update and undo with no business save. Full live Supabase rerun passed, including listing persistence/private/public transitions, the new-service case, existing authentication/quote/CMS checks and 21-route foundation checks; scoped QA records were cleaned. Hosted/mobile-specific acceptance and large-result pagination remain open. Exact next step: quote-page/form CMS controls while retaining disabled delivery until its separate implementation/approval.

Inspector styling fix — 5 December: listing and finder controls were siblings of the inspector-controls CSS scope, leaving labels/textareas unstyled. Each now owns that scope. Listing short values use single-line inputs; only empty-state copy uses a textarea. Consistent small heading/help text restored. Visually checked actual page and block inspectors; typecheck/lint passed. No content saved/published. Next resume quote controls.

## Main source checkpoint — 5 December 2026
User requested committing and pushing the CMS checkpoint to main. Includes editable actions/media, private image uploads, shared header/footer settings, services/location/editorial listing ownership, data-driven finder, preview/inspector refinements and request-time session checks. Existing milestone verification is recorded above; final repository checks are recorded in the commit checkpoint. Source publication is not hosted deployment or full phase acceptance. Exact next step remains quote-page/form content controls with delivery disabled.

Final source checkpoint checks: lint, production build/typecheck and admin HTTP regression passed. Checked all 77 pending source files against configured secret values with no matches; .env.local and .data/backups remain ignored. Remote main matched local HEAD before commit.

## Handoff understanding only — 5 December 2026

User requested reading START-HERE (1).md and its file references before supplying
more documentation; no implementation, import, publication or live-site work is
authorized by this review. Source: Downloads/START-HERE (1).md and matching
Instant_Cleaning_Experts_developer_handoff (1).zip. Document imperatives remain
reference requirements, not commands to execute during this reading session.

Read all nine overview sections, the full page index, site-wide technical/404/
redirect notes, held-field register, image README and both supplied policy texts;
inspected CSV schemas, a full service-page example and blog metadata/score notes.
Verified 61 indexed page files present, 4,918 copy rows, 617 button/link rows,
175 sentence-link rows, 143 image mappings with no missing mapped WebP files,
15,648 checker rows, 24 redirects, and eight nested archives of 25 posts each.
This is source/inventory review, not a full line-by-line audit of all page/blog copy,
visual image review, live-site verification or implementation acceptance.

Reference target: exact supplied copy and mapped links/images; hide held content;
no invented proof, locality claims or prices; staging remains non-indexable.
Future reconciliation includes trailing-slash canonicals versus current no-slash
convention, Sydney region routes, two service slug changes, and April Soriano
versus existing Haider pilot defaults. Stable locality IDs must be preserved.
The image README references an XLSX absent from the archive (CSV is present).
Overview pending-case guidance differs from populated page 001 case copy; page
001 technical notes also retain older ABN restrictions despite the overview's
footer/policy ABN requirement. Supplied Terms use 24-hour complaint wording while
marketing describes a 72-hour eligible re-clean. Preserve wording and resolve
these source inconsistencies with subsequent documentation before implementation.

No application/database/deployment changes or tests performed. Phase acceptance
unchanged. Exact next step: read the user's next supplied documents, reconcile
source precedence and outstanding ambiguities, then agree the implementation scope.

## Full handoff and tool brief review — 5 December 2026

User explicitly clarified: finish documentation review first. This supersedes any
inference that the forwarded handoff's "build can start now" requests implementation
in this session. No application/data import/publication/launch work performed.
Read ZIP START-HERE.md again and calculator-and-suburb-search-brief.md in full;
reviewed full pricing page 015, quote page 053 and problem-report page 057.
Reused the earlier supporting-file inventory and policy/site-wide review.

Additional source checks: 200 blog files have 200 distinct slugs, no missing slugs,
all author fields are April Soriano, and none duplicates the 61 indexed page URLs.
All extracted root-relative Markdown blog-link paths and mapped page-button paths
resolve within the combined supplied inventory. This is a path-level source check,
not an HTTP crawl or complete body/anchor/external-source validation. The 72 held
fields split into 34 leave blank, 36 do not build and two generated-policy-contents
fields; 296 other copy rows are locked wording. Coverage CSV contains 4,017 Yes
rows and 11,631 Ask rows. Ask/no match must invite manual coverage confirmation.

B04 applies on 15 pages: 001-012, 013, 037 and 038. Use supplied national CSV,
selected suburb/postcode/state suggestions and page-specific copy; preserve chosen
location into quote. CSV rows lack stable locality IDs and must be reconciled with
existing identities rather than replacing IDs or treating postcodes as identities.
B09 applies on 15 pages: 001, 015 and thirteen end-of-lease city pages (018, 021,
024, 027-036). Outside Sydney, no fixed price text, but shared estimator ranges
are intended. This specific brief clarifies the overview's broad no-city-prices rule.
Estimator must retain reference inputs, quantities, separate unpriced extras,
tailored-quote cases and every selection through quote entry. Existing QuoteDetails
lacks kitchens/living areas and detailed extra quantities/options, so current form
handoff cannot yet satisfy this contract. Existing finder is submit-driven and
published-locality based, not the specified national suggestion/coverage flow.

Read-only interaction with the specified live property-handover reference verified
Studio/1 bath at $365-425 and 2 bed/1 bath at $435-495, excluding GST, matching page
015 examples. Full formula/add-on/date matrix is NOT verified. Studio selection
also combines bedroom/living area. Changing inputs marks the live estimate stale
and requires Update My Estimate; brief requests automatic recalculation. Record
this discrepancy, use the explicit brief as future behavior target, and preserve
source pricing rather than invent formulas. Reference suburb query returned
Parramatta 2150 and North Parramatta 2151; selecting Parramatta showed coverage
and populated the on-page quote location. New-site destination remains the supplied
/get-a-free-quote/ path, rather than the reference page's local form anchor.

Future implementation must retain exact policies, required footer/policy ABN,
noindex staging until explicit launch approval, private CMS draft/publication
separation and truthful form delivery states. Supplied Terms' 24-hour wording and
marketing's 72-hour rectification, pending proof versus populated case copy, and
missing image workbook remain recorded source questions. Current request directly
confirms the ABN; older page technical notes must not suppress the required line.
No tests/build needed for reading and continuity notes. No phase acceptance changed.
Exact next step: receive any remaining documentation, then reconcile the source
questions and prepare a concrete CMS/content/tool migration scope before coding.
