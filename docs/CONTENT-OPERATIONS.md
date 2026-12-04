# Content operations: implementation and activation

4 December 2026. Initial integration implemented; live editorial pilot and hosted
activation are pending. See CONTENT-AUTOMATION-ANALYTICS-PLAN.md for the delivery
proposal and PROJECT-STATUS.md for actual verification.

## Using Content Studio

- Automation: /admin/automation. Save a human-approved topic/source brief even while
  generation is disabled. Haider is the default actual author/reviewer requested by
  the user; role/experience and review dates still need truthful human input.
- Commission one approved brief when OpenAI/model/caps and worker hosting are ready.
  Jobs keep their state in Supabase. Recover pending work dispatches the worker;
  Refresh status reads the durable job result.
- Inspect a ready proposal, then Import private draft. This creates page-owned
  blocks and a page in one workspace CAS transaction. It never publishes or approves.
- Open the page. Complete author/reviewer experience, dates, source applicability,
  supported claims and actual source review. Publish reviewed block dependencies,
  then review/approve/publish the page through the existing controls.
- A conflicting refresh preserves editor changes. Inspect the current page and the
  proposal, explicitly rebase, then retry import. Rebase is a human decision to let
  the proposal replace the saved draft; the published snapshot remains separate.
- Analytics: /admin/analytics. Select period, environment, service, family, content
  identity and/or revision fingerprint. Page Studio links to its content report.
  Reports include estimated visitors, sessions, views, quote/phone actions, quote
  starts/reviews, top internal destinations and measured revision snapshots.
- /guides, /guides/{service} and /blog show published-only content. Existing custom
  /guides/{name} compositions retain routing precedence. Empty collections stay
  useful and non-indexable. Public footer links expose the two editorial collections.

## Editorial model and compatibility

B21 supports bounded structured sections, paragraphs, lists and published internal
links while preserving legacy plain-text bodies. B23 holds actual author/reviewer
details. B24 holds source provenance and human review. B25/B26 provide collection
filtering/results. A09/A10/A11/A12 are connected, including reference-derived custom
templates. Required original slots and unavailable optional renderer gates remain.
The article renderer is shared with authenticated previews and editing overlays.

Schema-2 records accept these optional typed fields without changing historical
records. Existing schema-1 upgrade behavior remains. Sources live in typed B24 CMS
records; they are not duplicated into a second source-of-truth table. The existing
customer/job-evidence model remains separate.

No universal word floor, forced FAQ count, obligatory decision table or fabricated
freshness is used. Technical/source review and genuine publication/update dates
gate article publication. Shared-block approval/publication also checks whether it
would invalidate an already-published article. Mechanical checks do not establish
that a cleaning claim is safe or that a source really supports it; the reviewer does.

## Storage and worker design

ice_documents remains authoritative for CMS writes. Existing forms and draft imports
share typed commands. The six independent operational tables are:

| Table | Data |
| --- | --- |
| ice_content_topics | Approved source briefs, stable intent identity and owner. |
| ice_content_jobs | Durable states, attempts, leases, cancellation and import receipt. |
| ice_content_job_artifacts | Research, generated responses, validation and proposal artifacts. |
| ice_content_budget_reservations | Atomic conservative spend ceilings and known token usage. |
| ice_analytics_events | Scoped, deduplicated, bounded first-party events. |
| ice_analytics_limits | Short-lived keyed ingestion counters. |

The application now has 32 public-schema ICE tables, all private with RLS and
restricted grants. No operational table cascades from rebuilt CMS projections.
Only operational table relationships use normal indexed FKs.

Supabase pgmq is installed. Queue provisioning happens as the migration owner,
not through runtime SECURITY DEFINER escalation. The runtime service role can
consume its provisioned queue and cannot create queue schema objects. Each scope
has an independently named queue. Production scope main is provisioned by migration;
QA tests provision and remove only their own queues through the migration connection.

netlify/functions/content-worker.ts is a native background dispatcher. It calls a
secret-protected Next endpoint once per bounded stage, so native functions do not
bundle Next request APIs or server-only modules. Each stage claims a 90-second
lease; expired tokens cannot finish or import. At most one worker runs per scope.
Research/generation/validation artifacts are committed before queue acknowledgement.
The dispatcher processes at most twelve stages per invocation.

content-recovery.ts dispatches pending work every five minutes and runs raw-event
retention while analytics is enabled. Its code is inert without host configuration.
Netlify non-production contexts explicitly disable generation/tracking/recovery even
if production feature variables were inherited into a preview.

OpenAI calls use the Responses API, JSON output, store:false, a 40-second timeout and
a 7,000-token output ceiling. Optional Serper research uses one fixed provider URL,
Australian search settings and bounded results. No model-supplied source URL is
fetched. External research is labelled untrusted; only the approved brief supplies
business facts. Inputs reject obvious email/credential assignments; no customer,
quote, staff or session records are supplied to the model.

There are up to three editorial attempts. Before each paid call the database reserves
a conservative spend ceiling under daily/monthly/per-job limits. A replayed
reservation is treated as an uncertain spent attempt, not permission to repeat the
call. A provider call may finish just before a crash; exactly-once billing is not
claimed. Known usage is recorded without refunding uncertain spend. USD rates and
caps must be explicitly verified/configured for the chosen model/account.

CMS draft import and the job receipt commit under one database transaction with a
current job lease/cancellation check and workspace CAS. Deterministic import IDs
and digests additionally protect replay. Refreshes check page/block revisions and
dependency fingerprints; generated blocks are independent of existing shared ones.
Reference-derived refreshes preserve their actual template identity. Custom layouts
with repeated block types or additional required unsupported slots need manual
composition rather than duplicated generated sections.

