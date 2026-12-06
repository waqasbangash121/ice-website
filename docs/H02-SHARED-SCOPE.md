# H02 shared scope/checklist milestone

6 December 2026. H02 is in progress. Capability reconciliation and the local
B06/B19/A08 implementation milestone are verified; the whole phase is not complete.

## Model and publication

B06 retains its legacy flat items and can additionally hold a schema-1 grouped scope:
service ID, source version, genuine effective date, optional published policy link,
conditions, groups and stable task IDs. Each task stores exact text, one or more
explicit included/extra/not-included/assessed statuses and an optional condition.
New scope text is validated without trimming or truncation. No date, business scope,
price, locality membership or approval is inferred from the supplied copy.

B19 stores a B06 ID and exact published revision plus editable print/reset labels
and the personal-note wording. It does not duplicate tasks. Review/publication
requires the exact approved source, and structured scopes require a published
service. Page approval requires matching service context. Scope revisions enter
B19 and page approval dependency stamps; indirect scope usage is counted in the CMS.
A published checklist pins its source. Changed published scope requires a new B06
variant, a new B19 variant when published pages use it, and page reapproval. A draft
can refer to an incomplete source, but that is not publication eligibility.

The existing CompositionStore/commands/ice_documents JSON authority remains in use.
No new store, database table, schema migration, projection write or geography model
was introduced. The reserved ice_service_scopes table was not populated as a second
authority. Existing B06 records and all live drafts/snapshots remain unchanged.

## Editing, preview and screen/print

Both Block Studio and Page Studio expose grouped tasks/statuses/conditions and the
approved scope selector. Structured fields survive page-inspector serialization and
API saves. Stale draft references offer an explicit current-revision refresh rather
than silently rebinding. Unsaved B19 description/label preview preserves empty text.
A08 is selectable with a service context and uses its required block order; the
unsupported conditional B18 remains disabled pending its own implementation.

The shared renderer shows all statuses and exclusions without collapsed sections,
uses unique group/task anchors, and supports optional personal checkboxes/reset.
Ticks stay in browser component state and do not alter scope, quotes or bookings.
The Print button calls the browser print function on the same document; print CSS
retains text status labels, conditions, effective date and personal-note wording,
and hides controls/site chrome. No separately indexable print page was created.
Native print-dialog/paper/PDF output has not been inspected and remains an explicit
acceptance check; the print data/CSS contract is implemented, not full print-output QA.

## Verification

- 42 related scope/block/import/content/settings/media tests, TypeScript, full ESLint
  and production build pass. Tests cover incomplete drafts, exact task text, invalid
  dates/statuses/IDs, unpublished service/source rejection, scope pinning, cross-service
  pages, indirect revision stamps and rendered/editor contracts.
- [HTTP verification](h02-scope/http-verification.json) exercises A08 public content,
  canonical print-query spelling, both studios, actual save/review/approve/publish
  guards, draft/public isolation, saved private preview and disabled CRM delivery.
- [Browser verification](h02-scope/browser-verification.json) records desktop 1280px
  and mobile 390px screenshots, ticks/reset/group links, no horizontal overflow,
  both studios' unsaved label previews and draft saves, public content retention,
  and the corrected empty-description preview. Only synthetic local data was saved.
- [Route regression](h02-scope/route-regression.json) retains all H01 route/privacy
  checks: 35 public contexts, 240 missing 404s, 215 anchors, 11 quote contexts and
  14 media checks. Historical redirects remain H08 work.
- [Capability reconciliation](h02-scope/capability-reconciliation.json) separates
  44 registered/saved types and 101 captured records from 24/40 composer renderers
  (previously 23), 4,918 source fields and 72 original holds. Renderer availability
  is not full functional/source acceptance.

Fresh before/after GET-only checks match main revision 9, services and geography.
The bootstrap read also refreshed the earlier H01 freshness timestamp with identical
source hashes; H01 HTTP/backup/source artifacts remain intact. All subsequent H02
checks use their own receipt directory. No active CMS/database/geography/storage
write, content import, publication, deployment, commit/push or delivery activation.
All 20 tracker bindings, 72 original holds and 18 proof holds remain. Proposed
coverage IDs remain proposals; no region identity was inferred. Staging stays
non-indexable, CRM stays disabled and launch needs explicit approval.

## Remaining H02 work and exact next step

Next implement the lossless rich-body/inline-link/list/table contract and explicit
source projections for new structured metadata/classifications, before private
source pilot import. Source task/status mapping, genuine effective/version provenance,
source variants and native print-output checks remain to be accepted on real copy.
Then complete required policy/evidence/brand/partner/quote/404 variants and media
mapping/editor/rendering support. Do not mark H02 or original Phase 3/4 complete.
Every future active apply requires a fresh scope/revision backup and normal review.
