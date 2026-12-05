# H00.3 actual CMS and route inventory

Captured 05 December 2026, 20:50:32 PKT, from the locally configured Supabase backend, workspace `main`,
document revision **9**. H00.3 complete; H00.4/H00.5 and overall H00 remain open.
This is a point-in-time read-only inventory, not a deployment, import or approval.

## Actual persisted state

| Collection | Stored records | Effective published snapshots | Private/unpublished records |
|---|---:|---:|---:|
| Pages | 21 | 21 | 0 |
| Blocks | 101 | 70 | 31 |
| Custom templates | 20 | 19 | 1 |
| Services | 12 | 12 | 0 |

All 44 block types have a stored record. The 31 unpublished blocks remain private
and unreferenced; the unpublished custom template is `intent-led-introduction`,
version 1. Retain these records, even though their draft and placeholder published
objects happen to match. A zero published revision is not a public snapshot.
None of the 21 page records is an individual article: there are **zero saved guide
or blog articles**. Listing shells are not migrated editorial bodies.

No captured draft object differs from its stored published object. This does not
mean private starters/template work can be discarded. Source/history/version hashes
record their actual state without publishing them. The source workspace and all
main-workspace page/block/template projections match; each identity-matched service
source and projection also matches, including document revisions. No source row,
public snapshot, draft, history, template, service or stable ID was modified.

The 1,000-block guard currently leaves **899 slots** before the cap. A naive
six-independent-required-blocks-per-post import would add 1,200 records, giving
1,301 with current records, before further page migration. D12 requires measured
capacity/import design; deleting private work or bypassing the cap is not a solution.

## Persisted source versus loader compatibility

The raw workspace is schema 2. Running the current services-directory, location
and editorial-listing compatibility chain on a clone yields the same 21 pages,
101 blocks and 20 templates, with **no added records**. Existing records and shell
settings were asserted equal before/after that in-memory calculation. All 12
catalogue services use actual persisted published snapshots; none uses the legacy
code-seed fallback in this capture. Other identity-mismatched service document rows
are excluded from the normal catalogue; excluded count is in capture.json.

**Site settings are not saved in the workspace.** The shell currently obtains
`defaultSiteSettings` through `settingsRecord`, which synthesizes a published-looking
bootstrap with version 0 and published revision 1. That is not a saved setting or
an owner approval. It currently supplies the correct full business name and phone,
but its default navigation/footer still need the handoff reconciliation. The
separate `ice_business_settings` row is a draft seed; it does not own the current
public shell. Do not mistake it for a saved `siteSettings` revision.

Geography is exactly one NSW state, no regions, one locality, one postcode relation
and no locality-region relations. The locality is **`planning-sydney-nsw`**, name
Sydney, slug `sydney`, `register_status=planning`; postcode **2000** is an attribute.
Two pages reference that ID: `locations-sydney` and `lease-sydney`. Nothing here
verifies a sourced national register or authorizes replacing this ID with a postcode,
renaming it into a region, inventing region relationships or expanding coverage.
H01/H04 must reconcile the supplied national data and the required region routes.

## Route ownership and source correspondences

There are 12 public App Router page files, including the catch-all and service-guide
pattern, and 33 code-eligible current routes: 21 composed pages, 11 additional
catalogue service routes (end-of-lease overlaps its composition), and the code-owned
quote route. These are **code plus snapshot eligibility**, not 33 hosted HTTP checks.

Explicit homepage/services/location/blog/guide routes load published compositions.
The two end-of-lease routes load fixed page IDs `lease-national` / `lease-sydney`.
The catch-all first resolves a published page by path, then a published service
catalogue fallback. `/guides/[service]` resolves listing compositions. Quote shell,
steps and metadata are code-owned; a service record is not a composed page.
Fixed-ID `getPublishedPage` reads the stored published object without the same
published-revision check as path lookup, and Proxy bypasses known paths. Both
existing lease pages currently have positive revisions; future route/publication
changes must preserve private-content exclusion and verify these explicit gates.

| Supplied inventory | Exact path after slash-only comparison | Alias candidate requiring review | No matching record in capture |
|---|---:|---:|---:|
| 61 pages | 17 | 4 | 40 |
| 200 posts | 0 | 0 | 200 |

Slash normalization is only a correlation technique. The current app uses no-trailing-
slash paths; no canonical convention, redirect or internal link has been changed.
Sixteen of the exact page matches bind to a page/service identity; the seventeenth,
quote, remains code-owned and has no CMS page record. Unmatched supplied paths are
not asserted to return a particular HTTP status on a host that was not queried.

| Supplied target | Existing candidate | Preserve/review |
|---|---|---|
| `/services/tile-and-grout-cleaning/` | `/services/tile-grout-cleaning` | Service `tile-grout-cleaning` |
| `/services/disinfection-and-sanitisation/` | `/services/disinfection-sanitisation` | Service `disinfection-sanitisation` |
| `/locations/nsw/regions/sydney/` | `/locations/nsw/suburbs/sydney` | Page `locations-sydney`; planning locality ID |
| `/locations/nsw/regions/sydney/end-of-lease-cleaning/` | `/locations/nsw/suburbs/sydney/end-of-lease-cleaning` | Page `lease-sydney`; same planning locality ID |

These four are correspondence candidates, not implemented aliases, approved route
bindings or a claim that locality and region identities are interchangeable. Tracker
CMS binding remains empty for them until H00.4/H01 reconciliation.

