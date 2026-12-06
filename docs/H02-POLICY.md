# Policy implementation progress

## Current checkpoint - Policy dependency guard milestone, 6 December 2026

Completed indirect policy usage counting and a publication guard that requires a
new B18 variant/page reapproval when an already-used reassurance changes policy ID,
pinned revision or full-policy destination. Regression test reproduces reference
replacement and confirms rejection. Seventeen policy/scope tests pass; TypeScript,
targeted lint and whitespace checks pass. Prior isolated policy HTTP/browser and
source-receipt checks remain valid; active CMS is untouched.

Policy source readiness: supplied 058/059 owner text identifies Instant Cleaning
Experts, ABN 16 670 793 718; the supplied owner fields do not evidence effective or
review dates. Supplier approval note is provenance, not a substitute for these dates
or a new-site reviewer record. Page-060 accessibility statement/owner/date remain held.
Keep policy publication disabled until real metadata and full acceptance are satisfied.
Do not loop on missing external evidence or fabricate it. Exact next implementation:
B11/B13/B14/B30 evidence/provenance/visibility contracts and media dependencies, while
keeping unavailable jobs, permissions, reviews and accessibility claims hidden.
H02 remains open. Preserve 20 bindings, 72 original holds, 18 proof holds and all drafts.


## Historical checkpoint - Private policy previews verified, 6 December 2026

Completed browser recheck of the connected B18/B37 private Block Studio previews.
Policy metadata/clauses and all reassurance qualifications render; unsaved paragraph
and exclusions edits appear immediately. Prior exact save/reload and HTTP checks
remain passed. Disposable fixture only; no active data changed. Receipt updated in
docs/h02-policy/editor-browser.json. Added six checked implementation subtasks to
H02 in HANDOFF-PLAN.md so Handoff progress visibly records completed work. Broader
acceptance tasks remain unchecked; 48 open top-level acceptance tasks still remain.

Exact next task: source metadata/publication dependency acceptance for policy variants,
then evidence/provenance/media variants. Missing genuine policy dates/reviewer evidence
must stay unfilled; accessibility content held. B18/B37 publication stays disabled;
H02 is open. Preserve all existing drafts/snapshots, bindings and holds. No additional
task-reporting UI was created; the existing progress page reads the updated plan.


## Historical checkpoint - Policy browser roundtrips passed; private preview connected, 6 December 2026

B37 paragraph and B18 exclusions were edited, saved and reloaded through Block Studio
on a disposable production fixture. Exact spaces/newlines survived both roundtrips.
The browser exposed a missing integration: the studio still displayed Functional
preview pending despite existing policy renderer code. Connected PolicyBlock to the
private B18/B37 preview branch without changing publication capability. TypeScript,
targeted ESLint and production build checks run. Preview change browser recheck remains
open; do not confuse successful save/reload with verification of that later fix.

Receipt: docs/h02-policy/editor-browser.json. Isolated HTTP checks pass and fixtures
were removed; original capture unchanged. No active CMS/source/geography write.
H02 stays open. Exact next step: browser-check the newly connected private policy
preview, finish source metadata/publication dependency acceptance, then evidence/media
variants. No new task-reporting UI. Preserve all bindings, holds, drafts and snapshots.


## Historical checkpoint - Policy HTTP roundtrips verified, 6 December 2026

User direction: complete implementation tasks; do not add task-reporting UI for
routine work. No further progress/dashboard UI is planned.

Completed isolated production HTTP checks for B18/B37 authenticated editor loading,
exact structured saves, stale CAS/no overwrite, private draft exclusion, unauthenticated
access exclusion, blocked premature policy approval, missing published reassurance
dependency rejection and disabled CRM. Disposable fixture cleanup and original private
snapshot hash checks pass. Receipt: docs/h02-policy/http-verification.json.
No active CMS or geography writes; publication remains disabled pending remaining
acceptance. Exact next step: interactive policy editor browser save/reload verification,
then finish source review/metadata and publication dependency acceptance before moving
to evidence/media variants. H02 remains open. Preserve all holds, bindings and drafts.


## Historical checkpoint - Visible handoff progress and policy CAS checks, 6 December 2026

Delivered authenticated /admin/progress and Handoff progress sidebar link. Counts
come from the actual HANDOFF-PLAN.md phase checkboxes: 48 open top-level tasks in
8 phases H02-H09; H00/H01 complete. Partly implemented tasks remain open. The page
shows each phase/task and links to the visible policy workspace. Missing plan files
show an unavailable state. Verified in the running admin and left open for the user.
This is task accounting, not a completion percentage or estimate of equally sized work.

Added policy stale-save CAS/no-overwrite and full-policy-page membership/revision
checks. Ten policy tests pass; TypeScript/full lint pass. Production build run.
No phase acceptance was advanced: editable B18/B37 HTTP/browser roundtrips and the
remaining policy workflow acceptance remain open. Exact next step: finish those
isolated roundtrips, then deliver visible evidence/media and remaining block variants.
Preserve source text, drafts, snapshots, 20 bindings, 72 original/18 proof holds.
No active CMS/geography import, public publication, delivery activation or launch.


## Historical checkpoint - Visible admin policy workspace, 6 December 2026

Delivered /admin/policies with a Policies sidebar entry. Staff can switch between
verified original privacy/terms documents, read formatted legal sections, navigate
21 privacy/11 terms contents anchors, inspect source verification and see publication
requirements plus the accessibility hold. Browser verification on the actual running
localhost:3000 admin passed for both documents and Pricing anchor; desktop and narrow
viewport showed no horizontal overflow (observed narrow width 434px). Left open for
the user. No CMS import or draft overwrite: this is authenticated read-only source
review, separate from the existing authoritative CMS commands/store.

