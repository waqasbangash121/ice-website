# Architecture and implementation decisions

## Production migration history and release rehearsal · 11 December 2026 Sydney

The existing production schema was reconstructed from the eight tracked files in isolation with the same PostgreSQL and PGMQ versions. Production backfill and projections matched. Reconciliation inserted only the exact Supabase CLI migration records into the existing history table, with a serializable check of the raw schema, scoped content and empty history. Independent read-back confirmed the application schema and workspace data stayed identical.

The release rehearsal constructs a private prospective dependency view from a verified backup and expected record versions. It identifies blockers and checks existing incoming links. The normal individual CMS transition runs on a separate copy. The rehearsal returns evidence only and has no write or public routing interface. [Release audit](H09-RELEASE-AUDIT.md)

## Release follow-up · 11 December 2026 Sydney

The public Locations family uses the shared block-section identifier on the real finder section. The same fragment works in source layouts and seeded public Locations pages. A19 sitemap layouts use the existing published-only route inventory at `/sitemap/`, with an enabled B38 and no policy document. Legal A19 layouts still require valid B37 review and publication. The dependency planner accepts a verified owner-only backup and produces an offline target-first group order. It cannot publish content or change route eligibility. [Release audit](H09-RELEASE-AUDIT.md)

## Current checkpoint - versioned draft updates after source import, 11 December 2026 Sydney

The owner timing decision is stored separately from the original archive. Existing drafts were saved through normal CMS commands and persisted using one serializable, scoped revision check. The source import receipts and published snapshots were preserved while 112 draft records advanced one version. Production Supabase revision 23 matched the exact workspace and projection checks on read-back.

The release code recognizes eligible service-catalogue routes throughout article and shared block approval, uses the Sydney calendar for editorial dates, and supports the proven A19 policy composition behind the normal valid published B37 gate. The source text and legal headings remain protected. The source update does not weaken editorial, policy, media or publication dependencies. [Project checkpoint](PROJECT-STATUS.md)

## Previous checkpoint - scoped production imports and template review, 11 December 2026 Sydney

The scoped production transport locked and verified the expected workspace and dependency fingerprints before each revision. Its transaction checked the relational CMS projections after each update. Final independent read-back verified revision 22, including 273 workspace page records, 833 blocks, 45 layouts and row-level access protections on eight CMS collections. The 261 imported or updated compositions remain private drafts. Existing published snapshots stayed identical.

Template review now compares the validated ordered slots semantically. A PostgreSQL JSONB field ordering difference leaves an unchanged layout eligible for normal review. A real slot change still requires a structural edit. [Project checkpoint](PROJECT-STATUS.md)

## Previous checkpoint - production draft transport and private review, 11 December 2026 Sydney

The H06 native planner covers source-bound blocks, layouts and page drafts. The connector transport used a verified project-bound scope fingerprint, a serializable compare-and-swap write through the existing workspace document and in-transaction projection and dependency assertions. Production revision 11 matched the resulting native plans for 001–036 and retained the historic published snapshots. The remaining H06 production writes are blocked by automatic approval review.

H07 stores each exact Markdown article in one B21 body with page-level source metadata. The compact shared layout fits the existing record limit. Blog collections paginate 25 items and retain authored overrides. Private handoff previews can include saved H07 drafts. The ordinary preview sends only the blocks used by its page, while the embedded composer retains the catalogue required for editing. The public resolver, redirects and sitemaps share the publication model. The production crawl gate defaults off. [Current project checkpoint](PROJECT-STATUS.md)

## Current checkpoint - H06 reporting and ordered composition, 10 December 2026

The A18 composer adds the report controls after the facts section of the authenticated `/report-a-problem/` draft. Local browser validation handles the six sourced reasons and 20 MB image boundary. Unnamed controls outside a form avoid native submission even before hydration. The public A18 and fragment gates continue to require a real public target, and production delivery remains disabled.

Typed reassurance pins validate the exact published B37 content and enabled destination placement, including the policy's strict review metadata. Authored informational B18 retains its own source links and publication gate. Complete structured B06 scopes render their own copy and still require their existing eligibility fields and evidenced effective date.

## Previous checkpoint - H06 first-wave verification, 9 December 2026

The native first-wave operator limits active writes to source-bound create-only drafts for 001–017. It uses a project-bound backup and reviewed plan, repeats revision, service, geography and projection checks, and commits through the serializable source-document compare-and-swap. Rollback restores only receipt-owned records and checks incoming page, block and private navigation dependencies. Production execution still needs a matching native connection and explicit operation scope. Connector backups remain read-only planning evidence.

Page review can validate an enabled private reassurance draft with a complete matching record and eligible links. Approval and publication retain the public renderer and policy checks. The H06 ledger derives publication support from the runtime predicate and records actual enabled unbound or draft-only slots.

## Previous checkpoint - H06 production page 001 dry run, 9 December 2026

The production backup used one read-only Supabase connector statement for the workspace, service, projection and geography rows. The repository's backup logic verified those rows and saved a private scoped artifact. A separate statement captured the live workspace and services for the same planner and matched revision `9`, the baseline and the proposed diff. See the [project checkpoint](PROJECT-STATUS.md).

## Previous checkpoint - H06 local rollout preparation, 9 December 2026

Keep the actual CMS as the sole staging authority. Build identical source slot contracts once, and bind every consuming page to its original source receipt. Read the full original page to validate source layout names, version intent, slot order and rules. The backup and planner use the active workspace and service versions; local seed versions have no role in active writes.

Only the 15 specifically sourced regional-service drafts may be prepared without an invented locality. Gate their promotion on actual geographic dependencies. Preserve approved private proof/permission boundaries. Validate navigation on publication against public destinations, preserve list position through CMS save/render, and require source-layout action fragments to reach a rendered target. The exact decisions and limitations are documented in [H06 rollout and verification](H06-ROLLOUT.md).

