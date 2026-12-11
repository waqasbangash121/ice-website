# H06 page rollout

## Release evidence follow-up · 11 December 2026 Sydney

A local PostgreSQL 17 rehearsal rebuilt the page 013 candidate from the verified revision-23 production scope and original source receipts. It restored the previous public HTML byte for byte, including 12 eligible service links. It refused stale revisions and outside dependency changes and preserved the previous state after a forced failure. The recorded scope includes one page, one layout and eight draft blocks.

All 13 mapped images passed source hashes, normal CMS image normalization, attachment and private rendering. The archived hero caption describes a kitchen caddy. The corresponding file shows a cleaner using a handheld squeegee on white bathroom tiles. The private review receipt retains the original and proposed corrected description. Record source permission, illustrative classification where applicable and hosted media checks before public use. The actual production drafts and assets were untouched by this rehearsal.

The sitemap has an independently supported A19 layout at `/sitemap/`, with the B38 slot enabled. Legal A19 pages still require their own B37 document and source metadata. The sitemap's draft copy and the unpublished contact destination remain part of page 061 review.

## Owner decision on rectification timing

The owner directed the updated end-of-lease process on 11 December 2026 Sydney time. Report within 24 hours of service completion. Resolve eligible requests within 72 hours of receiving the report. Production revision 23 verified the corresponding draft changes across 68 H06 records. Existing scope, formal inspection evidence, vacancy and re-clean conditions remain. The original archive and legal Terms are preserved. [Versioned decision](../source-data/handoff/2026-12-11/rectification-timing.json)

## Source check for the 24-hour and 72-hour wording

The original `1-pages/059_policy-text.md` requires written complaints within 24 hours of service and damage claims within 24 hours of completion. The original `1-pages/056_services_end-of-lease-cleaning_rectification.md` says “Deadline: report within 72 hours” and repeats the deadline in the report steps. It describes eligibility and evidence for a re-clean. It gives no deadline for completing the re-clean.

The report after 24 hours and before 72 hours can fall under both texts. The supplied copy gives no precedence, no explicit exception for eligible end-of-lease rectification in the general complaints clause, and no start point for the 72-hour clock. The general complaints and end-of-lease workflows also give different email addresses. Preserve the wording during review and keep the public cross-policy interpretation held.

## 11 December 2026 Sydney · verified production private drafts

Production Supabase workspace `main` reached revision `14` after all five source-bound H06 draft batches. Independent production reads matched each planned workspace revision and its page, block, layout, placement, slot and history projections. The table counts page drafts saved, including updates to existing pages, and newly created draft blocks and layouts.

| Pages | Production revision | Page drafts | New blocks | New layouts |
|---|---:|---:|---:|---:|
| 001–017 | 9 → 10 | 17 | 168 | 3 |
| 018–036 | 10 → 11 | 19 | 194 | 2 |
| 037–048 | 11 → 12 | 12 | 98 | 9 |
| 049–057 | 12 → 13 | 9 | 56 | 8 |
| 058–061 | 13 → 14 | 4 | 16 | 2 |
| **Total** | | **61** | **532** | **24** |

The batches retained nine existing page IDs and created 52 new pages as private drafts. Production read-back at revision `14` counted 73 page records, 633 block records, 44 layout records, 752 page placement projections, 510 layout slot projections and 733 history rows. All five draft receipts are present. Existing published snapshots, service dependencies and geographic records were preserved. The rollout retained the 20 bindings and 90 source holds. There were zero source, identity or version conflicts in the verified batches.

An earlier automatic approval review stopped wave 037–048 at revision `11` while the original no-import instruction still applied. The owner subsequently authorized the remaining 25 private drafts. Each resumed wave used a freshly verified project-bound, owner-only scoped backup and an exact source plan. The connector transaction verified the locked revision and dependency fingerprint, applied the draft changes through the CMS workspace document and checked its projections before committing. A disposable PostgreSQL 17 rehearsal had already verified stale-revision refusal and atomic rollback after a forced post-projection failure. Private backup and read-back receipts are retained separately from Git.

## H06 publication rehearsal and release gates

