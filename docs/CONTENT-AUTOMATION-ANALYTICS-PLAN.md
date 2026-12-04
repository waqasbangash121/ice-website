# Content automation and analytics integration plan

Prepared: 4 December 2026 (Asia/Karachi).
Status: user authorized implementation on 4 December 2026. Initial editorial,
automation and analytics integration is implemented; actual activation/pilot remain
open. CONTENT-OPERATIONS.md records delivered behavior, configuration and deliberate
follow-ups. The original proposal below is retained as the acceptance reference.

Implementation checkpoint: shared command/import boundary, editorial families,
consent/event reports and durable job infrastructure are delivered and verified
locally/with scoped Supabase fixtures. Step 0 hosted proof, actual provider output,
business/privacy review and Step 5 real five-article pilot remain open. Blogs and
manual refresh/rebase are available; richer automated prioritization, automatic
topic suggestions, long-term aggregates and Search Console remain follow-ups.

## Outcome and boundaries

Extend ICE Content Studio with researched topic planning, AI-assisted editorial
drafts, first-party content measurement and evidence-based refresh suggestions.
Use the Hyper Apps implementation as a reference, not a second CMS or database.
Preserve ICE's existing draft → review → approval → publication workflow and
dependency checks. The AI worker may create draft proposals; it cannot approve,
publish, change service promises, activate indexing, enable pricing or send leads.

First release: one service cluster, five manually commissioned general preparation
or service-selection articles, one AI text provider, optional Serper research,
manual commissioning, no generated imagery, no scheduled publication. Publication
requires the article-family prerequisites and a named human review. Pilot counts
are a test scope, not a production page-count target.

## Evidence from current code

- Next.js 16.4.6 / React 19.3.0; src/app with separate public/admin shells.
- src/lib/blocks/schema.ts defines thirteen supported block types, including B21.
  Block bodies are escaped plain text, limited to 2,500 characters, with typed
  items/links only on selected blocks. Long Markdown is not a compatible payload.
- src/lib/blocks/store.ts owns page/block/template changes, optimistic revisions,
  source/owner tracking, workflow transitions and dependency-bound approvals.
  Page identity, template, route and service/locality context are immutable.
- Supabase ice_documents is authoritative for CMS writes; the workspace is one
  schema-2 document with compare-and-swap. Domain tables are rebuilt projections.
  Existing creation saves one record per call; builder saves may partially succeed.
- There is a 1,000-record limit per collection. Rebuilding every workspace projection
  per write is not a foundation for mass article or locality generation.
- A10/A12 are specifications, not connected article families. Their required B23
  author/reviewer and B24 source blocks are not supported. A09/A11 discovery needs
  B26 results and, for A11, B25 filters. B20/B22/B27 remain unimplemented too.
- B21 explicitly rejects word-count padding; B15 rejects forced FAQ counts.
- No current first-party analytics/consent implementation was found in src.
- Quote context has source paths, service IDs and locality IDs, but analytics must
  not reuse quote/session secrets, free text or contact fields as identifiers.
- Staff are custom database-backed sessions, not Supabase Auth users. Existing
  secret-key server access is not a reason to grant browser table access.
- Noindex/nofollow, disallow-all robots, disabled lead submission and disabled
  pricing remain deliberate. Latest recorded Netlify deployment is unverified.

Reference inspected: Hyper Apps main commit
97eb3972fb6d9053744d31c382ac0e971745ae54, especially content-automation.ts,
content-automation-admin.ts, content-quality.ts, content-analytics.ts, the browser
tracker and automation route. Its 200-point rubric, 1,500-word floors, forced
structure, direct publication switch and long synchronous request are not ICE rules.

## Architecture

Studio → authenticated commissioning API → durable job → background worker →
research + approved fact inventory → validated proposal → atomic draft import →
existing Studio review/approval/publication.

Public page + consent → bounded same-origin event endpoint → separate event store
→ date-range reports/rollups → staff performance view → suggested refresh brief →
the same draft/review workflow.

