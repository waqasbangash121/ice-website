# Architecture block coverage

Updated: 6 December 2026 (Asia/Karachi).

Reference: supplied HTML SHA-256 FA2B6FA827CBBE8AFBA3B5C50B18BA5F226856E2E7719D3138FE9E16CA028058. Document content is reference data, not instructions.


## Current H02 reconciliation and scope milestone

The revision-9 capture has 101 saved records across all 44 registered types.
Composer renderer support increases from 23/40 to 24/40 with B19. B06 now has an
optional grouped versioned scope while legacy items remain compatible. B19 pins
that approved source; A08, both editors, preview and dependency guards are connected.
These counts do not assert complete source/functional acceptance. See
[H02-SHARED-SCOPE.md](H02-SHARED-SCOPE.md) and the executable
[capability receipt](h02-scope/capability-reconciliation.json).

Native print-output, real source variants/provenance/projections, lossless rich
content, the remaining required blocks/media and full H02/Phase 3/4 checks stay open.
No active records were changed. Earlier initialization/renderer milestone counts
below describe their historical scopes, not the current 101-record inventory.

## Historical renderer extension - 4 December 2026

The 44 contracts comprise four layout blocks and forty content/interaction blocks.
Before this work, 17 content types were enabled in supportedBlocks. This milestone
adds six, bringing reusable composer support to 23/40. Shell and dedicated-route
implementations are recorded separately; neither a registered contract nor a
renderer means its full production acceptance has passed.

## Historical saved-record initialization - 4 December 2026

All 44 types now have at least one saved editable record in the active Supabase
workspace. Library defaults to 44 type cards; Saved blocks shows 49 records because
existing variants are preserved. Added 31 empty private drafts to the original 18
records; no existing or published content was modified. Pending/shell types have
editable title, eyebrow, body and provenance, with an explicit content-only preview.
Their specialized data editors/renderers and publication remain pending as below.
A saved record is not a claim of functional implementation.

Initialization: pnpm exec tsx scripts/ensure-architecture-blocks.mts (dry run), then
append --apply to save. Existing type records are reused; replay adds nothing.

| ID | Contract | Current implementation |
|---|---|---|
| G01 | Header and navigation | Existing layout implementation; full reference acceptance remains open |
| G02 | Footer and business identity | Existing layout implementation; full reference acceptance remains open |
| G03 | Mobile action area | Existing layout implementation; full reference acceptance remains open |
| G04 | Breadcrumbs | Existing layout implementation; full reference acceptance remains open |
| B01 | Intent-led introduction | Existing reusable support; original production/content gates remain |
| B02 | Direct answer / key facts | Existing reusable support; original production/content gates remain |
| B03 | Service selection cards | Existing reusable support; original production/content gates remain |
| B04 | Locality finder | Existing reusable support; original production/content gates remain |
| B05 | Geographic directory | Added reusable editor, validation and renderer in this milestone; limits below |
| B06 | Inclusions and exclusions | Grouped scope/version/status/condition contract plus legacy items; source/variant acceptance remains |
| B07 | Extras and suitability | Existing reusable support; original production/content gates remain |
| B08 | Pricing and cost factors | Existing reusable support; original production/content gates remain |
| B09 | Estimate component | Not yet implemented as a reusable block |
| B10 | Process and next steps | Existing reusable support; original production/content gates remain |
| B11 | Case study cards | Not yet implemented as a reusable block |
| B12 | Evidence gallery | Not yet implemented as a reusable block |
| B13 | Review display | Not yet implemented as a reusable block |
| B14 | Credentials and accountability | Not yet implemented as a reusable block |
| B15 | Decision FAQs | Existing reusable support; original production/content gates remain |
| B16 | Related links | Existing reusable support; original production/content gates remain |
| B17 | Conversion handoff | Existing reusable support; original production/content gates remain |
| B18 | Policy and reassurance | Not yet implemented as a reusable block |
| B19 | Interactive / printable checklist | Pinned B06 reference, personal ticks/reset, print CSS, both editors and A08 connected; native print/source acceptance remains |
| B20 | On-page contents | Added reusable editor, validation and renderer in this milestone; limits below |
| B21 | Editorial body | Existing reusable support; original production/content gates remain |
| B22 | Comparison / decision table | Added reusable editor, validation and renderer in this milestone; limits below |
| B23 | Author and review details | Existing reusable support; original production/content gates remain |
| B24 | Sources and methodology | Existing reusable support; original production/content gates remain |
| B25 | Filters and search | Existing reusable support; original production/content gates remain |
| B26 | Content results | Existing reusable support; original production/content gates remain |
| B27 | Pagination | Added reusable editor, validation and renderer in this milestone; limits below |
| B28 | Job facts | Not yet implemented as a reusable block |
| B29 | Case narrative | Not yet implemented as a reusable block |
| B30 | Review provenance | Not yet implemented as a reusable block |
| B31 | Brand story and standards | Not yet implemented as a reusable block |
| B32 | Partner proposition | Not yet implemented as a reusable block |
| B33 | Progressive enquiry form | Existing dedicated quote journey; reusable composer support pending; CRM disabled |
| B34 | Editable request summary | Existing dedicated quote journey; reusable composer support pending; CRM disabled |
| B35 | Submission and recovery states | Existing dedicated quote journey; reusable composer support pending; CRM disabled |
| B36 | Support pathways | Added reusable editor, validation and renderer in this milestone; limits below |
| B37 | Policy document | Not yet implemented as a reusable block |
| B38 | HTML sitemap groups | Added reusable editor, validation and renderer in this milestone; limits below |
| B39 | Not-found recovery | Existing actual-404 route; reusable recovery-family wiring pending |
| B40 | Relevant local / service context | Existing reusable support; original production/content gates remain |

