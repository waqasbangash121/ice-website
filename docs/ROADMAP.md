# Implementation roadmap

## Current checkpoint - timing copy applied and application code pushed, 11 December 2026 Sydney

Production revision 23 contains all 261 private drafts and the owner-approved rectification timing. The eight production migration history records are verified. The Services Directory's private media and isolated public rollback are verified. Handoff progress records completed local milestones and the lead-disabled release. The version-pinned release rehearsal identified the outstanding checks. Existing Netlify deployment, public content release and hosted verification remain open. [Project checkpoint](PROJECT-STATUS.md)

## Previous checkpoint - production draft rollout and publication readiness, 11 December 2026 Sydney

H06 saved all 61 site page drafts at production revision 14. H07 saved all 200 article drafts by production revision 22. Both source imports and read-back checks passed with existing published content preserved. Public release remains open. The `/services/` publication rehearsal passed the current local workflow after the JSONB comparison fix, with hosted compatibility, 13 media holds and rollback verification still pending. [Project checkpoint](PROJECT-STATUS.md)

## Previous checkpoint - full private review and first two production draft waves, 11 December 2026 Sydney

All 61 H06 pages and 200 H07 articles can be reviewed in the isolated build. Production workspace `main` has the first 36 H06 drafts at revision 11. Automatic approval review blocked the next wave and the remaining drafts stay in rehearsal. H08 redirect, sitemap, crawl-control, structured-data and private form work is locally verified. H09 inventory and crawl are available, with hosted verification and release still open. [Current project checkpoint](PROJECT-STATUS.md)

## Current checkpoint - H06 reporting and ordered composition, 10 December 2026

The private 056 and 057 previews now exercise reporting and checklist navigation, both report-form jumps, and local field/photo validation. Exact policy links and D05 holds remain. All 61 compositions saved in the ordered rehearsal against the production backup with published snapshots preserved. Active rollout still depends on eligible authored routes, review metadata and the required layout, policy, pricing and media decisions. See the [project checkpoint](PROJECT-STATUS.md).

## Previous checkpoint - H06 first-wave verification, 9 December 2026

Production revision `9` supported read-only preflights for 001–017 with 168 proposed private blocks and no conflicts. All 61 local candidates replayed, with 122 desktop/mobile preview checks. The first-wave operator has a guarded draft-block write and rollback path. The next H06 gate is the exact page-001 review, including page 056 link eligibility and normal layout, block and media decisions. Active migration and hosted acceptance remain open. See the [project checkpoint](PROJECT-STATUS.md).

## Previous checkpoint - H06 production page 001 dry run, 9 December 2026

The production workspace `main` scoped backup and page-001 read-only dry run passed at actual revision `9`. Twelve block creations were proposed and no conflicts were detected. The next checkpoint is review of that receipt. H06 rollout acceptance remains open. See the [project checkpoint](PROJECT-STATUS.md).

## Previous checkpoint - H06 local rollout preparation, 9 December 2026

H06 is in progress. Source-derived draft candidates now exist for 001–017, 018–036, 037–048, 049–057 and 058–061. Global navigation, held media, editorial reading order and guarded page/layout imports have local verification. The current execution details, remaining page-specific dependencies and reproducible commands are in [H06 rollout and verification](H06-ROLLOUT.md).

Page 001’s local source packet passed preparation. The owner confirmed production as the read-only target for this operator session. The Cloud runner lacks a PostgreSQL route to that project. Next, capture and verify a scoped backup of workspace `main` from an executor with authorized PostgreSQL access, then run the page-001 dry run against the same backend and record its revision and conflicts.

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

## Historical checkpoint — H02 fields/media implementation, 8 December 2026

