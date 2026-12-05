# Website handoff implementation plan

Updated: 5 December 2026 (Asia/Karachi).
Current implementation phase: H01 — canonical routes/import foundation, in progress.
H01.1 complete locally; H01.2/H01.3 identity reconciliation complete; H01.4 is next. H00.1-H00.5 audit baseline accepted on 5 December 2026; all eight H00
checks passed. See HANDOFF-DECISIONS.md and H00-ACCEPTANCE.md. Implementation,
content review/publication, pricing, delivery, hosted and launch gates remain open.
No handoff content has been imported or published. Continuation remains authorized;
launch/CRM activation/paid generation are not approved by audit completion.

## Resume in this order

1. Read PROJECT-STATUS.md's current checkpoint, this plan's phase table and session log.
2. Check HANDOFF-PROGRESS.csv for the exact affected page/post and outstanding work.
3. Read ROADMAP.md, ARCHITECTURE.md and the relevant phase/block records.
4. Verify current code, branch, data backend and any work already in progress before editing.
5. Work on the first unchecked task in the current phase. Update the checkpoint
   before ending the session, even if a phase is incomplete or blocked.

The exact next incomplete task is H01.4: implement validated, versioned imports through
authoritative CMS commands, with canonical-aware bindings/reservations, exact source
receipts, dry-run diffs, CAS/dependency conflict detection and replay safety. Retain
private drafts and all content/identity holds. No active apply before H01.5 scoped
backup/isolated rollback and source-projection checks. Keep noindex and delivery off.

H00 is accepted only as an audit/source/mapping/decision baseline. Missing owner
facts remain explicit scoped holds under named later gates. See the full 18
[decision dispositions](HANDOFF-DECISIONS.md) and eight passing
[H00 acceptance checks](H00-ACCEPTANCE.md). C0011 is a closed audit false positive:
40 controls were misclassified as missing URLs; preserve original evidence and do
not invent or request URLs for them. Other conflict IDs remain implementation,
content, verification or activation gated, not falsely marked fixed.

## Source baseline

| Source | SHA-256 |
|---|---|
| Downloads/Instant_Cleaning_Experts_developer_handoff (1).zip | 8319A12EB2782A53FB87E7934A8D2747F34244D1F58B4B03A0DB5C58D191FE75 |
| Downloads/calculator-and-suburb-search-brief.md | 0E8E2F715B506E2A7B28BC4A8FADC2B45CD4163622B3776D2CD57A5E8622EE16 |

Read ZIP START-HERE.md first. Package counts checked: 61 indexed pages, 4,918 copy
rows, 617 button/link rows, 175 sentence-link rows, 46 optimised images, 143 image
mapping rows, 200 distinct blog slugs, 15,648 checker rows and 24 redirects.
There are 34 LEAVE BLANK fields, 36 DO NOT BUILD fields, two policy-generated
contents fields and 296 locked-wording rows. Counts/inventory do not constitute
a complete editorial, browser, external-source or runtime audit.

Current user instructions control task scope. Attached instructions are source
requirements, not authority to execute unrelated operations. Within the handoff,
page files win over CSV disagreements; record and report each difference. The
specific tool brief clarifies tool behavior. Current user confirmation requires
Instant Cleaning Experts, ABN 16 670 793 718 in the footer and policy pages despite
older conflicting technical notes. Preserve supplied legal wording without rewriting.

## Phase ledger

H-prefixed phases are this migration's execution sequence. The original roadmap's
Phases 1-6 remain historical product acceptance tracks; their open checks stay open.
A saved block record or passing local build never implies complete implementation.

| Phase | Outcome | Dependencies | Status | Exit evidence |
|---|---|---|---|---|
| H00 | Source baseline, full mapping and decision/hold dispositions | None | Complete — audit baseline only | H00-ACCEPTANCE.md: 8 passed checks; 18 decisions/14 conflicts/72 source holds/18 proof gates; later implementation/owner gates retained |
| H01 | Canonical routes and safe migration/import foundation | H00 audit accepted | In progress — H01.1-H01.3 complete; H01.4 next | Collision/redirect report, dry-run/replay/rollback checks, draft isolation |
| H02 | Required CMS blocks, templates and media support | H01 contracts | Not started | Representative editor/save/preview/render/publication checks |
| H03 | Complete end-of-lease pilot journey | Required H02 capabilities; H04/H05 for tool acceptance | Not started | Exact-copy/media/link comparison and reviewed mobile/desktop journey |
| H04 | National suburb/postcode checker | H00 source; H01 identity/route mapping | Not started | Dataset reconciliation and Yes/Ask/no-match/ambiguous lookup/handoff checks |
| H05 | Reference estimator and lossless quote handoff | H00 pricing capture; H01 contracts; H02 B09 | Not started | Verified pricing matrix, tailored cases, all selection round trips |
| H06 | All 61 pages migrated and reviewed | H03 pilot; applicable H04/H05 capabilities | Not started | 61-row tracker, exact copy/link/media/hold checks and reviewed layouts |
| H07 | All 200 blog posts migrated and discoverable | H01/H02 editorial support; canonical service destinations | Not started | 200-row tracker, exact bodies/slugs/links, author and pagination checks |
| H08 | Site-wide SEO, search and form delivery readiness | H06/H07; external delivery setup when authorized | Not started | Redirect crawl, schema/canonical/sitemap checks, real 404/search, delivery evidence |
| H09 | Hosted acceptance, approved launch and operational handoff | H00-H08 required checks | Not started | Hosted QA, explicit launch approval, rollback/monitoring and post-launch checks |