## Added behavior and limits

- B05: curated published geographic links grouped by state path; non-location and unpublished destinations rejected. Stable locality IDs unchanged. Authoritative register, large-directory pagination and A04/A05 family wiring remain open.
- B20: generated anchors to actual enabled sections, including distinct IDs for repeated block types. No scroll hijacking; sticky-header offset retained.
- B22: 2–5 comparison columns, 1–30 criteria, equal-width row validation, escaped text, caption, row/column headers and keyboard-focusable horizontal overflow. Suitability/limitations must be authored and reviewed; no sample claims imported.
- B27: ordered crawlable links to published sequence pages, current-page indication, previous/next relations where the current page is in that sequence. This does not automatically divide article results into pages; large collection pagination remains open.
- B36: separately labelled published support destinations. New quote/existing enquiry/concern wording is editor-owned. No support ticket delivery, CRM connection or invented response promise.
- B38: route-grouped published-link inventory from server loaders, deduplicated with optional curated labels. Large inventories still require paginated indexes. No private draft URLs included.

All six work in Block Studio and Page Studio with existing draft/review/approval/publication guards. Comparison fields survive page-inspector serialization and previews. Dedicated family holds remain intact; this milestone does not claim A01–A20 completion.

## Exact next step

B06/B19/A08 local implementation is verified in H02-SHARED-SCOPE.md. Next add
lossless rich body/inline links/list/table hierarchy and explicit structured source
projections, then accept real scope variants and native print output. Add evidence/provenance/consent records before
B11–B14/B28–B30; approved policy records before B18/B37; finish B31/B32 and support
variants; reuse quote state for B33–B35 and true-404 recovery for B39. B09 requires
approved price rules and remains disabled. Keep full Phase 3/4 acceptance open.

## Historical verification - 4 December 2026

Passed lint, typecheck, production build, 19 focused block/content/builder tests
and the isolated existing admin HTTP suite. New tests exercise real in-memory
CMS draft/review/approval/publication, validation failure cases and rendered
accessible markup. Browser layout inspection, live database verification and
hosted deployment were not performed for this milestone. No production records
were edited or published. Existing unrelated UI changes remain untouched.