H02 remains OPEN. [H02-FIELDS-MEDIA.md](H02-FIELDS-MEDIA.md) records grouped fields,
mapped media, authored contents, article/proof filtering and full A17 composition.
Recorded 114 tests and full lint pass; the final build is not accepted; 201 private source projections and
143 image mappings verified. No active apply or publication. Remaining execution:
isolated full-source target/projection acceptance, browser/editor/mobile/crop checks
and native checklist print. Browser access is unavailable; those checks are not accepted.
H04/H05 behavior and full unexercised 44-block/20-template acceptance remain separate.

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

## Historical handoff audit checkpoint — 5 December 2026

Use [HANDOFF-PLAN.md](HANDOFF-PLAN.md) for H00-H09 and
[HANDOFF-PROGRESS.csv](HANDOFF-PROGRESS.csv) for all 261 items. H00.1-H00.5 audit
baseline is complete; H01 canonical routes/import foundation is next, not started.
The original Phases 1-6 remain separate product acceptance tracks; full Phase 3/4
and launch/hosted checks are not implicitly completed.

[HANDOFF-DECISIONS.md](HANDOFF-DECISIONS.md) records all 18 decisions/14 conflict
states, 72 source holds and 18 derived proof gates with exact later unblocking
conditions. [H00-ACCEPTANCE.md](H00-ACCEPTANCE.md) records eight passed audit checks,
60-file identical evidence replay, preserved source/manifest replay and actual
validator probes. Historical C0011 is explicitly corrected as 40 widget controls,
not missing URLs; original evidence and conflict IDs are preserved.

H00 acceptance does not approve implementation, content exposure, pricing, delivery
or launch. All 261 rows are audit-complete only; copy not imported and review/staging
acceptance remains open. Existing CMS/source IDs/snapshots/holds and noindex/CRM
controls are unchanged. No application/database writes or deployment occurred.

Exact next task: H01.1 current-state refresh, complete before/after canonical/alias
manifest and supplied URL-contract implementation with preserved identities/private
isolation. Keep active CMS apply behind backup/isolated rollback/publication checks.
Every milestone/session continues updating the phase ledger, affected item rows and
continuity; required unperformed checks prevent phase completion.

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


4 December UI milestone: Automation and Analytics redesigned with a guided approved
brief composer, searchable topic/queue views, review/import safeguards, real metric
cards, page rankings, readable filters and mobile page cards. Lint/typecheck/build,
content/admin and isolated HTTP checks passed; browser verified desktop/390px
creation, filters/search, empty/error states, structured proposal review, private
import, cancellation/conflict safeguards and dialog keyboard focus. Temporary QA
fixtures were cleaned. Next: team UI review, then capped OpenAI/hosted worker verification
and the real Haider article pilot. Full Phase 3/4/hosting acceptance remains open;
no paid generation, production analytics or automatic publication was activated.

This is the shared delivery plan for the custom Instant Cleaning Experts website.
Read PROJECT-STATUS.md first for the current checkpoint. Status is based on working
code and recorded checks, not on whether a template has been listed.

## Phase 1 — Foundation
Status: complete (24 November 2026).

- [x] Apply supplied navy/lime brand tokens, spacing, control and card styles.
- [x] Extract supplied logo and self-host Manrope / DM Sans with font licences.
- [x] Add responsive header, mobile navigation, footer, skip link and breadcrumbs.
- [x] Add reusable container, section, action and page-introduction components.
- [x] Define twelve services, twenty template IDs and canonical route conventions.
- [x] Define initial content, locality, scope, pricing, evidence and quote-draft types.
- [x] Put public content behind a shared loader boundary.
- [x] Add a foundation homepage, grouped service directory and phone enquiry page.
- [x] Record architecture, phases, source provenance and resume instructions.
- [x] Complete lint, typecheck, production build and route/content checks.
- [x] Inspect desktop/mobile layouts, menu keyboard behaviour and real 404 response.
- [x] Commit and push the verified checkpoint.

Acceptance: responsive branded shell, typed domain foundation, working destinations,
documented route decisions, successful checks and an explicit handoff.
This phase does not implement all 44 blocks, twenty full templates, CMS, calculator
or connected form. The initial pages are development compositions, not approved copy.