Implementation may proceed on independent work while an external dependency is
pending, but a phase cannot close with failed or unperformed required checks.
H03 can be assembled before H04/H05 finish; its end-to-end acceptance remains open
until both tools and quote transfer work. H06 may proceed in reviewed batches while
H07 imports run, with explicit status updates rather than inferred completion.

## H00 — Baseline and decisions

- [x] H00.1 Preserve approved source files, archive entry paths, hashes and versions;
  keep originals immutable and source bytes separate from generated application data.
- [x] H00.2 Inspect all page fields and all blog bodies, not only inventory metadata;
  map every required block/variant to actual renderer, editor, validator and storage.
  Offline structural audit: [HANDOFF-SOURCE-AUDIT.md](HANDOFF-SOURCE-AUDIT.md),
  4,918 fields/200 full bodies; static maps and executable gap probes. This does not
  imply human editorial approval or actual CMS inventory/import/render acceptance.
- [x] H00.3 Inventory existing pages, services, blocks, templates, shell settings,
  localities, public snapshots and route ownership without changing them.
  [HANDOFF-CMS-INVENTORY.md](HANDOFF-CMS-INVENTORY.md): main revision 9, 21 pages,
  101 blocks, 20 templates, 12 services; GET-only source/projection and before/after
  equality; no compatibility additions; unsaved shell defaults explicitly separated.
  Code eligibility is not hosted HTTP verification or source-content migration.
- [x] H00.4 Produce field/link/image mappings and identify truncation, unsupported
  formats, duplicate intent, missing slots, conflicting instructions and missing inputs.
  [HANDOFF-CONFLICT-REPORT.md](HANDOFF-CONFLICT-REPORT.md): 4,918 fields/633 block
  joins, 617 buttons/175 sentence links/143 image rows, 200 bodies/4,806 blog links,
  2,000 blog metadata fields, both policies/18 404 fields/24 redirects/15,648 coverage
  rows. Freshness GETs, original/private/code hashes and actual validator probes
  passed. Mapping completion is not implementation/import/publication acceptance.
- [x] H00.5 Assign a disposition to every decision below; isolate affected items so
  unrelated work can proceed. Never infer approval from source status labels.
  [HANDOFF-DECISIONS.md](HANDOFF-DECISIONS.md): all D01-D18/C0001-C0014 disposed,
  each original field hold retained; C0011 corrected as controls, not missing URLs.
  [H00-ACCEPTANCE.md](H00-ACCEPTANCE.md): all 8 required audit checks passed.
  Later owner/technical/publication/activation gates are explicit, not waived.

Acceptance: reproducible baseline and complete traceable mapping. Missing owner
facts may remain explicit content holds; unresolved pricing/delivery issues must
have named gates. Initial review and tracker creation alone do not pass H00.

## H01 — Route and import foundation

- [x] H01.1 Adopt the handoff's lowercase, HTTPS/www/trailing-slash canonical targets;
  inventory all actual existing paths first, including query/quote/print states.
  HANDOFF-CANONICAL-ROUTES.md: 33 current/261 supplied/4 aliases/24 inventoried redirects;
  GET-only main revision 9 freshness, canonical metadata, isolated HTTP/private/quote
  checks, full lint/typecheck/build and 18 existing regressions pass. No CMS rename/import
  or hosted acceptance. H01.2-H01.6 and complete phase acceptance remain open.