The publication sweep started with a verified copy of production revision `11` and replayed the final three waves locally. The layout guard now compares slot structure independently of JSONB object-key order while preserving array order and structural-change protections. After verifying that fix, the sweep exercised normal CMS review, approval and publication commands for all 61 exact candidates. Only page 013, the Services Directory at `/services/`, completed the command sequence. A focused local render showed exactly one H1, 12 linked service routes and no held or AI-generated copy. Page 013 still carries 13 held media mapping rows. No H06 page cleared both the command sequence and media gate in the rehearsal.

The integrated private browser fixture passed the 001 → 056 → 039 and 056 → 057 journeys. The checklist retains all 19 tasks and a three-page A4 print. Its public route still requires an eligible B06 scope revision and evidenced effective date. The private reporting review shows six supplied reasons and two separately labelled AI-generated suggestions. It sends no report. The 24-hour legal and 72-hour rectification wording remain held for policy reconciliation.

For the next release rehearsal, resolve the 13 page 013 media dispositions with evidence, then rerun the exact directory, service links and public output checks on a compatible host running the verified build. Rehearse public rollback and verify anonymous rendering and indexing controls on that host before any authorized publication. The remaining pages still need their individual source, layout, link, geography, policy or media gates resolved. This checkpoint completes the private draft upload. H06 publication and hosted acceptance remain open, and production content publication, deployment, indexing activation and live lead activation did not occur.

## 9 December 2026 · local preparation

Local preparation began at `a01c34102480c93fa2ca8866d802888cafa6013c` on main. The original ZIP and separate tool brief match their committed manifest. All seven file hashes recorded in H03 acceptance match. The versioned pricing artifact is reused without further reference API calls. The 20 existing record bindings, all 72 original field instructions and the 18 derived proof holds are preserved.

The outputs below come from the original ZIP, the repository receipts and disposable CMS commands. The historical private CMS snapshot is absent from the checkout. The disposable rehearsal uses the project's local seed and documented historical identity metadata. Its record versions, media identifiers and publication flags cannot identify current staging records.

## Rebuild the local packets

From the checkout with its frozen dependencies installed, run the following commands in order. Source bytes, prepared drafts, review media and local workspaces are private artifacts under `.data/`.

```sh
python3 scripts/build-handoff-import-evidence.py
python3 scripts/h06-navigation.py
python3 scripts/h06-prepare-media.py
node --import tsx scripts/h06-layouts.mts
node --import tsx scripts/h06-first-wave.mts
python3 scripts/h06-first-wave-render.py
node --import tsx scripts/h06-city-rollout.mts
node --import tsx scripts/h06-editorial.mts
node --import tsx scripts/h06-final-rollout.mts
python3 scripts/h06-final-render.py
python3 scripts/h06-rollout-summary.py
node --import tsx scripts/h06-browser-fixture.mts
```

The [page-by-page reconciliation](h06/rollout.json) identifies each layout, source row count, draft block count, media holds, remaining slot gaps, missing breadcrumb destinations and template-level restrictions. A missing slot may represent an intentional hold. A prepared block may still require a source review or publication dependency. A successful draft save is distinct from approval of that page.

| Pages | Prepared work | Evidence |
|---|---|---|
| 001–017 | Service, directory and pricing content, including existing pilot page IDs. Normal draft commands, initial server-rendered copy and mapped links checked. | `scripts/h06-first-wave.mts`, `scripts/h06-first-wave-render.py` |
| 018–036 | Canonical city/service compositions, existing Sydney geography bindings and the four original Sydney helper labels pointing to `/locations/#block-b04`. | [City receipts](h06/cities.json), [regional draft identities](h06/region-service-drafts.md) |
| 037–048 | Home, Locations, checklists, listings and article compositions, including the position of lists within the supplied editorial sections. | [Editorial receipts](h06/editorial.json) |
| 049–061 | Organisation, quote, support and legal compositions, including exact companion-file policy bodies. Blank, unapproved and omitted material retains its source disposition. | [Final-wave receipts](h06/final-rollout.json), [render checks](h06/final-render.json) |

## Verified local checkpoint

Starting with an empty private data directory in a second checkout, the preparation scripts reproduced the five page reconciliation and render reports byte for byte. Together the four waves inventory 4,918 source copy rows and prepare 532 block operations across 24 layouts. All 61 candidates saved as drafts through the CMS commands.

The combined test run passed all 161 tests, including the builder suite. The four isolated quote API cases and the admin smoke check also passed. TypeScript and ESLint passed. The Next.js 16.4.6 production build completed with 53 routes.