## Phase 2 — Complete customer journey
Status: review build complete (24 November 2026). Production activation deferred.

The user requested draft content/proposed fields and disabled CRM delivery,
then authorised existing-site content and image reuse. See PHASE-2.md and SOURCE-INVENTORY.md.

- [x] Refine homepage with sourced imagery and improve service/context links.
- [x] Build A03 end-of-lease page with sourced draft scope, extras, process and FAQs.
- [x] Build A04 directory, NSW/Sydney A05 hubs and Sydney A06 service example.
- [x] Implement proposed universal/service-specific quote questions and review step.
- [x] Add opaque server-side drafts, recovery, reset and fixed 24-hour expiry.
- [x] Add contextual handoff, editable summary, errors and service-dependent normalization.
- [x] Verify session isolation, concurrency, validation, refresh and disabled submission.
- [x] Preserve explicit no-submission UI and backend rejection as requested.
- [ ] Reconcile the Sydney planning ID with the authoritative register before expansion.
- [ ] Obtain final business approval of scope, exclusions, form and consent wording.
- [ ] Connect the CRM and verify idempotent accepted/rejected delivery when requested.
- [ ] Enable estimator only after approved prices, GST display and versioned rules exist.

Review acceptance: service/locality discovery, editable saved draft and complete review
flow work without transmitting an enquiry. Achieved. Original production acceptance
(real lead receipt and approved operational data) remains deferred, not silently passed.

## Phase 3 — Content administration
Status: in progress (26 November 2026); Supabase persistence and staff credential migration active.

- [x] Add protected Content Studio shell and local single-operator sign-in.
- [x] Edit service catalogue cards with private previews, revision history and
  draft/review/approval/publication transitions; isolate unpublished changes.
- [x] Verify authentication, expiry/logout, workflow, cache invalidation and conflicts.
- [x] Import all 44 block contracts and 20 template placement specifications.
- [x] Add shared-block editing/variants and A03/A06 composition, preview and
  dependency-aware publication for the two existing end-of-lease pages.
- [x] Embed desktop/mobile preview in the composer with live unsaved composition
  updates and refresh of saved shared blocks.
- [x] Create new blocks, custom templates with repeated slots and pages with
  unique public URLs; verify private 404 and actual publication without rebuilding.
- [x] Upgrade version-1 composition storage without losing existing records and
  resolve stale publication metadata with request-local public snapshots.
- [x] Replace the page form with a styled visual drag/drop builder, live content
  inspector, unsaved undo/redo, keyboard movement and responsive panel controls.

- [x] Match block/template creation and editing to the visual studio, including
  live previews, item/slot dragging, undo/redo and responsive inspectors.

- [x] Polish the full admin shell, sign-in, dashboard, searchable libraries, settings
  and forms; verify mobile navigation, filtering and visual builder compatibility.

- [x] Add persistent collapsible desktop navigation and repair retained-route shell
  styling; verify history restoration and responsive breakpoint boundaries.

- [x] Audit the original HTML; expose all 20 architecture families, exact draft
  imports/guidance, required-slot protection and server publication readiness.

These checks cover service cards, twelve block renderers, custom page compositions
and one operator, not the full acceptance
below. See PHASE-3.md for setup, reference, local storage and remaining limits.

- [ ] Decide database, media storage and staff authentication.
- [ ] Implement repositories and migrations behind existing public loaders.
- [ ] Add protected editing and previews for shared content and evidence.
- [ ] Implement draft → review → approval → checks → publish.
- [ ] Track sources, responsible owner, revisions, consent and approval dates.
- [ ] Verify permissions and prevent unpublished records leaking into public results.

Acceptance: staff manage approved content without editing application code.
Phase 2 may require a minimal durable lead/draft store before the full CMS exists.

## Phase 4 — Full template coverage

4 December implementation: user authorized the content operations plan. See
CONTENT-OPERATIONS.md for implemented editorial/automation/analytics behavior.