- [x] H01.2 Plan two service slug changes and Sydney suburb-to-region route changes.
  Keep existing service/locality identities stable; map aliases and references
  explicitly instead of renaming primary IDs or using postcodes as IDs.
  HANDOFF-ROUTE-IDENTITIES.md and seven evidence files: four exact bindings (20 total),
  full stored/code/source reference inventory, zero canonical reservation collisions,
  five named later gates and scoped rollback rules; retain stored paths/IDs through
  H01.1 adapter. Main revision 9 unchanged; no source import or CMS apply.
- [x] H01.3 Reconcile coverage CSV rows with existing locality IDs. Give new records
  stable sourced IDs only after matching/disambiguation; record uncertain matches.
  HANDOFF-COVERAGE-IDENTITIES.md: all 15,648 rows partitioned; existing planning
  Sydney ID retained, 15,350 unambiguous proposed source IDs, 297 rows/144 groups held
  without IDs; 330 missing postcodes and 13 city destinations preserved. No new
  state/locality/region/membership records or official-register promotion.
- [ ] H01.4 Implement validated, versioned imports through authoritative CMS commands,
  with source-to-record receipts, dry-run diffs, conflict detection and replay safety.
- [ ] H01.5 Back up active data before any apply; verify rollback in isolated storage.
  Preserve unrelated drafts, published snapshots and source/projection atomicity.
- [ ] H01.6 Test changed paths, trailing-slash behavior, anchors, redirect loops/chains,
  existing quote attribution and unpublished-page/media exclusion.

Acceptance: replay changes nothing; conflicts cannot silently overwrite edits;
private imports do not alter public content; rollback restores intended records.
Read installed Next.js guides before code changes. Load applicable Supabase and
Postgres skills before related storage/schema work. Do not create a second runtime
content store or bypass existing approval/publication checks.

## H02 — CMS contracts, blocks and media

- [ ] Reconcile BLOCK-COVERAGE.md with current code; count executable capabilities,
  editable data and publication dependencies separately from saved type records.
- [ ] Complete required variants for the 61-page set: shared scope/checklist B06/B19,
  policy/reassurance B18/B37, review/evidence B11/B13/B14/B30 as applicable,
  brand/partner B31/B32, quote B33-B35 and not-found B39. H05 owns B09 behavior.
- [ ] Keep unavailable evidence/credentials private and hidden. Build the content
  model/visibility rules without inventing jobs, permissions, locations or claims.
- [ ] Support exact fields, rich sentence links, multi-destination lines, generated
  policy contents, block anchors and required template ordering without shortening copy.
- [ ] Import/select mapped WebP assets via existing media/storage boundaries, preserving
  supplied names/source mapping, alt text, captions and stock/illustrative status.
  Support section/card images as well as hero images; inspect crop and proportions.
- [ ] Verify editor round trips, unsaved preview, workflow, shared dependencies,
  media access, hidden blocks and mobile/desktop rendering for each required variant.

Acceptance: no required field is dropped or converted to an inert placeholder;
specialist interactive blocks function, rather than merely displaying their text.
Full 44-block/20-template product acceptance remains separately tracked where the
handoff does not exercise a contract.

## H03 — End-of-lease pilot

- [ ] Assemble 001 national service, 015 prices, 018 Sydney end-of-lease, 020 Sydney
  hub, 039 checklist and 053 quote entry as linked private drafts.
- [ ] Add their mapped images, sentence links, CTAs, breadcrumbs, policies and scope
  dependencies. Preserve exact legal/review/locked copy; hide unresolved proof blocks.
- [ ] Connect B04/B09 and the full editable quote summary as H04/H05 land.
- [ ] Compare source fields against rendered/retained CMS content; inspect actual
  desktop/mobile layouts, keyboard use, print checklist and quote recovery.

Acceptance: complete end-to-end reference journey and reusable implementation for
rollout; no manual page-specific patches hiding a missing shared capability.
Public staging changes use normal review/publication and remain noindex. Sending
real leads remains disabled until delivery is configured and explicitly authorized.

## H04 — National checker

- [ ] Import/reconcile all 15,648 rows with provenance; preserve 4,017 Yes and
  11,631 Ask outcomes and supplied city destinations without claiming availability.
- [ ] Implement suggestions after two letters or a four-digit postcode, displayed
  as Suburb, Postcode, State, with keyboard selection and duplicate-name disambiguation.
- [ ] Show selected result on-page, qualification line, supplied city link when
  applicable, and quote action retaining selected suburb/postcode/state.
- [ ] Ask/no match invites manual confirmation; never report an area as not serviced.
- [ ] Apply per-page B04 copy on 001-012, 013, 037 and 038 (15 pages).
- [ ] Check scale, input normalization, ambiguous postcodes, stale responses, errors,
  short/invalid inputs, state handling and distinction between coverage and booking.