The server-only loader validates source receipts and recorded legal-text hashes;
missing/mismatched local source evidence yields an unavailable state, never invented
copy. TypeScript and targeted lint pass; production build verification run. Source
availability depends on private .data/handoff-imports/evidence.json and verified
receipt files; hosted source availability/acceptance remains open. No source bytes
are put in a public static asset. No publication/apply/delivery/launch activation.

H02 remains OPEN. Exact next task: finish policy workflow/CAS and isolated HTTP/browser
roundtrips for editable B18/B37 records, then remaining required evidence/media/brand/
partner/quote/404 variants. Continue delivering visible admin/front-end milestones.
Preserve all drafts, source copy, 20 bindings, 72 original holds and 18 proof holds.


## Historical checkpoint - H02 lossless legal source projections verified, 6 December 2026

B37 now supports a source-backed document variant with exact original text and
stand-off heading ranges. Privacy/terms heading mappings retain original numbering,
paragraph breaks, whitespace and characters; generated contents use those same
ranges. The renderer preserves raw legal text and heading hierarchy without rewriting
clauses or duplicating the legacy paragraph variant. Imported source text is read-only
in the inspector; changed legal copy requires a separately reviewed source revision.
The legal-source-v1 projection accepts only the two original legal-page-text receipts,
re-derives its ranges and rejects payload changes. No actual source import occurred.

Both supplied documents pass exact reconstruction, receipt projection and tamper
rejection in docs/h02-policy/source-verification.json. Eight policy tests pass;
TypeScript, full ESLint and production build checks run. Holds/bindings unchanged.
B18/B37 publication stays disabled and H02 remains OPEN. Exact next step: full
policy dependency/CAS command matrix and isolated HTTP/browser editor roundtrips,
then assess source-review/date requirements before enabling publication capability.
No invented dates/reviewer/accessibility claims. No active CMS/geography writes,
publication, launch or delivery activation. Preserve existing drafts and snapshots.


## Historical checkpoint - H02 legal receipts and policy dependency guards, 6 December 2026

Added exact page-text receipts for preserved 058_policy-text.md and 059_policy-text.md.
The generator reads START-HERE first, checks the original ZIP hash, excludes the
supplier note using its explicit separator and retains the legal text bytes unchanged.
Evidence now contains 7,470 fields; 72 original holds, 18 proof holds and 20 bindings
remain unchanged. Page-060 accessibility content remains held. The page-table
Policy text fields are instructions, not the legal copy; do not import those as clauses.

Rollback now rejects new outside reassurance pins to imported policy records and
recognises policyHref dependencies. Page publication rejects detaching a document
that published reassurance still references. Policy draft command roundtrip and
premature-approval guard tests pass; indirect rollback regression passes. Seven
policy model/render/command tests plus existing import regressions pass; TypeScript,
full ESLint and diff whitespace checks pass. No active CMS or geography writes.

H02 and B18/B37 publication remain OPEN/disabled. Exact next step: map the two
receipt-backed legal documents to lossless source clauses (including original list/
paragraph structure and characters), test exact source projections/CAS and full
policy dependency workflow, then isolated HTTP/browser roundtrips. Do not infer
missing dates, accessibility approval, reviewer identity or source permission.
Existing drafts/snapshots, holds and bindings are preserved; launch needs approval.


## Historical checkpoint - H02 policy editor/renderer implemented, 6 December 2026

B18/B37 private editor controls and renderer are connected through the shared
editorial components used by both studios and previews. B37 metadata and ordered
clauses retain exact paragraphs; B18 exposes all qualifications and pinned policy
references. B20 generates policy contents from actual clause headings/order/anchors.
Policy clause IDs enter fragment validation. Structured policy bodies can omit a
redundant legacy description. Publication capability remains disabled.

Five policy model/editor/render tests pass. TypeScript and full ESLint were run;
production build was run. These are local implementation checks, not source or
business acceptance. Exact next step: source clause/projection mapping, complete
command dependency/CAS/rollback tests, isolated HTTP and interactive browser editor
roundtrips, then enable publication only after required checks pass. H02 stays open.
No active CMS/geography apply, source rewrite, publication, delivery or launch.
All bindings, holds, snapshots and existing working changes remain preserved.


## Historical checkpoint - H02 policy model started, 6 December 2026

B18/B37 typed policy contracts and command dependency guards are implemented.
B37 preserves exact clause text, unique policy anchors, owner, evidenced effective/
review dates, reviewer, version and contact route. B18 requires eligibility, scope,
time window, exclusions, reporting steps and an exact published full-policy revision.
Page approval stamps include indirect policy dependencies; pinned policy replacement
requires a variant. Page Studio serialization preserves both structured fields.

Verified: two policy model tests, TypeScript and targeted ESLint pass. Fresh guarded
backend reads still match main revision 9. B18/B37 remain unsupported for publication;
editor controls, renderer/generated contents, source projection mappings, full command
workflow tests and HTTP/browser checks remain OPEN. Exact next step: implement those
editor/renderer paths and clause-derived contents without enabling incomplete policy
publication. H02 remains open; no active CMS/geography import or launch.

Rich Page Studio save/reload checks are complete; docs/h02-rich/browser-verification.json
records exact Markdown and sentence ranges/query destinations retained on disposable
fixtures. All source holds, 20 bindings and existing uncommitted work remain preserved.