- [x] Add typed editorial bodies, actual author/reviewer and source-review fields.
- [x] Connect A09/A10/A11/A12, published-only discovery and shared private previews.
- [x] Add shared CMS commands and atomic, conflict-safe draft imports.
- [x] Add private durable jobs/queues, leases, cancellation and atomic budget caps.
- [x] Add approved topic backlog, OpenAI adapter and optional Serper research.
- [x] Add consented events, scoped/revision-aware reports and advisory review hints.
- [ ] Configure OpenAI/model prices/caps and verify actual provider output.
- [ ] Verify native worker deployment, recovery, secrets and retention on hosting.
- [ ] Complete five real sourced articles reviewed by Haider before pilot acceptance.
- [ ] Add later automatic topic suggestions, retained aggregates and optional search data.

Locality expansion, pricing and CRM retain their existing gates. Next: configure
the worker/provider and commission one approved real brief after hosted verification.

Status: in progress (4 December 2026); editorial families connected. Full template
coverage and production editorial acceptance remain open.

Verification for this extension: lint/typecheck/build, eleven focused content tests,
admin/four builder checks, isolated database/HTTP content suites, 32-table catalog
audit, existing live Supabase suite, 21-URL foundation and three quote regressions
passed. Browser verified responsive search/consent/reporting and editorial preview/
edit/undo. Paid OpenAI/real content/hosted worker activation remain unverified.

- [ ] Complete A01–A20 and the 44 block contracts with evidence-based visibility.
- [ ] Complete all twelve service pages using approved service-specific scope.
- [ ] Add conditional pricing/checklists, guide hubs/articles and blog index/articles.
- [ ] Add case studies, reviews, About, partnerships, support and approved policies.
- [ ] Add filtering, pagination, print views and useful empty states where relevant.
- [ ] Validate relationships, metadata and visible-content-aligned structured data.

Acceptance: each template has a reviewed representative implementation; unavailable
proof is omitted and absent content does not generate empty indexable routes.

## Phase 5 — Controlled location expansion
Status: not started.

- [ ] Import the actual geography register with source/version tracking.
- [ ] Validate unique locality IDs and state-local canonical slug collisions.
- [ ] Represent multiple postcodes, region relationships and external territories.
- [ ] Implement finder disambiguation and crawlable paginated directories.
- [ ] Publish selected useful local hubs and service pages after editorial review.
- [ ] Measure route coverage and duplicate intent before expanding.

Acceptance: stable locality identity, useful reviewed pages and accurate lookup.
Source page-count scenarios are capacity inputs, never automatic publishing targets.

## Phase 6 — Launch
Status: not started.

- [ ] Configure production hosting, domain, secrets, media and durable lead storage.
- [ ] Inventory existing live URLs and approve exact redirect mappings.
- [ ] Finalise contact, policy, consent and operational claims.
- [ ] Add approved canonical origin, generated sitemaps and indexation policy.
- [ ] Remove development noindex only for approved production publication.
- [ ] Verify mobile, keyboard, form delivery, performance and error responses.
- [ ] Configure monitoring, backups and conversion events without personal data.
- [ ] Record deployment, rollback procedure and operational handoff.

Acceptance: production journeys work and approved pages are discoverable.
GitHub push is source publication; it is not website hosting.

26 November 2026 connection setup: Supabase server client, admin connection status
and verification command added. Live verification returned HTTP 401 with the
configured public credentials; database storage migration remains open. Next:
correct credentials, verify connectivity and inspect schema before adapter migration.

26 November credential recheck: server secret authenticated to the Data API
(HTTP 200); publishable key remains rejected (HTTP 401). Storage migration remains
open; server reachability is now verified. Next: schema inspection/private adapter.

26 November package recovery: installed requested @supabase/ssr with pnpm after
npm Arborist failed against pnpm links. Typecheck passed; migration remains open.

Correction, 26 November: both Supabase keys work. Earlier publishable-key failures
were caused by probing secret-only schema discovery. CLI/admin checks corrected;
live public-key probe passes. No credential correction needed. Private database
storage migration remains the next integration step; Phase 3 acceptance stays open.