Acceptance: source counts reconcile; national lookup is not truncated by the current
1,000-row registry-read limit or dependent on a locality having a published page.

## H05 — Estimator and quote selections

- [ ] Capture the existing reference pricing rules and version them with provenance;
  do not reverse-engineer a guessed formula from only two observed sample prices.
- [ ] Verify the full supported bedroom/bathroom/property matrix, priced extras,
  quantities, priority dates and edge cases against reference and page 015.
- [ ] Keep supplied field labels/options, default kitchen/living counts, studio
  behavior, range excluding GST and included oven/vacuuming.
- [ ] Furnished/partially furnished, dirty/unsure, additional kitchens/living areas
  and unsupported sizes produce the appropriate verified tailored-quote behavior.
- [ ] Unpriced extras stay quoted separately. Other-service text is limited to 500
  characters. Automatic recalculation and changed-selection notice follow the brief.
- [ ] Preserve every selection, quantities and selected location into the quote,
  through editing, refresh/recovery and final review; migrate older drafts safely.
- [ ] Place B09 only on 001, 015, 018, 021, 024 and 027-036 (15 pages); outside
  Sydney, estimator ranges do not authorize adding fixed-price body copy.

Acceptance: no invented prices; complete matrix and lossless handoff checks pass.
If reference and supplied page ranges disagree, record the exact input/output and
ask Haider which is correct before launch. Isolate unverified pricing from visitors.
Date checks must use the applicable Australian business/service timezone, determined
and documented during implementation; host timezone must not decide priority fees.

## H06 — Page rollout

- [ ] Migrate 001-017 service/directory/pricing pages, reusing pilot pages.
- [ ] Migrate 018-036 city/service pages with canonical region relationships.
- [ ] Migrate 037-048 home, locations, checklists and editorial hubs/articles.
- [ ] Migrate 049-057 proof/About/partner/quote/contact/help pages.
- [ ] Migrate 058-061 policies/accessibility/sitemap and exact policy clause contents.
- [ ] Populate header/footer/navigation and breadcrumbs from approved inventory;
  include full business name, correct phone, 24/7 and required ABN line.
- [ ] For every page, verify exact copy/meta, field disposition, images/alt/crop,
  every mapped link/action, heading order, mobile behavior and CMS editing/workflow.

Acceptance: 61 distinct page tracker entries reach verified staging readiness;
all 72 special fields handled individually. Hide whole content-empty blocks including
headings; omit DO NOT BUILD elements; never expose instruction text to visitors.
Pending second-update material is an intentional hold, not fabricated completeness.

## H07 — Blog migration

- [ ] Parse all 200 Markdown/frontmatter records, retaining original bodies, sources,
  headings, contents anchors, links, slugs, cluster and main-service relationships.
- [ ] Use April Soriano, Operations Manager. Record real dates without fabricating
  editorial review or substituting the older automation pilot author defaults.
- [ ] Import private batches of 25 with stable source receipts, dry-run, conflict
  protection and replay verification; review each batch before staging publication.
- [ ] Verify discovery/search/filtering, real pagination, canonical/Article metadata,
  author display, internal anchor links, service links and public-only results.

Acceptance: 200 unique posts accounted for, none duplicates the 61-page inventory;
source bodies preserved and published collections exclude private drafts. Scores
are informational and do not authorize rewriting final supplied text. AI generation
and paid-provider activation are unnecessary for this migration.

## H08 — SEO, search and forms

- [ ] Implement the 24 supplied one-hop permanent redirects plus audited staging
  route aliases; preserve applicable campaign parameters and avoid slash/host chains.
- [ ] Add proper 404 with supplied copy and search across eligible pages/posts;
  keep real 404 status, and noindex search results with no private content leakage.
- [ ] Generate absolute canonicals and XML/HTML sitemaps from eligible published
  routes. Keep quote steps/drafts/confirmations, search, 404 and ads pages excluded.
- [ ] Keep staging noindex/robots restrictions. Maintain a separately controlled
  production indexing gate; do not activate it during content publication.
- [ ] Add visible-content-aligned Organization/LocalBusiness, Breadcrumb, Service,
  FAQ and Article data. No invented office addresses, Review/AggregateRating,
  price/Offer or HowTo markup under this handoff.
- [ ] Implement quote/contact/problem form UI and consent/recovery states; required
  terms/privacy consent and separate optional marketing consent must be preserved.
- [ ] Configure authorized delivery with server-owned CRM defaults, spam controls,
  validation, idempotency, failure/retry handling and receipt verification. No hidden
  client-controlled Status/Origin/Type/Priority defaults. Verify photo uploads up to
  the stated 20 MB for problem reports with documented type/count/storage controls.