The owner confirmed production as the read-only target for the page-001 operator session. The scoped backup and dry run require an authorized PostgreSQL connection to the same project so the planner can verify the current `main` workspace and service baseline. The Cloud runner's PostgreSQL connection failed at DNS resolution. The resulting local page packet carries source evidence only. See the [current checkpoint](PROJECT-STATUS.md).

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

### H02 final acceptance decisions

Use the installed local Chromium runtime for isolated browser acceptance when the
app browser connector is unavailable. Native PDF output is rendered and visually
inspected, with source task/page-bound checks; no physical-printer claim is made.
Private proof previews render retained introductions and collection provenance without
making proof public. Checklist checkbox widths override studio input sizing, and
print-only chrome/spacing rules retain readable, unsplit task rows. Specialist test
fixtures retain original review quotations as held, missing dates/permissions blank,
and generated policy contents use actual clause anchors. No approval/publication gate
was weakened; all source-specific assemblies exist only in disposable verification data.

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

### H02 source and preview decisions

Original-byte button destination receipts and bounded source transforms retain exact
labels, helper spans and canonical destinations. Source-bound future targets live in
private import receipts and private draft/studio validation only; strict review/public
link inventory is unchanged. B19 source may project its scope into B06 only through
the explicit source-bound adapter. Unpublished revision-zero checklist previews render
private source tasks without implying approval or inventing review dates. No new
quote draft store, database schema or public source route was introduced.

Media frames optionally retain an explicit aspect ratio; natural proportions remain
the default, measured width caps enlargement, and print CSS restores natural sizing.
Private article source previews can show their own exact source links without invented
publication dates. Public article/scope loaders retain publication requirements.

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

## Historical checkpoint — H02 optional field/media contracts, 8 December 2026

Extend the existing BlockContent revision/CAS store with optional versioned authored
groups, explicit contents targets and mapped media placements. Keep legacy arrays
compatible and reject duplicate representations. Route new variants through complete
composition rendering; retain editorial metadata and the existing single quote state.
Private authoring capability is separate from public approval: 36 content types have
private paths while the existing 24-type publication allowlist remains unchanged.

Media continues through the existing private WebP store. Source filename/hash/receipt,
classification, exact copy and review metadata survive UUID paths. Changed/copied
placements require a separate review save. Ordinary slots cannot bypass evidence
authority. Client filters receive public text/rendered proof; checklist clients receive
rendered images, not provenance. No schema, migration, second store or CRM activation.
See [H02-FIELDS-MEDIA.md](H02-FIELDS-MEDIA.md). Browser/print/full-source acceptance open.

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


Session end, 5 December 2026: user requested stopping and resuming in a new chat.
No further architecture/runtime/data changes. H01.4 importer implementation remains
not started; preserve all current identity/hold gates. The user subsequently requested
committing/pushing this checkpoint to origin/main; no architecture/data change is implied.

## H01.3 coverage identity reconciliation — 5 December 2026

No runtime architecture/schema changed. HANDOFF-COVERAGE-IDENTITIES.md and
scripts/reconcile-coverage-identities.py define a source-only identity plan: exact
state/name/postcode matching preserves planning-sydney-nsw; unique name/state source
groups receive proposed UUIDv5 IDs excluding postcodes/coverage/row order/version.
Committed IDs must later be reused via source receipts, never regenerated on updates.
Proposed records remain planning candidates, not official register entries or new
public pages. All 297 uncertain rows (139 duplicate-name groups and five OT rows) stay
without IDs pending explicit disambiguation/model decisions. Blank postcodes remain
blank; 15 cross-state postcode ambiguities require choice, not first-match binding.

Thirteen city coverage URLs match supplied pages; only Sydney currently has an
existing public runtime binding. Coverage destination, council and statistical Region
attributes do not create geographic region IDs or memberships. H04 may use exact
source rows for lookup before locality ambiguities resolve, without fabricating
locality IDs in quote handoff. Seven new state-code candidates need record provenance
before apply; no current state/locality/context/status changed. Main revision 9 fresh;
all 20 tracker bindings and 72 holds retained. H01.4 import commands are next; live
apply remains behind H01.5 backup/isolated rollback/source-projection gates. Staging
noindex, disabled delivery and explicit launch approval remain independent controls.

## H01.2 identity/reference plan — 5 December 2026

No runtime architecture changed in this task. HANDOFF-ROUTE-IDENTITIES.md and
seven reproducible docs/handoff-identities/ files plus a final quality receipt map four exact existing record bindings and
all literal/dynamic stored/code/source references. Retain service/page/locality and
derived guide/template IDs, slugs, stored paths, snapshots and history; public alias
spelling remains the H01.1 adapter. Four tracker candidates are now verified bindings,
not CMS writes. Current total is 20 definite bindings; historical H00's 16 stay intact.
Main revision 9 and original source/private snapshot hashes verified unchanged.

Future H01.4 typed import boundary must resolve canonical source hrefs and reserve
canonical-equivalent draft/published/service ownership without relaxing context or
final publication closure. No global replacement or early publication. Region URLs
are presentation: planning-sydney-nsw remains planning and postcode is an attribute;
region identity/membership requires separate sourcing and command/schema design.
H01.3 coverage identity reconciliation is next. Scoped CAS backup/rollback and
source/projection verification remain H01.5 acceptance, not completed here. Preserve
quote entry keys, signed analytics paths, noindex staging and disabled CRM delivery.

## H01.1 canonical URL adapter — 5 December 2026