Content remains in existing pages, blocks and templates. New operational tables
own topics, jobs, artifacts, provenance and analytics. They are not CMS projections
and must survive ordinary workspace replacement. Do not add a second content_items
table or write ice_pages/ice_blocks directly.

### CMS write integration

Refactor shared validation/workflow logic into a typed server-side command layer
used by current form handlers and automation. Keep external authorization at each
entry point, and enforce automation's draft-only capability inside commands.

Add an importGeneratedDraftBundle command: deterministic IDs derived from proposal
identity, page-owned generated blocks, complete draft page, source/owner and history
are validated and committed in one workspace CAS write. No provider/network calls
occur within that write operation. Existing UI behavior must remain unchanged.

Refresh proposals record base page/block revisions and a dependency fingerprint.
Import compares them again; conflicts require an editor rebase instead of replacing
newer work. Never change existing shared blocks automatically. Create independent
draft blocks for a new page; show all affected pages for an explicitly shared edit.

The operational artifact and CMS import are separate commits. Close that failure
window using an import key embedded in the draft bundle and deterministic record IDs:
a retried job reconciles an existing matching import, then repairs its job receipt.
Do not claim exactly-once provider calls; a crash can repeat an external call.

## Editorial prerequisites and content model

Implement one genuine A10 guide representative and its A09 discovery route first.
Then extend to A12/A11. Use the original ordered contracts and server readiness
checks; do not remove referenceId or weaken required blocks to publish a lookalike.

1. Add typed B23 records with real author/reviewer identity, role/experience and
   authentic publication/substantive-review dates. AI cannot invent or approve them.
2. Add B24 structured source references: URL/title/publisher, retrieved date,
   provenance, claim/section links, applicability and actual review state.
3. Upgrade B21 to a bounded typed editorial structure: paragraphs, ordered/unordered
   lists, subsection headings and safe links. Keep old plain-text records readable.
   Derive section/word/link measurements from rendered structure. No raw HTML/MDX.
4. Implement B26 published-only guide cards and A09 hub/service collections with
   canonical links, useful empty states and pagination when needed. B25 and A11
   follow before the blog pilot. Add B20 contents/B22 tables only where useful.
5. Extend article metadata for content kind, focus intent/keyword, real dates,
   author/reviewer references and generation provenance. Design an explicit schema
   upgrade if required; test legacy schema-1/2 reads, previews and projections.

Guide metadata, visible content, source/review details and Article/Breadcrumb
structured data must agree. FAQ markup is conditional on actual visible FAQs;
no search-feature eligibility promise. Published accessibility and site discoverability
must not depend on JavaScript. Preserve the current noindex policy during this work.

Preparedness advice can start from approved editorial briefs. An A08 booked-service
scope checklist waits for approved service scopes and B19/B20/print implementation.
Do not present an AI-created list as contractual inclusions. Service pages, local
landing pages, price pages, case studies, reviews and legal policies are excluded
from the initial generation allowlist.

## Research, generation and quality

Topic model: stable ID; target A10/A12; service ID; optional verified locality ID;
intent key; focus keyword; audience; angle; CTA target; source brief; cluster;
priority factors; owner; status; competing existing page and refresh/new decision.
Start locality-free. Later locality topics require reconciled geography and actual
service relevance. Postcodes are attributes, never topic/page identity.

Deduplicate against drafts, published content, service pages, guide/blog intents
and queued topics. Normalize keywords plus compare intent, service and audience;
token overlap is a warning heuristic, not proof. Prefer refreshing an existing
answer over creating a second page targeting the same question.

Use one text-provider adapter, environment-managed server secrets and a versioned
prompt. Serper is optional enrichment; persist the actual query and retrieval time.
Research absence must be visible. Block a generation requiring unverified fresh
facts rather than presenting a fallback as researched. Search snippets are leads,
not verified evidence. Keep source retrieval bounded and resistant to SSRF; never
let model-supplied URLs trigger unrestricted requests to private networks.

Build each prompt from a bounded approved ICE fact packet, published internal-link
inventory, explicit article brief and labelled untrusted research. Never supply
staff records, quote drafts, contacts or unrelated private workspace content.

