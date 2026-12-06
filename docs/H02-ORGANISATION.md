# Brand and partner implementation

## Current checkpoint - B31/B32 HTTP/browser roundtrips verified, 6 December 2026

Completed disposable production HTTP workflow checks for exact brand paragraphs,
standards/inline links and partner criteria/enquiry-email subjects. Stale CAS and a
third partner criterion are rejected; separate review save works but premature
publication remains rejected. Public/auth draft isolation and CRM-disabled checks pass.
Browser verification confirms private previews, exact standard whitespace/newlines and
criterion whitespace after save/reload, cleared reviewer after content change, canonical
inline href and preserved mailto subject. No third criterion control or content appears.

Receipts: docs/h02-organisation/http-verification.json and editor-browser.json.
TypeScript, targeted lint and diff checks pass. Existing full 83-test/build acceptance
remains the regression baseline. No active CMS/geography writes or source import;
all temporary fixture data removed, original capture unchanged. Publication capabilities
stay disabled pending broader H02/source acceptance; supplied brand claims are not
independently verified by synthetic editor tests. Partner third-slot hold remains.

Exact next implementation: B33-B35 quote-entry/summary/recovery variants using existing
quote draft state and disabled CRM delivery, then B39 true-404 recovery and remaining
media variants. H02 OPEN; preserve existing drafts/snapshots, 20 bindings, 72 original
holds and 18 proof holds. Completed verification subtask ticked in handoff plan.


## Historical checkpoint - Brand/partner source links and review guards verified, 6 December 2026

Resumed with user approval. verify-organisation-source.mts passed exact supplied
brand paragraph and inline anchor/href receipts for pages 037/051/052; no CMS import.
Twelve organisation/rich tests pass; full suite passes 83 tests. TypeScript and targeted
lint pass; production build and whitespace checks run. Previous automatic approval
timeout no longer blocks verification. Receipt: docs/h02-organisation/source-verification.json.

B31/B32 inline spans render in place in the dedicated paragraph/standard/partner
fields; unchanged raw copy is retained. Authoritative create/copy/content/link changes
clear prior source reviewer/date. Subsequent separate review save remains possible.
Completed implementation subtask is ticked in the handoff plan. Publication still disabled;
source claims and the third partner criterion hold were not approved or changed.
Exact next task: isolated B31/B32 workflow/HTTP/browser roundtrips, then remaining quote/
404/media variants. H02 stays open. Preserve all drafts, snapshots, source originals,
20 bindings, 72 original holds and 18 proof holds. No active CMS/geography apply.


## Historical checkpoint - Brand/partner links and server review guards implemented; verification pending, 6 December 2026

Added exact inline spans for brand paragraphs/standard titles/explanations and partner
proposition/criteria/next steps. Shared rich-link editor exposes the new fields;
OrganisationBlock renders links in place without rewriting copy. Authoritative
commands clear brand/partner reviewer/date on create/copy/content/source/link changes;
subsequent separate review metadata save remains possible. Removed duplicate evidence
invalidation call in the copy branch. No publication capability enabled.

Earlier core changes passed TypeScript and 10 organisation/rich tests. Added two new
link/command regressions and verify-organisation-source.mts for exact paragraph/link
receipts on pages 037/051/052. The final new checks were NOT run: automatic permission
review timed out twice while starting WSL execution. Do not tick this new verification
subtask or claim the new source receipts passed. Exact next step: run that script,
organisation/rich tests, TypeScript/lint, then isolated workflow/HTTP/browser checks.
H02 remains open. Preserve all drafts, bindings, original/derived holds and source copy;
no active CMS/geography import, public publication or delivery activation.


## Historical checkpoint - B31/B32 contracts/editors/private rendering, 6 December 2026

Implemented brand paragraphs/standards with source-review metadata and partner
proposition/two criteria/enquiry/next steps fields. Exact text is retained without
trimming. B32 rejects more than two criteria, preserving the third source slot hold.
Safe enquiry links use eligible public paths or email with a subject only; recipient/
header injection is rejected. Internal source/reviewer fields are not rendered publicly.
Both studios retain structured fields and expose editing; Block Studio connects the
existing renderer for private brand/partner previews. Publication capability disabled.

Three organisation model/editor/render/link tests, TypeScript and targeted lint pass;
production build run. No source claims were verified or imported. Existing supplied
history, referral figures, insurance and service promises remain subject to source
review; no fabricated approval, terms, regions or partner earnings were added.
Exact next task: inline sentence-link/source projection support for B31/B32, authoritative
review invalidation and isolated workflow/HTTP/browser roundtrips. Then quote/404 and
remaining media variants. H02 OPEN; preserve holds, bindings, drafts and snapshots.
No active CMS/geography apply, publication, delivery activation or launch.
