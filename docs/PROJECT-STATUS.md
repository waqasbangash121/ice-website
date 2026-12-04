# Project checkpoint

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