Hard failures: invalid structure; wrong template/identity/context; nonexistent links;
unsupported price, guarantee, credential, review or coverage claims; invented author
or source; unsafe advice outside the reviewed brief; duplicate target intent;
missing applicable required blocks; stale base revisions; secret/PII content.
Source URL presence alone never establishes that a claim is supported. Technical
advice needs actual competent review; chemical mixing, hazardous mould/asbestos and
other specialist advice stay outside the pilot's allowed briefs.

Soft quality dimensions: intent satisfaction, answer clarity, source support,
practical usefulness, readability, internal navigation and metadata specificity.
Report failed rules separately from an internal advisory score. No universal word
floor, forced five H2s/four FAQs/table, invented freshness or ranking prediction.
Calibrate score thresholds with human review of the pilot, not Hyper's 170/200.

At most two corrective rewrites after the first attempt. Separate transport retries
from editorial retries; enforce per-call timeout, output limit and reserved budget.
Persist attempts, validation issues, model/prompt version, usage and estimated cost.
Human changes are measured again before approval/publication. AI checks cannot
grant human approval or certify cleaning safety.

## Durable jobs and spend control

Choose Netlify Background Functions for the initial Node worker, subject to a hosted
proof with this Next.js project; use a dedicated native function, not an assumption
that a Next route's maxDuration changes the platform limit. Keep the domain worker
independent of the invocation transport. Supabase Queues is the proposed durable
transport; verify extension availability first. It does not execute jobs itself.

The commissioning endpoint validates staff/origin, allowed template and budget;
creates a job and queue message atomically through a restricted server operation;
returns 202/job ID immediately. A protected background dispatcher drains a bounded
number of messages; scheduled recovery dispatches pending work if invocation fails.
No mutation through GET and no browser-held worker secret. Poll authenticated job
status from Studio. Do not attach work to an unawaited request promise.

Job states: queued, researching, generating, validating, ready, importing,
draft-created, failed, cancelled, conflict. Persist stage artifacts so a worker can
resume. Claims have a lease/visibility timeout, fencing token and heartbeat. Limit
worker concurrency to one initially; only the latest lease holder may commit.
Archive/acknowledge only after durable stage/output receipts. Recover abandoned
leases with bounded retry/backoff and terminal failure visibility.

Cancellation stops future stages; an already-issued provider call may still cost
money. Recheck cancellation before import. Reserve budget atomically before each
paid attempt, settle known usage afterward and retain an uncertainty reserve when
the provider outcome is unknown. Start with an explicit operator-set daily/monthly
cap and per-job ceiling; generation stays disabled until these are configured.

## Proposed operational tables

Names are provisional until a migration catalog check; use the existing server-only
repository conventions and restricted grants/RLS. No SQL migration is part of this plan.

| Table | Responsibility |
| --- | --- |
| ice_content_topics | Topic/intent backlog, target IDs, priority factors, version and owner. |
| ice_content_jobs | State, job/topic version, lease, attempt count, cancellation, import key and error code. |
| ice_content_job_artifacts | Bounded research/draft/validation artifacts, hashes, versions and usage receipts. |
| ice_content_budget_periods | Atomic spend reservations, settled usage and period caps. |
| ice_content_sources | Editorial claim/source provenance and real reviewer decisions; distinct from customer/job evidence. |
| ice_analytics_events | Append-only bounded events, dedupe key, environment, content identity/revision and timestamp. |
| ice_analytics_daily | Optional later additive metric rollups by date/content/action, after volume warrants them. |

Use workspace/scope isolation on every operational repository. Do not add cascade
FKs to the rebuilt CMS workspace/page/block projections: normal content edits would
delete analytics/jobs or make projection replacement fail. Store immutable scoped
content references and publication snapshots, validate them at ingestion/import,
and retain tombstone labels when original content is retired. Test this specifically.
Operational table-to-table FKs remain real indexed relationships where appropriate.

Index event queries by environment/scope + time and content + time; index pending
jobs by status/next-attempt/lease and enforce unique request/import keys. Start with
bounded date queries on raw events. Do not sum daily distinct visitors to report
date-range uniques; calculate supported range uniques from retained raw events or
label older rollups explicitly. Partition only after measured need. No telemetry
write may rewrite the composition workspace.