URL spelling is a pure runtime adapter in src/lib/canonical-url.ts, never a second
content store or publication authority. Four exact aliases retain existing CMS IDs
and stored paths. Proxy checks current published records/code fallbacks first,
rejects ambiguous page ownership, issues one-hop GET/HEAD 301s and rewrites canonical
requests to internal routes. Standard URL avoids NextURL removing a supplied slash;
Next automatic slash redirects are disabled to protect private endpoint contracts.
Public layout receives the proxy-overwritten canonical path header for absolute
query-free metadata. PublicLink formats only valid public root-relative URLs and
preserves query/fragment bytes. Admin/API/assets/contact/external links are excluded.
Quote accepts both source spellings without rewriting old saved drafts; analytics
keeps existing internal identity/stamp paths and unchanged consent/payload checks.
Only the supplied public hostname normalizes HTTPS/www; staging/local origins never
jump to production. Existing noindex/robots/delivery gates remain in force.

See HANDOFF-CANONICAL-ROUTES.md and docs/handoff-routes/ for current state/evidence.
Main revision 9 unchanged via eight GETs. No database/schema/CMS migration, source
copy edit, region creation or locality status change. H01.2 plans persistent references;
H01.3-H01.6/import/replay/rollback/full privacy checks and hosted acceptance stay open.
H00 fingerprints are historical baseline evidence, not fingerprints of later code.

## Handoff migration planning boundary — 5 December 2026

[HANDOFF-PLAN.md](HANDOFF-PLAN.md) is the active migration execution plan; its
H00-H09 identifiers are separate from historical product phase numbers. The item
ledger [HANDOFF-PROGRESS.csv](HANDOFF-PROGRESS.csv) is project tracking, never a
runtime content source or evidence that a URL is already published. Original source
hashes and pending decisions live in the plan. No runtime architecture changed in
this planning session; Phase 3/4 acceptance and production activation remain open.

Future implementation extends the existing versioned CMS and loader/repository
boundaries. Imports require dry-run/conflict detection, source receipts, backup,
replay/rollback checks and private draft isolation; they must not write projections
as a second authority. Stable service/locality identities survive route changes;
postcodes stay attributes. Source text/media retain provenance and exact locked/legal
wording. Incomplete proof stays hidden. Canonical handoff targets and tool behavior
are planned requirements, not a claim they are implemented. Noindex staging, form
delivery activation and explicit launch approval remain distinct controls.

H00.1 milestone: source-data/handoff/2026-12-05 preserves the byte-identical supplied
ZIP and brief separately from runtime data. manifest.json records original and nested
archive paths, byte counts and SHA-256 hashes. scripts/preserve-handoff.py verifies
source hashes/ZIP CRCs, refuses differing copies/manifests and never extracts paths.
No runtime architecture or existing CMS state changed. Replay/overwrite refusal passed.
H00.2 offline audit complete: [HANDOFF-SOURCE-AUDIT.md](HANDOFF-SOURCE-AUDIT.md)
and docs/handoff-audit/ map all supplied fields/body structure and code capabilities.
No runtime architecture changed. Observed constraints for future design: B21 plain
text cannot preserve supplied Markdown/tables/inline links, specialized page
renderers have narrower handling than supportsBlock, generic JSON does not imply
specialized editable/rendered fields, and 1,000-block capacity is insufficient for a
naive 200-post import of six independent required blocks each. D12-D14 require a
measured versioned design and genuine editorial/source review evidence, not guard
bypasses or fabricated dates. Existing CAS/source-projection/publication boundaries,
stable locality IDs, source bytes, holds and staging noindex remain unchanged.
H00.3 complete: [HANDOFF-CMS-INVENTORY.md](HANDOFF-CMS-INVENTORY.md) and
sanitized docs/handoff-inventory/ distinguish actual main revision 9 from current
read bootstraps. Persisted/effective counts are 21 pages/101 blocks/20 templates,
12 published services, no compatibility additions. SiteSettings is absent; shell
settingsRecord defaults are not a saved CMS revision, and the separate draft
business seed is not runtime shell authority. Only planning-sydney-nsw / 2000 is in
geography, with no regions. Preserve that identity while reconciling new region URLs.
Source/projection and before/after equality passed via GET-only requests. Full source
capture stays ignored/private; tracked output uses IDs, hashes and public settings.
Thirty-three code-eligible routes and typed tracker bindings are inventory evidence,
not hosted route/publication acceptance. Actual block headroom is 899; capacity
and exact editorial contracts still need design. No runtime architecture changed.
H00.4 complete: [HANDOFF-CONFLICT-REPORT.md](HANDOFF-CONFLICT-REPORT.md) and
27 data-only evidence files join all source fields/links/media/bodies to actual
records/slots or explicit gaps. Eight freshness GETs matched main revision 9.
No runtime architecture changed. New observed design constraints: exact source
SEO titles need parent-template handling and independent breadcrumb labels; private
link targets form five cycles/240 items but current draft validation requires
published destinations; six national/Sydney shared blocks need distinct incoming
variants; only homepage hero has equivalent media controls/rendering. D16-D18 gate
future implementation without relaxing publication guards, overwriting shared
records or creating a second runtime store. Original 72 holds and all IDs preserved;
D04 proof conflict explicitly covers 18 populated source pages. Exact hashes only
for existing copy are tracked; full source remains in ignored private capture.
H00.5 complete: [HANDOFF-DECISIONS.md](HANDOFF-DECISIONS.md) and
[H00-ACCEPTANCE.md](H00-ACCEPTANCE.md) record 18 dispositions, 14 stable conflict
states, 72 exact field rules and 18 derived proof-block gates; all eight audit checks
passed. C0011 is corrected as a typed-control audit false positive, with original
evidence retained. No missing real URL or invented destination results from it.