- [ ] Verify real destination inboxes/provider credentials without exposing secrets;
  show success only after confirmed delivery. Do not infer CRM activation permission
  from a source description while the existing explicit disabled-delivery gate holds.

Acceptance: crawl/schema/search checks and hosted form delivery evidence are recorded;
missing provider access is explicit blocked delivery work, never a simulated success.

## H09 — Hosted verification and launch

- [ ] Run appropriate lint/typecheck/build, meaningful CMS/import/content/tool/form
  checks and a crawl of every intended route, redirect and internal anchor.
- [ ] Verify hosted storage, public/private media, auth expiry, rollback/backups,
  errors, secrets configuration and environment-specific noindex behavior.
- [ ] Inspect representative families plus every unique interactive variant on
  desktop/mobile; verify keyboard, labels/errors, layout, images and Core Web Vitals.
- [ ] Review factual/legal/source exceptions and second-update holds with the owner.
  An absent approved accessibility statement is not a claim of conformance.
- [ ] Prepare a concrete release inventory, remaining intentional holds, deployment
  target, delivery proof and rollback instructions for explicit launch approval.
- [ ] Only after approval, activate intended production indexing/domain changes;
  staging stays blocked. Verify live delivery, canonicals, redirects and sitemaps.
- [ ] Record deployment/version/time, monitoring and ownership of post-launch checks.

Acceptance: required hosted checks pass and explicit launch approval is recorded;
a commit/push or staging publication is not launch acceptance.

## Decisions and holds

Full affected IDs, evidence, allowed independent work and exact unblocking conditions are in
[HANDOFF-DECISIONS.md](HANDOFF-DECISIONS.md) and docs/handoff-decisions/decisions.json.
A disposition is not a claim that its implementation or business release gate passed.