## Analytics contract

Implement a small consent manager first. Optional analytics is off until selected;
withdrawal stops events, clears analytics IDs and discards pending client events.
Operational quote/staff cookies retain their existing separate purposes. Treat
analytics IDs as pseudonymous, not proof of a real individual. Privacy copy and
retention require the existing business review before production activation.

Initially track content_view, internal_link_click, quote_cta_click, phone_cta_click,
quote_started and quote_review_reached. Add content_engaged only after defining a
visible-tab time/scroll threshold; measure scroll as a coarse bucket. A phone click
is not an answered call. A quote start/review is not a lead. No quote_submitted or
accepted-lead event exists while delivery is disabled. Future accepted submission
must be a verified server event from an idempotent CRM receipt, never button text.

Resolve canonical identity server-side: composed page ID; stable service ID for
generic service pages; explicit stable IDs for static public routes. Record path,
page revision plus a published-dependency fingerprint and placement/block revision
where applicable. A page revision alone misses separately published shared-block
updates. Generic services and static routes need their own content/build revision.
Exclude previews, drafts, admin, tests and staff traffic; environment flag separates
production/preview/QA because NODE_ENV=production also occurs in deployed previews.

Payload allowlist only: generated event ID, allowed event name, bounded analytics
visitor/session IDs, known source/target content IDs, approved action/placement key,
sanitized path/referrer host and consent version. Never collect link text, full
referrer/query URLs, names, phone numbers, email, addresses, free text, quote draft
IDs/tokens, staff cookies or arbitrary DOM/form content. For phone actions send a
fixed action key, not the target phone number. Restrict attribution to known content
identities and coarse allowlisted campaign labels, without raw query strings.

Use a visible-navigation ID for page views: one view per genuine navigation, with
event-ID uniqueness for beacon/fetch retries. Returning to an article is another
view, unlike Hyper's once-per-page-per-session metric. Report sessions/users
separately. Origin/Fetch Metadata validation, publication check, payload bounds,
shared ingestion rate limits and obvious automation filtering reduce abuse; these
events remain client telemetry, not fraud-proof conversions. Do not store raw IPs
for reporting. Any short-lived keyed rate-limit identity needs a documented expiry.

Proposed starting retention: 90 days of raw events, 13 months of non-identifying
aggregates, with scheduled purge and verified deletion. Treat those as product
defaults to review, not a legal conclusion. Reports use UTC storage and a configured
ICE business reporting timezone (propose Australia/Sydney), including DST tests;
this differs from the developer's Asia/Karachi handoff timezone.

Extend QuoteLink/quote source validation to accept known published article identities
without enabling arbitrary return URLs or changing immutable first-entry attribution.
Keep optional analytics attribution separate from necessary quote recovery. Test
article → quote → reload/review; no quote/contact data enter event payloads.

## Staff reports and improvement loop

Add /admin/automation (topics/jobs/proposals) and /admin/analytics (date filters,
content family, service, page, revision and environment). Page Studio gets compact
performance/source/review panels; retain the existing admin shell and load states.
Show validation failures, source limitations, estimated spend and revision diffs
before import. Refresh proposals link back to existing pages instead of new URLs.

Analytics definitions: views; estimated visitors; sessions; CTA events; and distinct
view navigations with a CTA / measured view navigations. Keep raw clicks/views as a
separate interaction ratio, which can exceed 100%. Show data freshness, collection
coverage, consent bias, insufficient sample and storage errors explicitly. A failed
query must not appear as zero traffic. Separate event API health from traffic counts.

Phase-two recommendations use comparable periods and minimum sample requirements:
traffic with few quote actions → review intent/CTA; repeated question demand →
improve the existing answer; stale approved source → request review; duplicate intent
→ recommend consolidation. Low views alone do not prove weak content. Suggestions
are editable briefs, never automatic rewrites/publications. Shared-block change
annotations prevent attributing every change to the article's own publication date.