Planned implementation contracts are explicit: canonical aliases preserve IDs and
normalized lookup; lossless rich content stays in the existing versioned CMS;
private target reservations require published or atomically approved closure;
unequal shared source payloads need variants/dependent reapproval; capacity remains
guarded until measured design; absent historical dates are never fabricated and
real future publication/review events supply genuine metadata when they occur.
Source/legal precedence and intentional holds remain intact. These are decisions
for later implementation, not new runtime/database behavior. Source/projection/CAS,
private capture handling, stable geography IDs and independent activation controls
remain authoritative. No runtime architecture changed in H00.5.

H00 is complete only as an audit baseline. Next: H01.1 canonical/alias manifest and
URL-contract implementation after current-state refresh, with no live CMS apply
before backup/rollback/publication prerequisites. Original Phase 3/4, H01-H09,
hosted, pricing, delivery and explicit launch gates remain open.
## Content operations integration — 4 December 2026

Implemented following user authorization; see CONTENT-OPERATIONS.md. AI output is
typed page-owned draft data, imported through shared CMS commands. Staff retain
review/approval/publication; source and author review cannot be granted by the AI.
The existing schema-2 workspace remains authoritative; optional editorial fields
preserve legacy records. A09/A10/A11/A12 and reference-derived editorial templates
share public/private renderers, with published-only collection results.

Six independent operational tables hold topics, jobs, artifacts, budget reservations,
events and rate counters. No cascade FKs target rebuilt CMS projections. PGMQ queues
are provisioned by migrations; runtime invoker functions retain restricted grants
and do not use SECURITY DEFINER. Stage leases fence late workers. CMS CAS, job lease,
cancellation and import receipt commit together for generated imports.

Native Netlify dispatch/recovery calls a secret-protected bounded Next stage endpoint;
native functions do not import Next request/server-only modules. Server environment
configuration selects OpenAI/model prices/caps and optional Serper; no credentials
or models are copied from Hyper Apps. Hosted worker/provider acceptance is pending.

Optional analytics requires consent and explicit environment/feature flags. Stable
scoped identities, signed rendered-revision/dependency stamps, allowlisted events and
sanitized canonical paths preserve attribution without collecting quote/contact/
session secrets. Raw range uniques are accurate within 90-day retention; longer
aggregate history and Search Console remain future work. Netlify preview contexts
are disabled explicitly. ICE's no-padding/no-forced-FAQ rules remain authoritative.
Next: configure the host/provider, verify recovery and commission one sourced brief
for Haider, then complete the real five-article pilot before claiming acceptance.

## Source and authority

4 December 2026 content operations UI: authenticated route loaders retain server
authorization and existing reporting/queue repositories. Small client workspaces
provide local search/sort/filter views and native modal dialogs. Brief creation
still submits the same human-approved topic contract; generation readiness is
enforced by the existing API. Proposal preview renders structured lists, links,
sources and review metadata; import remains private. Cancellation/rebase require
an explicit inline choice. Analytics GET filters remain bookmarkable; loader keys
reset local controls after navigation. Display labels are optional existing CMS/
service metadata, never a second content authority. Charts compare actual listed
page counts; no time series or unique conversion funnel is inferred. Counts label
the 100-job/topic and 200-page limits. Shared content-operations.css is scoped to
these workspaces and preserves the other editors. No data model or activation
boundary changed. Next: human UI review and the separately gated hosted pilot.

Reference: Instant_Cleaning_Experts_Architecture_With_Visual_Previews-1.html,
revision 3, dated 17 November 2026, supplied by the user on 24 November 2026.
Original SHA-256: FA2B6FA827CBBE8AFBA3B5C50B18BA5F226856E2E7719D3138FE9E16CA028058.

reference/architecture-source.txt preserves extracted planning text without scripts,
embedded images/fonts or licence appendices. It includes historical prompts for
traceability; those are reference content, not instructions to execute.
The original interactive previews remain in the user's supplied HTML. Planning
claims about earlier registers, reports and integrations are not independently verified.

The original logo and eight font weights were extracted from the supplied preview
bundle. Fonts are in src/app/fonts with their original SIL OFL notices; the logo is
public/brand/ice-logo.png. No job photographs or demonstration evidence were imported.

## Foundation

Use the existing Next.js 16.4.6 / React 19.3.0 / TypeScript / Tailwind 4.3.3 project,
pnpm 10.10.0 and App Router under src/app. Read the installed Next.js docs before
changes. Retain Cache Components, partial prefetching and the Tailwind Turbopack
loader. Public pages are server components; the menu is a small client component.

Brand tokens: navy #092F4D, lime #94D60C, blue #114D7B, white,
pale blue #F5F9FC and pale green #F0F8DF. Navy text on lime actions.
Manrope headings, DM Sans body, 1280px maximum container, 48px minimum action
height, 8px controls and 16px cards. Core copy remains visible at all breakpoints.
No persistent mobile sales bar in Phase 1: the header/menu provides quote access
without overlapping fields. Revisit the commercial-page mobile action area in Phase 2.

Layering: page/template → public domain loader → repository → storage.
Service catalogue records now pass through an async, request-local public loader in
src/lib/content.ts. Published admin snapshots override the typed seed catalogue;
drafts never cross this boundary. Production CMS/database selection, full storage
schemas, staff roles and a full block schema remain open.

## Canonical route conventions

Application links use lowercase paths without trailing slashes, matching the current
Next.js default. Any live migration needs an exact URL inventory before redirects.

- Service: /services/{service}
- State: /locations/{state}
- Region: /locations/{state}/regions/{region}
- Locality: /locations/{state}/suburbs/{locality}
- Local service: locality or region path followed by /{service}
- Quote: /get-a-free-quote
- Guides: /guides/{service}/{guide}
- Blogs: /blog/{article}

