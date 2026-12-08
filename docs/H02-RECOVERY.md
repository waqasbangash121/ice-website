# B39 not-found recovery and site search

## Current checkpoint — B39 consent-aware analytics verified locally, 8 December 2026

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

Implementation boundaries:

- src/lib/blocks/recovery.ts owns the data-only B39 contract and published system selector.
- src/components/admin/recovery-fields.tsx is shared by the existing studios; recovery
  fields serialize through BlockContent and Page Studio. Block Studio uses a sandboxed
  srcDoc preview; forms/scripts cannot navigate or access visitor drafts from it.
- src/lib/site-search.ts indexes published page titles/descriptions and public service
  names/summaries. It does not index full bodies, evidence, receipts or drafts. Results
  are capped at 50; queries at 120 characters. Canonical ownership collisions are omitted.
- src/lib/recovery-html.ts escapes every content/query/destination insertion and uses
  a normal GET search form. It does not log query strings or add an analytics store.
- src/proxy.ts owns pre-stream 404 status and /search/ responses. Static brand/images,
  framework assets and private/API endpoints retain their handlers. Missing .html/.pdf
  addresses use recovery. Existing Next not-found fallback also includes a search form.
- Source-verified code defaults are local implementation, not an active CMS import or
  a published B39 record. Only a unique published /404 composition with an enabled,
  published B39 can override them; unplaced blocks/private drafts cannot do so.
- The existing public renderer/approval capability list still excludes B39. Consent-aware
  analytics is locally verified below; real-browser and hosted acceptance remain OPEN.
  No Supabase schema/storage changes.

## Consent-aware analytics implementation boundary

- Recovery analytics uses the existing content_view event, per-requested-path hashed
  content identity and not-found family. Existing ingest/report RPCs, rate limits,
  navigation/event uniqueness and 90-day retention are unchanged; no SQL is added.
- The proxy issues not-found-purpose stamps only on eligible true-404 GET responses.
  Signing uses the existing server secret and includes pathname, recovery revision,
  storage scope, deployment environment and issue time. Ordinary content stamps
  cannot grant access to missing-path analytics; recovery stamps cannot attribute
  quote events or unrelated target/source paths.
- /api/content-analytics/recovery serves plain first-party JS only when collection is
  enabled. The script uses the existing ice-analytics-choice-v1 value and cookie IDs;
  denied, expired, unavailable-storage and staff states create no identifiers/events.
- Bounded public-looking pathname values can retain legacy extensions, uppercase
  letters and trailing slash. Queries, fragments, encoded identifiers, dotfiles and
  private endpoint paths are excluded. Those URLs still receive recovery responses.
- Production HTTP checks execute the actual served JS in a VM and verify the existing
  RPC transport contract with external fetches blocked. The RPC stub is not a claim
  that database deduplication/rate limits or hosted deployment were newly accepted.
- Real browser recovery/search/editor/mobile/consent checks remain open. No active
  analytics flag, backend record, consent preference or environment file was changed.