Quote entry recognizes `service`, `area` and `from`; area acceptance currently only
allows the existing Sydney label. Its review/recovery steps are client state, not
separate page routes. `/api/quote-submit` remains a code-owned POST that returns 503
with delivery disabled. No leads were read or sent. No dedicated print route or
XML sitemap generator/asset exists in this checkout. B19/print and sitemap/search
work remain open. Fragment anchors require their own H00.4/H07 checks.

Static root metadata still has noindex/nofollow and robots.ts disallows `/`. These
files were not changed. Hosted environment, redirect and indexing behavior were not
queried, and explicit launch approval is still required.

## Evidence, privacy and reproducibility

[scripts/inventory-handoff.mts](../scripts/inventory-handoff.mts) uses the installed
client with a transport guard that accepts only GET to an allowlist of content/
geography tables on the configured database origin. It refuses other methods,
RPCs, auth/lead namespaces, other workspaces, test scopes and local-loader overrides.
Each paginated table read uses stable ordering, 500-row ranges and an exact count.
Both completed captures made 21 GET requests each; no write-capable request occurred.
The final script passed focused lint and TypeScript typecheck before its final run.

The main workspace, identity-matched services and all captured geography/seed rows
were re-read and matched before/after hashes. This bounds the observation window;
it does not lock writers or promise that later edits cannot happen. Source/projection
equality passed. No RLS/schema/grant changes, migration, upload, provider call,
auth/session/quote/lead/analytics read, CRM activation or deployment occurred.

Full CMS source content is preserved only at the ignored private snapshot path in
[capture.json](handoff-inventory/capture.json), with a file hash. Its directory is
0700 and snapshot 0600; Git ignores it. It is a read-only capture receipt, not a
proven rollback/restore mechanism. Tracked records contain allowlisted identities,
versions/statuses, relationship keys, hashes and public shell/geography values;
they omit raw draft copy, author/owner/history text, source text and credentials.
No Supabase URL/key or private connection string appears in the evidence.

| Artifact | Evidence |
|---|---|
| [capture.json](handoff-inventory/capture.json) | Observation window, workspace revision, GET-only receipt, before/after hashes, counts, projection equality and private capture file/hash |
| [persisted-records.json](handoff-inventory/persisted-records.json) | Every saved page/block/template: IDs, versions, publication flags, source/history/snapshot/dependency hashes and page placements |
| [effective-records.json](handoff-inventory/effective-records.json) | Loader-derived counterpart with explicit persisted/compatibility flags |
| [services.json](handoff-inventory/services.json) | All 12 service IDs/slugs/revisions/statuses, draft/public hashes and catalogue fallback provenance |
| [site-settings.json](handoff-inventory/site-settings.json) | Explicit unsaved bootstrap versus saved settings, shell hashes and public navigation |
| [geography.json](handoff-inventory/geography.json) | Complete paginated state/region/locality/postcode/relation and seeded-business inventory |
| [block-usage.json](handoff-inventory/block-usage.json) | All 101 blocks and draft/published page relationships |
| [app-route-files.json](handoff-inventory/app-route-files.json) | Route/layout/convention file inventory, patterns, ownership, method/fixed-ID evidence and hashes |
| [public-route-eligibility.json](handoff-inventory/public-route-eligibility.json) | All 33 current code-eligible paths and their actual owners; HTTP verification false |
| [source-route-correspondence.csv](handoff-inventory/source-route-correspondence.csv) | All 261 supplied URLs, exact/alias/no-record classification and namespaced record bindings only where definite |
| [route-summary.json](handoff-inventory/route-summary.json) | Counts, publication distinctions, query/print/sitemap/indexing limitations |
| [code-baseline.json](handoff-inventory/code-baseline.json), [route-code-baseline.json](handoff-inventory/route-code-baseline.json) | Capture and route-mapping implementation fingerprints |

Rerun `python3 scripts/map-handoff-inventory.py` offline to regenerate route evidence
from the sanitized captured state. All 13 evidence files remained byte-identical
after offline replay; independent private/source/record hashes and code fingerprints
passed. All 261 tracker rows, 16 definite typed bindings, original source identities,
72 exact hold strings, relative documentation links and git diff --check passed.
Tracker page:/service: values are typed references to existing IDs, not renamed or
newly created records. Re-running the TypeScript inventory performs a
new live read and writes a new private receipt; it is unnecessary merely to inspect
this checkpoint. Neither script imports handoff source into the CMS.

The inventory follows the existing repository storage model; Supabase's
[select reference](https://supabase.com/docs/reference/javascript/select) and
[changelog](https://supabase.com/changelog.md) were consulted for the read-only client
usage. No SDK, API or schema upgrade was made.

## Exact next task

**H00.4:** join every supplied page field, button/link, sentence-link, image mapping,
policy-body reference and blog body/link to the captured existing records and actual
editor/renderer slots. Use the ignored private snapshot for exact-copy comparison,
verifying its receipt hash first; do not export raw existing drafts into tracked
reports. Produce conflict/collision, truncation/format, missing-slot/input and
intent/route reports, preserving all existing IDs and private drafts. Resolve the
four alias candidates explicitly and include actual 101-block capacity and unsaved
shell provenance. H00.5 then records every decision/hold disposition before import.
If the workspace revision or source hashes have changed since capture, refresh the
inventory before an apply plan. No import or application change is part of H00.3.