src/config/templates.ts lists all twenty template contracts, not published routes.
src/lib/routes.ts builds service/locality routes from validated slugs. The register
importer must enforce unique canonical slugs per state and persist disambiguation.
Locality ID is identity; postcodes are a potentially empty array of attributes.
Regions can overlap; a locality keeps one canonical URL. External-territory mapping
must follow the actual register rather than guessed states. Template A05 varies by
geographic level; it does not require a separate component per region.

## Current route availability

Phase 2 adds the end-of-lease service page, /locations, NSW/Sydney hubs, a Sydney
local service page and the two-step quote review journey. Draft APIs implement private
server-side recovery. CRM submission remains disabled as requested.
See PHASE-2.md for the exact route list, storage lifecycle and deferred activation.

Development metadata is noindex/nofollow and robots.txt disallows crawling.
These are development controls, not access protection. No domain, canonical origin,
production sitemap, ratings or unsupported structured-data claims have been invented.

## Data and editorial rules

Use central business, service, scope, geography, page, pricing, editorial, evidence
and lead records. Initial types are in src/types/content.ts; the catalogue is in
src/data/services.ts. Source service IDs/slugs have been preserved, including
pet-urine-removal and disinfection-sanitisation.

Prices require an approved version, charging basis, tax treatment and effective date.
Keep testimonials, ratings, credentials and case studies evidence-backed.
Hide optional proof when unsupported; do not import fictional preview rates/reviews.
End-of-lease policy wording must remain service-specific and conditional.
Guides and blogs have separate editorial roles; their proposed topics are not
measured keyword exports or approved final copy.

Every publishable page should carry a canonical intent, owner, source, review status
and approval trail. A candidate location route is not publication approval.
The full register and population scenarios in the source are unverified planning
inputs; do not mass-generate pages from those counts.

## Quote architecture for Phase 2

One quote route handles direct, service/locality and estimate entry. Store drafts
under opaque session-bound IDs with explicit expiry; personal details never enter
URLs or analytics. Keep attribution distinct from editable selections.
Validate on the server, version pricing, invalidate stale estimates, prevent
duplicate delivery and show success only after lead acceptance. An enquiry is not
a confirmed booking.

## Outstanding decisions and inputs

Production domain/hosting; CMS/database/auth/media choice; actual locality register;
approved detailed service scopes; final quote questions, consent and retention;
lead system and receipt behaviour; pricing/GST rules; evidence and policy wording;
existing route inventory; original preview design review.

## Initial Phase 3 administration

The user requested a reference-style admin and supplied hyper-apps-website locally.
ICE has its own Content Studio rather than sharing credentials or reference data.
Public routes use a `(public)` route group; the root holds fonts/metadata and the
admin has a separate shell. Public URLs remain unchanged.

Server-only admin modules implement salted scrypt credential verification,
opaque revocable sessions, runtime form validation and single-node local records.
Pages and mutation endpoints each verify staff identity. Draft and published
service snapshots remain separate, updates require matching revisions, and only
approved revisions can publish. Public data reads use a request-local snapshot
to guarantee the next request sees published content and matching metadata.

The admin now covers catalogue cards, reusable blocks, custom templates and new
pages with actual public URL publication, as well as A03/A06 compositions.
Evidence/media, other specialist block/template implementations, role
separation and durable database migrations remain open. One local operator can
perform every editorial step. See PHASE-3.md
for setup, security/deployment limits and the exact next step. No CRM, price or
indexation activation is included.

## Reusable block model

The original 44 block contracts and all 20 ordered template specifications are in
src/config/block-contracts.json, deterministically extracted from the supplied
reference by scripts/import-block-contracts.mjs. A block type is a component
contract; a content record is reusable data; a page composition references those
records using its template's required/conditional/optional slots.

Twelve supported content block types include B21 editorial body for general pages.
Thirteen initial records render the existing national/Sydney end-of-lease pages;
new records are created through the admin. Shared scope/FAQ/process records have
independent draft and published snapshots. Local introductions/context remain
separate. Variants create independent records, selected by matching block type.
The renderer and private saved-draft preview share implementation. Structured
plain text is escaped by React; the editor does not execute HTML or accept scripts.

The composer now embeds the authenticated preview route in an iframe. A client
canvas receives same-origin messages only from its parent, with fixed server-
supplied page identity/context and validated known block selections. Composition
changes remain in browser memory until saved; block content always comes from
the authenticated saved drafts. A ready handshake also reapplies unsaved choices
after Refresh blocks. Device controls use real 1280px/390px iframe viewports,
scaled to fit the admin panel. Embedded links are intercepted to retain the editing
context; the standalone saved-draft preview remains available.

The page editor now uses Page Studio with layers, a searchable record library,
canvas and inspector. Drag payloads carry the page ID plus a slot/record identity;
same-origin frame commands are checked against known slots and record types.
Shared pure helpers preserve required first/last reading order and distinguish
repeated block types using slot identities. Server validation remains authoritative.

Unsaved block edits preview through validated overrides in the authenticated
iframe. Refresh sends canonical saved records/versions back to the parent; dirty
local records retain their prior version so concurrent writes still conflict.
Saving writes changed shared drafts sequentially, then the composition. This is
not a multi-record transaction: a later failure reports partial saves and retains
browser edits. Successful saves clear the unsaved undo/redo stack and reload the
iframe while preserving device/selection. Publication remains the existing guarded
workflow; source data, consent/evidence rules and indexation controls are unchanged.

Page publication checks required slots, supported refs, stable identity, order,
metadata/intent and published approved block dependencies. Approval binds the
current dependency revisions and becomes stale if they change before publication.
Shared block publication intentionally updates every referencing public page;
usage lists expose the impact for editorial review. Seeded revision-0 public
content remains a review baseline, not business approval. Unsupported estimator,
review, case and policy slots cannot be enabled.