| ID | Item | Current disposition | Gate |
|---|---|---|---|
| D01 | Canonical routes and migration identities | implementation-gated: Use supplied HTTPS/www/lowercase/trailing-slash targets. Preserve service/locality/page IDs; use normalized lookup keys and an explicit before/after alias manifest. Sydney region context is separately sourced, not a renamed planning locality. Staging stays noindex; source launch notes confer no launch approval. | H01 route migration; H08 crawl; H09 explicit launch gate |
| D02 | Supplied editorial author versus older pilot defaults | settled-source-rule: Use April Soriano, Operations Manager for supplied editorial; use the supplied April reviewer rule on the four supplied guide/article pages. Preserve unrelated Haider/automation records. No AI rewriting or paid generation is required for final supplied copy. | H02 editable byline; H07 migration review |
| D03 | Required business identity overrides old ABN notes | settled-source-rule: Show Instant Cleaning Experts, ABN 16 670 793 718 in footer and Privacy/Terms identity line. Current user/source overview wins over 42 older ABN prohibitions. Add approved identity outside unchanged legal clauses; do not fill held people/insurance credentials. | H06 shell/policy checks |
| D04 | Pending cases and populated proof | content-provenance-held: Preserve supplied case text privately. Hide affected B11 proof including headings, and empty case-result main content, until genuine job/provenance and permission are reconciled. Mapped photos and source publish labels are not proof approval. | H02 evidence/visibility; H06 proof publication; H09 release exception review |
| D05 | 24-hour legal wording and 72-hour marketing process | owner-review-held: Preserve both supplied wordings exactly; do not interpret one as permission to rewrite the other. Terms found here remains plain supplied text because no URL was given. Keep re-clean conditional, not a bond-refund promise; omit effective/review dates not supplied. | H08 policy/process review; H09 mandatory owner release review |
| D06 | Estimator automatic recalculation | settled-source-rule: Follow specific brief: recalculate on change and show supplied changed-selection notice. The reference manual-update UI is not copied as a contradictory requirement. Keep verified pricing separate from this interaction choice. | H05 behavior acceptance |
| D07 | Verified pricing and source parity | pricing-verification-held: Do not infer a formula from two samples. Preserve supplied fixed copy in drafts; keep unverified calculations unavailable to visitors. Estimator ranges on the allowed outside-Sydney pages follow the specific brief, not permission to add fixed-price body copy. | H05 full matrix/price version; H06 fixed-copy checks; H09 launch |
| D08 | Missing image workbook and provenance metadata | metadata-provenance-held: Use page files/CSV, supplied WebP names/alt/captions/stock notes and measured dimensions as the available baseline. Do not invent absent workbook warnings, photos-to-take facts, locations, consent or catalogue claims. Source/receipt provenance survives UUID storage paths. | H02 media metadata/slots; H06 visual/proof checks |
| D09 | Original 72 field instructions and future deltas | content-and-omission-rules: Retain all 72 instructions individually. Omit DO NOT BUILD elements; hide LEAVE BLANK fields and content-empty main blocks/headings; generate the two policy contents from actual clauses. Show only two approved partner criteria. No borrowed locality reviews, invented accessibility/insurance or outside-Sydney fixed prices. | H02 visibility contracts; H06 per-field rollout; H09 release inventory |
| D10 | CRM and support delivery | activation-held: Keep delivery disabled. Build draft UI and truthful unsent/failure/retry states without transmitting leads or pretending success. Existing CMS image storage is not a problem-report photo workflow; server owns routing/defaults and private delivery credentials. | H08 delivery/storage acceptance; H09 hosted receipts and authorization |
| D11 | Stable geography and operational date timezone | identity-and-timezone-gated: Keep planning-sydney-nsw and postcode 2000 as existing identity/attribute. The single exact source-row match is still planning, not verified. Reconcile all 15648 source tuples into stable sourced locality IDs with postcode relations and explicit region context; do not create one identity per postcode. Date fees require a documented applicable service/business IANA timezone; without it do not infer a fee from host time. | H01 identity reconciliation; H04 national lookup; H05 operational date rules |
| D12 | Measured CMS/import capacity | implementation-gated: Keep the 1000-record guard until measured design/tests justify a change. Current headroom is 899; 1200 independent required blog blocks would total 1301 before further pages. Do not delete private work or force unrelated content to share. Preflight actual source/projected payloads and choose bounded safe sharing or a transactional repository extension behind existing loaders if needed. | H01 import preflight; H02 data/editor contracts; H07 full batch apply |
| D13 | Lossless content, link and control contracts | implementation-gated: Extend the existing versioned CMS with data-only rich structures and specialist fields before applying incompatible content. Preserve inline spans, emphasis, lists, tables, grouped scope/cards/summaries, mailto subjects and multi-target labels; controls are actions, not URLs. Retain source bytes/provenance and reject lossy conversion; do not rewrite final blog/legal/review copy. | H02 editor/schema/renderer round trips; H06/H07 exact-copy verification |
| D14 | Real dates and human source review | publication-evidence-gated: Retain evidenced real dates. If originals are absent, never backdate to ZIP/handoff/capture time; actual new-site publication/update events supply genuine new-site dates when they happen, with migration provenance. A real reviewer records source/review evidence internally; visible byline has publication/update dates only. | H02 date/review model; H07 publication |
| D15 | First saved shell settings revision | implementation-gated: Use existing optional siteSettings Revision/CAS workflow. Preserve published defaults during draft work; synthetic version 0/published revision 1 is not owner approval. Separate draft business seed is not a second shell authority. | H06 shell migration/workflow |
| D16 | Exact SEO titles, breadcrumbs and contents | implementation-gated: Keep supplied SEO text with appropriate absolute output and independent breadcrumbs. Preserve authored contents labels/order and real anchors, including B07 extras after page-039 five room groups and eight apostrophe-boundary blog anchors. Do not retitle body headings from navigation labels. | H02 rendering; H06/H07 exact output/anchors |
| D17 | Private future targets and cyclic publication closure | implementation-gated: Keep typed future target reservations/references inside the authoritative versioned draft/import contract. Private saves may retain declared targets; public exposure requires published destinations or atomic fully reviewed/approved release closure. No dummy public pages, dropped links or weakened anonymous guards. | H01 import/publication; H08 crawl |
| D18 | National/Sydney shared variants | implementation-gated: Preserve current block IDs/snapshots and unrelated drafts. Unequal incoming content gets source-tracked private variants unless reviewed shared scope truly covers all consumers. Include B06/B19 indirect revisions in approvals; never overwrite a shared block from one page. | H01 isolation; H02 variants/scope dependencies |

## Per-page and per-post tracking

HANDOFF-PROGRESS.csv is the migration ledger for 261 items, generated from the
supplied page index and nested blog metadata. It is tracking data, not runtime content
and not an assertion about current public route status. Initial migration fields are
not-started/not-imported/not-verified; runtime publication is explicitly not audited.
Record source hashes/versions, CMS IDs, evidence and exact next action as work lands.
After H00.5, all rows are h00-audit-complete, with source/inventory/mapping evidence,
decision/conflict IDs and exact source/derived hold dispositions. Definite existing IDs retain typed page:/service: references; aliases
remain unbound. Runtime evidence stays snapshot/code-only and HTTP unverified.
Source-asset/link mapping is not rendered or hosted readiness. Copy is not-imported,
review/staging checks remain open and all 72 original hold strings stay unchanged.

