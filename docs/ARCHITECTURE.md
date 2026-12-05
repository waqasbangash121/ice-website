# Architecture and implementation decisions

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