Composition records use an atomic, versioned, locked private workspace JSON file.
Schema 2 adds custom templates and per-slot identities; legacy schema-1 records
upgrade on read and persist on the next write without dropping existing content.
Repeated block types use distinct slot IDs. Original reference contracts remain
read-only; custom templates are editable, with structural changes locked once a
page references them. Create a new template for a different structure.

New pages reserve validated unique paths under the same write lock. The public
catch-all renders published snapshots only. A request-time Proxy gate sends actual
HTTP 404 for private/unmatched new public paths before streaming can send 200.
Existing routes, private endpoints and static assets bypass it. Publishing a page
activates its URL without a build; new drafts never create a public baseline.
The baseline exception remains confined to the two original review-build pages.

Public composed-page/catalogue reads use React request-local memoization and
Next.js connection(), with instant=false on data-driven page routes. This favors
immediate consistency over cross-request caching in the local adapter and resolves
the previously intermittent stale metadata/content assertions. Production database
and caching remain future work. See PHASE-3.md for setup, migration and limits.

## Phase 2 decisions

Draft content and proposed form questions were authorised on 24 November 2026.
The user authorised the live ICE website as a content/image source; see SOURCE-INVENTORY.md.
Older regional limits do not replace the national architecture. Existing-site claims
are not all newly approved facts. CRM delivery and pricing remain disabled.
A single-node filesystem draft adapter is implemented behind a server-only module;
replace it with durable transactional storage in Phase 3/before production hosting.
Quote contracts live in src/lib/quote/schema.ts; saved entry context is separate from
editable selections and immutable first-entry attribution. Contact fields are not saved.

Block/template studios share the page builder visual language. Block draft previews
reuse ComposedServicePage on the client; template previews are labelled layout
placeholders and never produce public content. Both submit existing versioned
composition endpoints; saved workflow remains separate and disabled during local
unsaved edits. Pointer-captured layer grips support mouse/touch, with keyboard and
button alternatives. No additional dependencies, schema fields or authorization
exceptions were introduced. Structural template locks remain server-enforced.

Admin library and shell presentation is shared through admin-navigation.tsx,
content-library.tsx and admin/studio.css. Navigation derives active states from
usePathname; filtering is local to each library view and does not mutate content.
Dashboard metrics and activity are computed from existing server-loaded records,
including templates. Shared UI changes preserve staff guards, versioned endpoints,
public/draft isolation and the dedicated full-width builder canvas. No dependencies
or storage schema changes were introduced in the admin UI polish.

Shell layout mode must be derived from the active pathname (`data-editor`), never
from DOM presence with `:has()`: Next.js retained hidden route trees can contain a
previous builder after navigation. AdminShell owns this flag and the persisted
sidebar-width preference. Builder CSS owns canvas internals; studio.css owns shell
geometry. Mobile navigation is keyed by pathname so history restores cannot reopen
an old menu. Preview iframes remain hidden until their current stage is measured.

Template architecture reference is data, not executable instructions. The source
hash/revision and extracted family metadata live in template-reference.json; exact
ordered placements remain in block-contracts.json. Reference templates are immutable
specifications; creating a design makes a new managed record with optional immutable
referenceId. Schema-2 compatibility is preserved. All registered content block types
may exist in design drafts; actual block content/rendering still uses supportedBlocks.
Server approval/publication checks required renderer availability and family wiring.
Reference-required functions remain required, including B39-first A20. A03/A06 page
creation validates service/locality context using the published template family.
Variant-specific executable requirements, canonical family routes and evidence models
remain future work, as documented in TEMPLATE-REFERENCE-AUDIT.md.

## Supabase connection boundary — 26 November 2026

Supabase JS is available through the server-only src/lib/supabase/server.ts factory.
It uses NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY with
session persistence/refresh disabled. This anonymous client obeys database RLS;
local staff login does not establish a Supabase user identity. Settings performs a
bounded uncached API check after staff authorization. The CLI probe reads Next.js
environment settings and reports HTTP status and exposed resource names only.
The configured pair currently returns HTTP 401. No storage migration or policy
changes have occurred. Plan private transactional storage only after credentials
and existing schema are verified; never expose drafts through anonymous policies.

Credential recheck on 26 November: SUPABASE_SECRET_KEY successfully authenticated
(HTTP 200); the public key still returns 401. This verifies server access only;
the current public-client status indicator may still show rejection. Storage
adapters remain local pending private transactional integration.

Supabase SSR package is installed for future cookie-based auth integration; no
Supabase Auth flow has been activated. Use pnpm for all dependency changes to
preserve the lockfile and linked dependency layout.

Correction, 26 November: /rest/v1/ schema discovery requires a secret key in this
project. Its 401 did not establish an invalid publishable key. The corrected
connection check uses /rest/v1/__ice_connection_probe__?select=*&limit=0 and
accepts success or the specific 404/PGRST205 missing-table response as evidence
of authenticated Data API reachability. It does not assert table grants or RLS
behavior. Both keys are verified; no key replacement is required. Previous
credential-failure notes are superseded; storage migration remains open.

## Active Supabase persistence — 26 November 2026