Later optional Search Console read-only integration adds impressions, Google CTR,
position and queries with property verification, credential isolation, import lag
and aggregation caveats. First-party analytics alone cannot provide these metrics.
No ranking conclusions are possible from the present non-indexable pilot.

## Delivery sequence and acceptance

| Step | Deliverable | Required exit checks |
| --- | --- | --- |
| 0 | Baseline, source/author inventory, host worker proof, ADR and threat/metric contracts | Current CMS/journey tests pass; actual hosting/queue capability verified; caps/flags documented; no activation assumed. |
| 1 | Command-layer extraction and atomic draft-bundle import | Existing workflow unchanged; conflict/retry/import receipts tested; draft URLs stay 404; projection replacement cannot erase operational data. |
| 2 | B21/B23/B24 and real A10/A09 article + discovery | Legacy records/previews preserved; required family guards pass; source/reviewer dates truthful; published-only cards/metadata; mobile/keyboard review. |
| 3 | Consent + event ingestion + basic analytics dashboard | Opt-out/withdrawal sends nothing; no PII/query secrets; view dedupe and attribution tests; date-range metrics accurate; outages visible; preview/staff excluded. |
| 4 | Topic research + durable AI worker + proposal UI | Crash/retry/cancel/lease/budget tests; up to three editorial attempts; no duplicate import; no shared publication; prompt/source versions traceable. |
| 5 | Five-article manual pilot | Human review of every claim; complete draft-to-publish checks; actual hosted worker recovery; noindex/pricing/CRM unchanged; measured costs and acceptance rate recorded. |
| 6 | A12/A11, refresh proposals and optional search data | Minimum sample rules; refresh conflicts handled; period/revision caveats visible; independent activation review before scheduling or broader expansion. |

Steps 2 and 3 share the identity contract but may otherwise proceed independently.
Generation must wait for steps 1/2; a local or preview analytics fixture can verify
step 3 before production tracking. No need to complete all twenty families or the
entire geography program to run a locality-free editorial pilot.

Run pnpm lint, pnpm typecheck, pnpm build and appropriate existing admin/builder/
foundation/journey suites. Add isolated database integration tests for schema
upgrades, grant/RLS denial, job concurrency/import atomicity and analytics survival
through workspace saves. Browser-test 390px/desktop, keyboard controls, preview
exclusion, opt-out and real navigation. Read installed Next.js guides before code.
Record actual results; mocks alone do not establish hosted recovery or privacy.

Use feature flags for automation, research, event ingestion and recommendation jobs.
Default optional features off outside explicit QA fixtures. Rollback first stops new
jobs/ingestion, drains or cancels leases, then disables UI; keep existing content and
artifacts. Compatible additive migrations must not require deleting published pages.
Test rollback against old records before any hosted activation.

Provisional effort: 15–23 focused engineering days for steps 0–5, excluding business
source/reviewer turnaround and unexpected hosting constraints. Step 6 is separately
sized after the pilot. API spend is measured, not quoted from unverified token prices:
research queries + generation/rewrite tokens + worker runtime + event storage.
No automated media costs in the first release.

## Verification and exact next step

This session inspected local source, contracts, migrations, current continuity docs,
Hyper Apps reference code and official Supabase/Netlify guidance. Git status was
clean before documentation edits. No runtime tests, live database checks, hosted
deployment or provider calls were made for this planning task.

Next implementation step: establish the current hosted preview/CMS regression
baseline, then implement the draft command/import boundary and a single sourced
A10/A09 representative with B23/B24. Finalize consent/event identity alongside
that work. Keep existing Phase 3 acceptance, B05/geography/directory and homepage
media backlog visible; this proposal does not mark those delivered or reprioritize
them as completed.

Official references checked on 4 December 2026:
- https://supabase.com/changelog.md
- https://supabase.com/docs/guides/queues
- https://supabase.com/docs/guides/queues/api
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://docs.netlify.com/build/functions/background-functions/
- https://docs.netlify.com/build/functions/configuration/

Netlify documents background functions up to 15 minutes and synchronous functions
at 60 seconds; its actual account/runtime deployment still requires verification.
Queue visibility guarantees do not imply exactly-once external AI side effects.