A row may be ready with documented intentionally hidden fields, but cannot be
marked fully verified while a required tool, link, image or acceptance check is open.
For second updates, retain IDs and source history, show the delta, recheck affected
blocks/pages and dependencies, and keep unrelated approved content unchanged.

## Mandatory session checkpoint

At each milestone and before ending every work session:

1. Update this phase ledger/tasks and the affected item rows with actual results.
2. Put a dated current checkpoint at the top of PROJECT-STATUS.md, including active
   phase, completed work, verification evidence, failures/limits and exact next task.
3. Update ROADMAP.md's current execution link/status; preserve historical acceptance.
4. Update ARCHITECTURE.md for new decisions or state explicitly that none changed.
5. Record changed files, source/data revision or commit where available, backup/apply
   receipt when relevant, tests/browser/hosted scope and rollback implications.
6. Never mark a phase complete while a required check is open. Record blockers with
   affected items and concrete unblocking action, and continue independent work.

Use this session-log shape:

| Date | Phase/task | Actual changes | Verification/evidence | Limits/decisions | Exact next step |
|---|---|---|---|---|---|
| 2026-12-05 | Planning | Added H00-H09 plan and 261-item ledger; linked continuity docs | Source inventory/hash/row and link checks; documentation checks | No implementation, data import or deployment; H00 not complete | H00.1 preserve sources and generate full mapping/conflict report |

Do not replace the exact next task with vague instructions such as "continue build".

| 2026-12-05 | H00.1 | Preserved byte-identical ZIP/brief in source-data/handoff/2026-12-05; added scripts/preserve-handoff.py and recursive manifest; updated 261 tracker source-evidence rows and continuity | Both recorded hashes match; 379 unique file entries including 200 nested blog Markdown files; CRC checks, identical replay and differing-byte refusal passed | H00.2-H00.5 remain open; active CMS not read/changed; Git status contains pre-existing planning edits; Windows sandbox UNC/WSL access denied, escalated WSL worked with fstab warning; no runtime changes, build, browser, deployment, commit or push | H00.2 complete source-body/field and current-code capability audit, then H00.3 active CMS read-only inventory and H00.4 conflict report |

| 2026-12-05 | H00.2 | Added HANDOFF-SOURCE-AUDIT.md, reproducible scripts/audit-handoff.py, offline executable probes and 11 generated evidence files; updated all 261 source-audit rows and continuity | 4,918 page fields/72 holds/296 locked rows, 200 full bodies/26,900 lines, all source keys and inline link occurrences, 74 explained page/CSV differences; static code fingerprints, byte-identical rerun, validator/render probes, focused probe lint, Python/parser/ledger/doc-link and git diff --check passed | 13 source block types lack reusable renderers; rich text/price/mailto/media/contents/variant gaps and naive 1,200-record capacity gate; actual CMS/external/HTTP/browser/hosted checks not performed; source/CMS/runtime unchanged | H00.3 actual persisted CMS records/snapshots/settings/localities and route ownership, read-only, separating compatibility bootstraps; then H00.4 joined conflicts |

| 2026-12-05 | H00.3 | Added inventory-handoff.mts, offline route mapper, HANDOFF-CMS-INVENTORY.md and 13 sanitized evidence files; full content retained only in ignored private captures; updated 261 route/inventory rows | Two completed 21-GET captures of main revision 9: 21 pages/101 blocks/20 templates/12 services; 44 types, source/projection equality and stable before/after hashes; private 0600/0700/Git exclusion; code fingerprints and byte-identical replay of 13 evidence files, 261 rows/16 bindings/source IDs/72 exact holds/doc links/git diff --check and focused lint/typecheck passed | 70 blocks/19 templates published, 31 blocks/one template remain private; shell unsaved, defaults only; one planning locality/no regions; 33 code-eligible routes, 17 source exact matches/four alias candidates/240 no records; no HTTP/browser/hosted checks or data writes/import/deployment | H00.4 joined exact field/link/image/policy/blog conflicts using receipt-verified private snapshot; then H00.5 decisions before any import |