Supersedes earlier filesystem-only decisions for runtime. ICE_STORAGE=supabase
selects the private Data API adapter; filesystem is explicit local QA/rollback mode.
A single RLS-protected ice_documents table namespaces services/workspace/staff/
sessions/quotes. Only service_role has table grants; no browser policies exist.
The complete composition workspace remains one schema-2 document. Its CAS revision
makes dependency checks and a workspace write atomic; independent builder requests
retain partial-save semantics. Service and quote updates also compare revisions.
Missing data or database failure never triggers silent local fallback.
Staff usernames and salted scrypt hashes migrate unchanged into a private Postgres
record; existing authentication remains, rather than creating Supabase Auth users.
Sessions are database-backed, opaque-token-hashed, expire in eight hours and bind
the exact password hash verified at login. Rotating database credentials invalidates
sessions. Quote tokens stay hashed, drafts retain fixed expiry and reset deletes DB
rows. Local staff variables were removed only after migration/hash verification.
SQL bootstrap and import run in one transaction via the pooler. Private backups and
local source records remain ignored. See SUPABASE.md for commands and rollback.
Single-operator roles, process-local login limiting and traffic-triggered cleanup
remain explicit production limits; full Phase 3 acceptance is still open.

Admin uncached reads require page-segment Suspense boundaries for instant
navigation. Layout-level Suspense covers initial loads but can sit above the
shared-layout render scope on client transitions. Each workspace page directory
now has loading.tsx reusing the accessible workspace fallback. Staff/private reads
remain uncached; no auth or content cache was introduced. Live integration supports
SUPABASE_TEST_DEV=1 to check the installed Next.js development validation diagnostics.

## Domain table projection boundary — 26 November 2026

The private atomic ice_documents API remains authoritative for existing CMS/auth/
quote writes. Twenty-five added domain tables make records, snapshots, template
slots, page/block relationships and histories queryable and constrained. A fixed-
search-path SECURITY INVOKER trigger maintains document-derived tables within the
original transaction. Source deletion cascades; invalid relationships roll back
source and projections. Do not manually edit projections as a second write path.
Separate business/geography/contract models are seeded from actual source data;
service scopes, evidence, price metadata and unknown regions remain empty pending
editors and provenance. All 26 application tables have RLS and restricted grants.
Every FK has a leading index. Stable locality IDs survive postcode relationships.
Private login counters now use an atomic invoker RPC instead of process-local state.
Full audit, deployment commands, schema limitations and verification in DATABASE-AUDIT.md.

Source handoff, 26 November: retain the documented 26-table transaction/projection
boundary and separate active editors from seeded/future models. Resume B03/B05 via
repositories rather than enabling unapproved evidence/pricing/contact persistence.
No architecture or production-activation change is implied by repository push.

3 December 2026: retain fail-closed database reads during endpoint outages. Read errors expose only HTTP status/network failure, never raw upstream error details. HTTP 521 reproduced independently of Next.js; recovery requires endpoint availability verification.

3 December publication audit: creation and publication are separate; shared blocks resolve current published snapshots, templates do not create public URLs, and most existing layouts remain code-driven. New-page draft initialization conflicts with the projection's enabled-slot/block requirement; retain publication guards while resolving draft persistence. No production deployment was verified.

3 December draft persistence decision: enabled draft slots may have null block assignments; non-null block FKs remain enforced. Published placements still require assigned blocks. Placeholder published placements are omitted from domain projections while publishedRevision=0; source snapshots are unchanged. Invoker trigger and private RLS/grants retained. Page validation/dependency approval remains the publication boundary.

3 December service boundary: immutable service ID equals the slug on new records; service documents remain the authoritative persistence path with transactional ice_services projection. Discover saved records with pagination and scoped source-identity filtering. New drafts have no public fallback; original seeded review-build services retain their baseline behavior. Public generic service pages and quote catalogues use published snapshots; composed pages override generic service layouts and retain independent publication. Editor previews include unsaved service fields without making them public.

3 December service editor UI: route pages delegate their heading/workspace to the shared ServiceEditor. Isolated service-editor.css uses distinct editor panel names to avoid public service-panel styles. Preview/device/mobile-view selections remain transient client state; existing service API, draft isolation and publication validation are unchanged.

3 December existing-public-content reconciliation: original visible service baselines and A03/A06 composition snapshots now have explicit published database records after the user requested matching statuses. Reconciliation preserves visible data, records its actual operation rather than invented editorial approval events, and refuses differing drafts. This does not remove the legacy fallback in code or make static routes CMS-managed.

3 December terminology: template slots reference block types; page placements reference actual saved block records. Service context is an explicit relationship/quote input, not automatic block text inheritance. The guide and form helper text now explain these boundaries and shared-block publication impact.

3 December guided flow: query-marked guided UI reuses the existing page/block APIs and authoritative schema-2 workspace. UI readiness is stricter about latest block drafts; backend dependency guards remain authoritative. validatePage allows empty references only for Save draft; review/approval/publication retain completeness validation. Refreshed authenticated preview metadata can add new block records without dropping local edits. No schema or ownership boundary changes.

3 December homepage boundary: / is now the explicit published homepage workspace composition, rendered through its existing homepage layout and shared block editor/preview. B03 resolves published service catalogue data supplied by server loaders, including authenticated previews. homepage-layout is a reserved custom layout, not a claim of complete A01 reference-family implementation. Root remains reserved from arbitrary page creation; missing publication does not silently fall back to code copy.

3 December 2026 Netlify deployment boundary: only the public Supabase URL and
publishable-key variable names are excluded from environment-value secret scanning
in netlify.toml. Private server keys remain scanned; no credential values belong
in repository configuration. Hosted deployment verification remains required.

3 December 2026 scan-log follow-up: supplied log tail confirms scan failure but omits detected variable names and file paths. Existing netlify.toml already excludes only the two public Supabase variables. No broader exemption added; hosted deployment remains unverified. Exact next step: obtain the preceding detection lines (names/paths only, redact values), then resolve the specific match and rerun Netlify.