## Supabase migration checkpoint — 26 November 2026

- [x] Migrate existing catalogue/composition and staff hash/session records to Supabase.
- [x] Enable private server-only storage with RLS/grants and CAS write conflicts.
- [x] Preserve username/password login and database-backed credential rotation.
- [x] Add database quote draft recovery, expiry and conflicting-write handling.

15 records migrated and verified; local private backups retained. Database mode is
active. Staff roles, specialist editors and other Phase 3 acceptance remain open.
Next: review actual admin behavior after restart, then B03/B05/template wiring.
Production shared throttling, scheduled cleanup and backup restore drills remain open.

26 November navigation follow-up: all workspace page segments now have loading
boundaries below shared layouts. Development-mode authenticated admin checks and
live Supabase suite pass without uncached-data validation errors. Lint/typecheck/
build pass; no Phase 3 milestone status changes. Next: user admin navigation review.

## Database audit follow-up — 26 November 2026

- [x] Audit all current persistence/state/config and explicit domain interfaces.
- [x] Create 25 missing domain tables and preserve existing source records.
- [x] Synchronize current CMS/auth/quote saves transactionally with queryable tables.
- [x] Persist shared login throttling with atomic database attempt reservations.
- [x] Verify privacy, relational constraints, source equality and live saving behavior.
- [ ] Wire business/geography table repositories and their editors as B03/B05 expands.
- [ ] Implement scope/evidence/pricing editors with actual approved content.

See DATABASE-AUDIT.md. Seeded/reference/future tables are distinguished from active
saving paths. No extra template-family/editor completion claimed; Phase 3 stays open.

26 November session checkpoint: user requested source commit/push and continuation
on 27 November (Asia/Karachi). Resume with DATABASE-AUDIT.md/SUPABASE.md, user admin
review, then B03/B05 and managed homepage/directory wiring. Phase acceptance stays
open; no production website deployment or feature activation is part of this push.

3 December 2026 availability follow-up: public/private Data API reads return HTTP 521; Phase 3 remains open. Restore project availability and verify both reads before continuing CMS acceptance.

3 December Content Studio audit: active Supabase workspace read recovered (HTTP 200). Extended live regression passed new block/template workflows but failed new-page creation; reconcile incomplete draft placements with database projection constraints before claiming page publication acceptance. Full details in PROJECT-STATUS.md.

3 December fix: Supabase-backed new block/template/page publication suite now passes, including private 404 to published 200, metadata and shared updates. Draft projection migration applied without changing existing source documents; incomplete pages still cannot enter publication workflow. Full Phase 3/4 remain open; next B03/B05 and homepage/directory wiring after user review.

3 December dynamic services: creation/editing with immediate previews, database-discovered catalogue, published service URLs, quote choices/server validation and composer service context delivered. Build/lint/typecheck, admin/builder and isolated live Supabase tests pass. Homepage/directory/settings/geography CMS wiring and full phase acceptance remain open.

3 December service editor design: polished create/edit workspace, grouped fields, save state, framed live previews with card/page and width controls, publishing progress and mobile Edit/Preview views. Final lint/typecheck/build/admin regressions and desktop/mobile browser checks passed. Full phase acceptance remains open.

3 December user-authorised status alignment: 12 existing visible services, 2 service-page compositions and their 13 shared blocks are now Published in Supabase. Public wording/URLs preserved; backup and reconciliation history recorded. Six static routes remain outside Content Studio publication. Full Phase 3/4 acceptance remains open.

3 December flow guidance: authenticated how-it-works guide, contextual editor links and clearer page-layout/service/purpose labels delivered. Models and publication behavior unchanged. Next user review, then decide whether a unified service-to-page wizard is needed; full phases remain open.