## Configuration

Set these on the server/Netlify Functions environment. No secret belongs in a
NEXT_PUBLIC variable, committed configuration, prompt or client response.

| Variable | Purpose |
| --- | --- |
| ICE_CONTENT_AUTOMATION_ENABLED | Explicit true enables commissioning/processing; otherwise off. |
| OPENAI_API_KEY | Server-side OpenAI credential. |
| ICE_OPENAI_MODEL | Explicit selected model ID; no silent model default. |
| ICE_OPENAI_INPUT_USD_PER_MILLION | Verified current input-token rate for that model. |
| ICE_OPENAI_OUTPUT_USD_PER_MILLION | Verified current output-token rate. |
| ICE_AI_DAILY_CAP_USD | Positive daily reservation cap, UTC periods. |
| ICE_AI_MONTHLY_CAP_USD | Positive monthly reservation cap. |
| ICE_AI_JOB_CAP_USD | Positive per-job reservation ceiling. |
| ICE_AI_ATTEMPT_RESERVE_USD | Maximum allowed conservative ceiling for a text call. |
| ICE_CONTENT_RESEARCH_ENABLED | Explicit true enables optional Serper enrichment. |
| SERPER_API_KEY | Required only when research is enabled. |
| ICE_RESEARCH_ATTEMPT_RESERVE_USD | Verified per-query ceiling when research is enabled. |
| ICE_WORKER_ORIGIN | Exact HTTPS deployed site origin, no path/credentials. |
| ICE_CONTENT_WORKER_SECRET | At least 32 random characters for dispatcher/internal endpoint. |
| ICE_ANALYTICS_ENABLED | Explicit true enables optional consented measurement. |
| ICE_DEPLOYMENT_ENV | production for actual production, qa for isolated local QA; previews excluded. |
| ICE_ANALYTICS_RATE_SECRET | Independent random server secret for keyed counters and content stamps. |
| ICE_REPORTING_TIMEZONE | Defaults to Australia/Sydney; UTC event storage. |

Existing Supabase URL/server credential/storage variables remain necessary.
Configure per-attempt <= per-job <= daily <= monthly ceilings. The actual prompt
UTF-8 byte bound plus output-token ceiling must fit the configured attempt maximum.
Daily/monthly reservations only cover this feature, not other uses of the API account.

## Analytics definitions and privacy

Optional analytics defaults off. Consent choices expire after one year. Withdrawal
clears analytics identifiers, aborts current requests where possible and stops future
events. It does not undo events the server already accepted. Quote/staff cookies and
contact handling keep their existing separate purposes.

Views count genuine navigations; event IDs and navigation IDs prevent retry/duplicate
views. Estimated visitors use a one-year pseudonymous ID and sessions a sliding
30-minute ID. Signed rendered-revision stamps preserve attribution across separately
published shared-block changes. Targets use validated content IDs, not arbitrary
link text/URLs. API ingestion rejects additional fields, query strings and private
paths, requires same-origin consent and excludes staff/obvious automation.

Shared limits bound events per identity and per scope/minute. A short-lived keyed
network identity uses Netlify's connection-IP header when present; raw IPs are not
stored. Elsewhere browser identity is used. Telemetry is not fraud-proof conversion
evidence. Consent bias and insufficient samples are visible in reports.

CTA view rate is distinct view navigations with a quote/phone action divided by
measured views, not raw clicks/views. A phone click is not an answered call; quote
start/review is not a submitted enquiry. No accepted-lead event is emitted.

Raw events expire after 90 days; keyed ingestion counters after one hour. The initial
release queries raw range uniques accurately. Thirteen-month aggregate storage,
Search Console, automatic topic suggestions, richer comparison-period analysis and
larger-scale per-record CMS storage remain follow-ups. No absent aggregate history
or measured ranking data is implied. Revision results cap at 500, pages at 200 and
top destination pairs at 100 per selected report.

## Migrations, tests, activation and rollback

- pnpm migrate:content defaults to dry run. --apply installs additive private schema
  and queue/report functions, preserves existing source documents and records a
  private migration receipt. It does not enable either feature.
- Three migrations: content_automation_analytics, provision_private_content_queues,
  content_reporting_and_ingestion_limits (4 December 2026).
- pnpm test:content: draft import, conflicts, editorial gates, safe input, consent
  payload contract, signed stamps and DST/date metric tests.
- pnpm test:content-db: isolated real queue/RLS/grant/lease/budget/import/report tests.
- pnpm test:content-http: isolated real Supabase + local production server tests of
  auth/origin, private/public lifecycle, consent, sensitive-payload rejection and
  article-to-quote context. --browser retains disposable fixtures for browser QA;
  the private marker file releases them. No real articles are seeded by these tests.
- Existing admin/builder/database/Supabase/foundation/journey checks still apply.

Before activation: deploy and verify native function bundling/secret handling and
recovery, configure account/model prices and caps, finish the approved facts/sources
and Haider's review details, review privacy copy/retention and run five real articles
through human review. Local QA does not satisfy hosted recovery or real editorial
acceptance. Full Phase 3/4/6 acceptance remains open.

Rollback: turn generation/analytics flags off first; cancel pending jobs, then drain
or stop workers. Current leases/cancellation checks prevent late imports. Preserve
existing published pages and operational receipts. Do not roll back to stale local
CMS files or delete projection tables. Revoking old worker secrets disables old
dispatchers. Indexing, numeric pricing and CRM delivery remain separately gated.