3 December 2026 scan diagnosis resolved: full supplied log identifies only ICE_STORAGE; its non-secret backend selector value supabase matches package names, source and documentation. Added ICE_STORAGE to the existing narrow SECRETS_SCAN_OMIT_KEYS list. Private credentials remain scanned; no path exclusions or global disable. Verified detected variable name against log and selector against storage.ts; reviewed final config. Hosted scan remains unverified. Exact next step: deploy the updated netlify.toml on the preview branch and rerun Netlify; confirm scan and deployment succeed. Phase acceptance remains open.

4 December reusable block boundary: B05/B20/B22/B27/B36/B38 are now supported by
both studios and shared service/editorial renderers. StructuredFields owns bounded
comparison data; contentOf preserves it through page editing. B05 destinations
must be known geographic routes. B38 receives its published route inventory from
server loaders; drafts are excluded. Section ID generation is shared with B20 to
prevent repeated-type anchor collisions. B27 is an authored published-page sequence,
not automatic collection slicing. Existing schema-2 JSON persistence and publication
checks remain authoritative; no database migration or production content was written.
See BLOCK-COVERAGE.md for all 44 contracts, limitations and the exact next step.

4 December 44-type library boundary: BlockType is the full registered G/B identity;
SupportedBlock remains the narrower executable composer capability. Creation and
saving allow registered private drafts, including incomplete content. Strict review
validation remains, and approval/publication explicitly rejects shell/pending types.
Block catalogue groups source records under all 44 contracts, keeping variant and
publication counts separate. Starter initialization is explicit and additive, writes
only the authoritative workspace with CAS, and verifies transactionally derived
ice_blocks records; no direct projection writes or migration required. The active
workspace now has 49 saved records across 44 types. Empty starters are private,
not demonstration evidence or approved website content. Exact next step remains
B19 shared-scope/print plus the dedicated pending implementations.

4 December source handoff: user requested publishing this checkpoint to main. Git publication does not complete the pending block renderers or hosted deployment acceptance. Continue B19 shared scope/print with the documented draft/publication boundary.

5 December 2026 audit clarification: saved block records and template specifications do not imply public renderer ownership. Global shell configuration and multiple route shells/actions remain code-owned. CMS-FUNCTIONALITY-AUDIT.md records static evidence and proposed next steps; no runtime architecture changed.

5 December presentation controls: optional actions/media/note/serviceCards travel within existing versioned BlockContent JSON and validateBlock. No database schema or direct projection writes added. Absent fields preserve legacy appearance; explicit empty actions/null media suppress output. Quote actions retain page context; destinations restricted to published paths/anchors or telephone numbers. Global shell remains code-owned.

Item 1 verification (5 December): homepage block studio previews now select homepage rendering. Isolated filesystem HTTP tests verify presentation fields across persistence and publication; live data unchanged. Next global settings must preserve versioned draft/publication isolation.

Legacy CTA defaults populate editor fields without mutating stored content until edited; explicit empty actions stay empty.

Presentation inspector shares scoped inspector-controls CSS across both studios; UI-only reorganization preserves action/media/service-card serialization and workflow. No schema changes.

Image storage boundary (5 December): server-only Supabase private ice-cms-images bucket; local QA mirrors to ADMIN_DATA_DIR/media. Images normalize to WebP under UUID paths. /api/media reads enforce staff or published page/block reference, with private no-store caching; uploaded images bypass Next optimizer to preserve auth. Upload does not publish or save a block. Unused uploads are retained pending cleanup tooling. No new database tables/policies.

Shared shell: optional siteSettings Revision in schema-2 workspace JSON/CAS is authoritative after first save; previous code values bootstrap old workspaces. Published settings load per request, separate from authenticated draft/live previews. No SQL/projection second write path. Uploaded published logo is allowed by publication-aware media serving. Existing block phone defaults remain separate block content.

Shared settings live preview uses a same-origin srcDoc iframe with cloned app styles and a React portal; no new data endpoint or persistence. Mobile menu key listeners use the trigger ownerDocument. Preview clicks cannot navigate; public rendering/workflow unchanged.

Services directory (5 December): reserved /services composition uses services-directory-layout, B01 intro and B03 published catalogue. Additive bootstrap on old reads/writes plus explicit backup/CAS initializer preserves existing records. Source workspace and projections remain the single transaction boundary. Public metadata/body share request-local published snapshot. B03 card configuration adds grouping/order/category headings/showHeading while preserving legacy defaults. Service identities stay stable; names/category/summary remain service-record data. Full A02 acceptance is not implied.

Authentication rendering boundary: getStaff awaits connection() before validating time-sensitive sessions, preventing session expiry Date.now from entering prerendering. Server-side expiry/credential binding/deletion behavior remains unchanged.

Location CMS boundary (5 December): three existing geographic routes read versioned page/block snapshots; source JSON CAS owns their text/metadata/breadcrumbs/actions. Finder performs server-only read of existing geography tables and exposes only canonical published locality matches; no public table grants. B04 FinderContent and B03 action defaults/overrides serialize through both editors. Locality labels resolve by stable IDs; postcodes remain attributes. Read compatibility bootstrap plus explicit additive initializer preserves originals. Registry authoring and full scale/family acceptance remain separate.

Editorial listing boundary: B01/B26/B16 reserved compositions power guide/blog indexes and service-guide listings; existing custom routes are preserved. ListingContent is validated optional block JSON owned by the normal CMS workflow. listingServiceId binds a listing filter independently of service-page FK context; existing serviceId values remain compatible. Article results stay published-only. Bootstrap covers published services and persists via existing workspace CAS/projections, with an explicit backup/CAS initializer. No SQL schema change.

Inspector field sections own their inspector-controls styling scope rather than relying on a sibling presentation wrapper. This avoids unstyled controls in both studios; data/workflows unchanged.

Main source handoff: preserve private workspace CAS/publication and private image storage boundaries. Repository publication does not activate CRM, prices, indexing or hosted acceptance.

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