| 2026-12-05 | H00.4 | Added GET-only freshness check, exhaustive offline mapper/probe, HANDOFF-CONFLICT-REPORT.md and 27 evidence files; 261 ledger rows updated; D04 expanded, D16-D18 added | Main revision 9 unchanged via 8 GETs; 4,918 original field lines/633 slots, 315 stored-value hashes, 617 buttons/175 unique sentence spans/143 image rows/46 assets, 200 bodies/2,000 metadata fields/4,806 links, policies/404/redirects/15,648 coverage rows; focused lint/typecheck and actual future-target/slash validator probe; 27-file byte-identical replay/input hashes/261 row-conflict links/16 bindings/source IDs/72 exact holds/independent cycles/doc links/git diff --check passed | 32 missing layout occurrences; 136/137 media slots unsupported; six shared variant conflicts; 18 populated proof pages; five source-link cycles/240 items; no raw current-copy export/import/app/database write/HTTP/browser/hosted acceptance | H00.5 dispositions for D01-D18/all 14 conflict categories, exact unblocking evidence/gates and H00 acceptance audit; preserve all source/derived holds before imports |

| 2026-12-05 | H00.5 / H00 acceptance | Added 18 concrete decisions, 14 stable conflict dispositions, all 72 field rules, 18 derived proof gates, 261 item scopes and acceptance/verification receipts; documented H00 closure and H01.1 exact next task | 8 acceptance checks passed; immutable source/379-entry manifest replay; all 60 generated audit files replay byte-identically; actual capability/target probes and Python syntax; final 10-artifact replay/261 rows/16 bindings/72 exact holds/18 proof gates/doc links/git diff --check passed; H01.1 first unchecked; no live requests or application writes | Corrected C0011 historical false positive (40 widget actions/22 pages, zero missing actual URLs); original artifacts retained; legal/proof/pricing/media/review/delivery/launch requirements stay named later gates; H01-H09 and original Phase 3/4 remain open | H01.1 refresh baseline, create before/after canonical/alias manifest and implement URL contract with stable IDs/private isolation; no live CMS apply until backup/rollback/publication prerequisites pass |

| 2026-12-05 | H01.1 | Implemented canonical public URL/link/metadata/proxy adapter and compatible quote/analytics attribution; complete manifest and 261 tracker updates | Main revision 9 unchanged via 8 GETs; 33 canonical/240 missing targets plus aliases/private/collision/query/quote checks; lint/typecheck/build and 18 regressions passed | No CMS writes/import, identity rename, region promotion, browser/hosted acceptance or deployment; 24 legacy redirects inventoried for H08; phase remains open | H01.2 explicit service/Sydney identity/reference migration plan before any apply |

| 2026-12-05 | H01.2 | Added executable identity/reference planner and seven evidence files; explicit bindings for items 007/011/018/020, 20 total; retain stored IDs/slugs/paths; typed reference, region-context and scoped rollback plan | Eight GETs match main revision 9; immutable source/snapshot hashes, full stored/code/source scan, zero canonical page reservation collisions and deterministic replay | No runtime/CMS/schema change or import; five later implementation gates remain; no fabricated region identity; H01 phase open | H01.3 reconcile 15,648 coverage rows, stable locality IDs and ambiguous/new cases without deriving membership from URL |

| 2026-12-05 | H01.3 | Added executable 15,648-row coverage identity reconciliation; one existing planning match, 15,350 proposed unambiguous IDs, 297 held rows; 30 affected tracker evidence/tool rows and all next actions updated | Main revision 9 fresh via 8 GETs; source/capture hashes/CRC, exact row attributes, candidate uniqueness/order stability, 13 source destinations and byte-identical replay; 20 bindings/72 holds preserved | Source candidates are not official/created records; 330 blank postcodes, duplicate names and OT cases retained; no inferred regions, runtime/database write or checker acceptance; H01 open | H01.4 validated versioned CMS import commands, typed canonical binding/reservation, dry-run/conflict/replay/source receipts; no apply before H01.5 backup/isolated rollback |

| 2026-12-05 | Session end — user requested stop/new chat | Saved H01.4 as not started; preserve all uncommitted code/source/evidence and current tracker | H01.3 quality receipt retained; first unchecked H01.4; 261 rows/20 bindings/72 holds confirmed at close | No new runtime/data work; H01 remains open; explicit launch approval and H01.5 apply gates retained | New chat: read current checkpoint/reports, refresh actual backend/revision and implement H01.4 validated importer code |

| 2026-12-05 | Repository checkpoint — user-authorized commit/push | Save all current handoff source/audit/canonical/identity work to origin/main; H01.4 remains not started | Origin refreshed with zero divergence; pending-file credential-pattern scan clear; .env.local/private snapshots ignored; prior build/lint/type/HTTP/reconciliation receipts retained; diff check passed | Commit/push authorization only; no CMS apply, launch or delivery activation; preserve any later uncommitted work | Resume H01.4 importer implementation from current checkpoint; commit identity available in Git log |