Chromium checked all 61 authenticated previews at desktop and mobile widths on the local production build. All 122 checks passed, including heading order, indexing directives and overflow checks. The Sydney helper journey reached the Locations checker and returned a result. Source media still require attachment and visual review in staging. See the [browser verification and replay steps](h06/browser.md) and [measured results](h06/browser.json).

## Content and release dependencies

- **Navigation.** The original page inventory and technical notes determine source destinations and breadcrumbs. Menu selection/order are implementation choices recorded in the [navigation handoff](h06/navigation.md). Ten city pages (027–036) name a parent hub without a corresponding supplied destination. Verify the intended eligible destinations before wiring those links.
- **Geography.** Fifteen regional service pages can be saved privately with their source-backed service and route. Approval still requires verified geographic relationships. A postcode or city name alone cannot create a locality identifier.
- **Media and proof.** All 43 original WebPs were recovered by file hash. Of 143 mapping rows, 137 are held and six require no image. Six case-study mappings are private leads only. Current staging asset IDs, permissions, attachments and visual crop checks must be reconciled against the real CMS.
- **Pricing.** Existing end-of-lease estimator verification applies to its versioned rules. B08 includes additional fixed or comparative prices on 014, 016 and 017. Approval of those figures is a separate provenance check. Preserve the supplied draft copy.
- **Review and publication.** Route targets, eligible dependencies, required blocks, proof permissions, reviewer access and actual staging rendering still apply. Preserve source instructions privately and keep them out of visitor content. Read the remaining per-page restrictions in the reconciliation before submitting a page for review.

## Historical production preflight and page 001 review

A fresh read-only `main` backup and a separate scope freshness check matched production revision `9`. The first wave passed 17 source-bound preflights for 168 draft block creations. In-memory replays and reverse-order scoped rollback preserved the original records and published snapshots. Private receipts live under `.data/h06/preflight/`.

The page-001 candidate used the existing `lease-national` record, its current service binding, and one proposed layout. Its B11 and B13 placements remain disabled and all five media rows are held. The retained B18 link targets `/services/end-of-lease-cleaning/rectification/` (page 056), which is still ineligible for public links. The exact page waits for that dependency and normal layout, block and media review. The shell draft also depends on the eligibility of eight currently unavailable destinations.

## Reporting and policy preflight

Page 056 routes the supplied actions to the page 057 reporting preview, the page 039 checklist and the exact phone and email destinations. Its B18 Conditions link remains the checklist URL. The 72-hour start and furnished-rental conditions remain held, and the 24-hour legal wording stays intact under D05.

Page 057 now renders both source jumps to one `#report-form` in authenticated preview. It accepts the six exact supplied reason labels and checks optional images against the 20 MB limit locally. The browser preview sends no data and displays disabled delivery. The complete reason list, approved delivery and public A18 destination checks are still open. Page 054's source explicitly omits its old form even though an FAQ references one, so no contact workflow was inferred.

Ordered composition rehearsal saved 001–017 against a private copy of revision `9`. It preserved both existing bound pages and all published records while creating 15 local draft pages, three local source layouts and 168 local block drafts. Review for page 001 still requires the eligible page 056 URL. Pages 002–017 enter draft review and still require layout and block approval. The 12 first-wave B06 scopes need evidenced effective dates, several B08 currency fields remain held, and the authored pricing routes and checklists still require eligible destinations.

The same rehearsal continued through 018–036, 037–048, 049–057 and 058–061. It saved all 44 later drafts without identity or command conflicts, preserving seven more recorded page IDs, and prepared 364 draft blocks and 21 layouts. The verified backup has no region or membership rows, so the 15 regional review gates and ten unresolved breadcrumb parents remain. The final Next.js build and all 122 authenticated viewport checks passed. This verification exercised disposable data only.

The ledger reports enabled draft-only slots on 22 pages and five enabled unbound slots across 049 and 050. Eighteen pages have template approval issues. Pages 027–036 retain their unresolved breadcrumb parent holds. These findings govern release readiness alongside the per-page source and media receipts.

The [backup and operator guide](h06/backup.md) describes the first-wave draft apply and rollback guards. Keep the live site non-indexable and real lead submission disabled throughout the rollout.