3 December guided creation: default five-step setup/composer flow, readiness checklist, preserved advanced mode, partial draft saves and discovery of newly created shared blocks delivered. Separate explicit review/approval/publication retained. Next user review, then B03/B05/homepage/directory work; full phases remain open.

3 December homepage milestone: existing / imported into Pages as a published composition/layout/five blocks; B03 published service catalogue rendering connected. Live draft preview, database save, publication isolation and SEO tests pass. Existing layout/copy retained; image/global settings remain config-managed. Remaining B05/directories/full A01 and media controls keep phase acceptance open.

3 December source checkpoint: user requested committing/pushing all current verified work. Includes dynamic services, guided creation, service editor redesign, publication reconciliation and CMS homepage. Remaining phase acceptance stays open; next B05/directories/geography and remaining media/reference controls. Repository publication is separate from website deployment.

3 December 2026 deployment follow-up: added a narrow Netlify scan exception for
the public Supabase URL/publishable key. Hosted preview rebuild/scan remains open;
this does not complete Phase 3 or Phase 6 hosting acceptance. Next: rebuild the
preview with netlify.toml and verify the resulting deploy.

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

5 December 2026 audit: full backend ownership remains an open Phase 3 acceptance requirement. Follow CMS-FUNCTIONALITY-AUDIT.md; next implement global settings and existing homepage field/action parity before claiming complete CMS coverage.

5 December implementation: presentation controls added to both studios and renderers. CMS browser/save/publication acceptance remains open. Next verify the new controls, implement global header/footer settings, then migrate static public route shells; remaining block contracts and full CMS parity still outstanding.

Item 1 checkpoint (5 December): presentation controls passed isolated HTTP save/private-preview/review/approval/publication regression. Next item is global header/footer/navigation/contact administration. Asset upload/browser and interactive browser checks remain open.

Button editing discoverability corrected; global shell controls remain next.

Inspector presentation cleanup implemented and checked locally in block/page editors; mobile visual acceptance remains open. Global shell controls remain next.

Image-upload milestone: existing homepage hero supports upload/replacement through both studios with private persistent storage and publication-aware serving. Local checks/storage verification passed; hosted and browser file-picker acceptance remain open. Next global shell administration; media library/cleanup remain future work.

Item 2 complete locally: header/footer/navigation/contact CMS, workflow and private previews verified with HTTP/database/browser checks. Next /services listing content/metadata/actions, then geography and editorial listing shells. Hosted acceptance remains open.

Header/footer preview refined: isolated scaled desktop/mobile canvas, live draft updates, compact chrome and unclipped logo thumbnail. Local build/regression/browser checks passed. Next /services listing CMS controls.

Item 3 services-directory CMS complete locally and initialized in the existing backend: Page Studio owns /services copy/metadata/breadcrumb and B03 catalogue settings. Source/projection, private/public workflow, browser inspection and 21-route checks passed. Mobile-specific/hosted acceptance stays open. Next location directory/finder CMS migration.

Session-expiry Date.now prerender warning fixed with explicit request-time authentication boundary. Local development browser and production checks recorded in PROJECT-STATUS.md. Location directory/finder remains next.

Item 4: existing location shells/finder CMS implemented and initialized with source/projection verification; search uses registered localities with published pages and stable IDs. Official register editor/import, additional locality creation, national-scale lookup and public-mobile/hosted acceptance stay open. Next guide/blog listing shells and controls.

Item 5 listing CMS implemented and fourteen current listing records initialized; local tests/browser checks passed. Live database rerun and hosted/mobile acceptance tracked in PROJECT-STATUS.md. Next quote-page/form content controls, then pending specialist blocks.

Item 5 live database rerun and cleanup passed, including new-service listing filtering and 21-route checks. Proceed to quote-page/form content controls; hosted/mobile/scale acceptance remains open.

Listing/finder inspector style scope corrected; page/block browser visual checks passed. Quote-page content controls remain next.

Main source checkpoint requested for completed CMS milestones; quote-page/form controls remain next, followed by specialist blocks. Deployment/full acceptance remain open.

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
