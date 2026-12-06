# Evidence implementation

## Current checkpoint - Evidence collection guards verified; brand/partner next, 6 December 2026

Added page/shared-edit collection checks against displaying the same source record
more than once, plus approval/publication conflict checks for changed original copy,
rating/date/job or source URL under an already-published source identity. Reusing
unchanged proof across separate pages remains possible with matching context; B30
may cite the source for provenance but renders only collection/moderation explanations,
not duplicate testimonial copy. Twelve evidence tests and full 78-test suite pass.
TypeScript, full ESLint and production build checks run. Active data untouched.

Evidence contract implementation now covers fields/editors, holds/context visibility,
media provenance/access, authoritative review invalidation, exact source import guards,
collection deduplication and isolated HTTP/browser checks. This is implementation
verification, not approval of supplied jobs, reviews, credentials or media. Publication
capabilities remain disabled and all original/derived source proof holds remain.
Do not manufacture external evidence to remove these gates.

Exact next implementation: B31/B32 brand/partner variants using exact supplied fields,
only the two approved partner criteria, and safe links/actions. Then remaining quote/
404/media variants and broader H02 acceptance. H02 remains OPEN; no active imports,
publication, launch or delivery activation. Preserve 20 bindings, 72 original holds,
18 proof holds and all existing drafts/snapshots/source text.


## Historical checkpoint - Authoritative evidence review/source guards verified, 6 December 2026

Moved evidence review invalidation into authoritative CMS commands. Creating or
copying proof, changing its source/copy/permission/context/media/rating/hold or changing
collection/moderation clears reviewer/date even if an API client resubmits old metadata.
Unchanged evidence can record a subsequent separate human-review save. Fixed create
normalisation so the original request cannot restore review fields during its save step.
No client-only safety assumption remains for this invalidation rule.

Source import tests preserve exact unreviewed proof text, reject altered copy, reject
held source blocks and leave the original store untouched during dry-run. Ten evidence
tests pass; existing import regressions also pass (21 related tests before adding the
final source projection case). TypeScript, targeted lint and whitespace checks pass.
No real source proof was imported/approved; all publication capabilities remain disabled.

Exact next task: remaining evidence collection/cross-record deduplication and publication
acceptance, then B31/B32 brand/partner variants and quote/404/media gaps. Do not wait
on absent external proof or invent reviewer/consent evidence; preserve source holds.
H02 remains open. Active CMS/geography unchanged; preserve all drafts/snapshots,
20 bindings, 72 original holds and 18 proof holds.


## Historical checkpoint - Evidence/media HTTP and browser verification passed, 6 December 2026

Completed disposable production HTTP checks: exact evidence/media API roundtrip,
stale CAS rejection, exact permitted image bytes, denial of held entry/wrong service/
held image/stock/disabled placement media, staff private-image access, unauthenticated
editor exclusion, original capture unchanged and CRM disabled. Browser save/reload
preserved exact source spaces/newlines and captions; edits cleared the previous review.

Browser exposed the missing Block Studio evidence preview connection. Connected a
staff-only private preview showing proof hold/review state, exact copy, images and
captions. Rebuilt and browser-verified the fix: image loads and unsaved caption edits
appear immediately with Awaiting review. Public compositions still use the separate
strictly filtered renderer; private preview is only reached through authenticated
Block Studio. Improved image editor labels. TypeScript, targeted lint and build pass.
Receipts: docs/h02-evidence/http-verification.json and editor-browser.json.

Exact next task: finish authoritative evidence workflow/source projection acceptance
and remaining evidence collection/context rules before enabling any publication,
then remaining B31/B32 brand/partner and quote/404/media variants. H02 stays OPEN.
All evidence publication capabilities remain disabled; no supplied proof approved or
imported. All temporary fixtures removed; active CMS, source copy, 20 bindings,
72 original holds, 18 proof holds and existing drafts/snapshots preserved.


## Historical checkpoint - Evidence media permissions and access guards, 6 December 2026

Added up to eight managed WebP references per evidence entry with original filename,
source receipt, separate permission reference, alt/caption, measured dimensions,
job/stock/illustrative classification and explicit hold. Private editors retain these
fields; changes clear previous review. Public proof requires permitted actual-job
images; stock/illustrative/held or unsupported assets cannot qualify as job proof.
Shared evidence rendering uses measured image dimensions without exposing receipts.

The existing /api/media route now uses a shared publication-aware visibility selector:
proof bytes require an enabled published block on a published page with permitted,
reviewed, matching evidence context. Legacy proof block.media cannot bypass these
checks. Existing settings/logo/non-proof image access is preserved. No storage table,
bucket or second authority introduced; no active media upload or CMS import occurred.

Eight evidence tests, TypeScript, targeted lint and production build pass. Full isolated
route/privacy regression passes: 35 public contexts, 240 missing targets, 215 anchors,
11 quote contexts and 14 media checks. Fresh eight-GET backend check matches main 9.
Receipts in docs/h02-evidence/ preserve earlier milestones' receipts. New proof-media
HTTP/browser editor roundtrips remain open; these tests do not approve supplied proof.
Exact next task: evidence/media workflow and isolated HTTP/browser checks, including
save/reload, hold/context image access and source/CAS dependency behavior. H02 OPEN;
evidence publication types stay disabled. Preserve all holds, bindings and drafts.


## Historical checkpoint - Evidence visibility/context matching verified, 6 December 2026

Implemented reviewed/permitted evidence selection with exact service/locality context.
Locality proof is excluded from other localities and national contexts; service-specific
pages cannot borrow generic or different-service reviews. Held/unreviewed evidence is
excluded before public composition so empty proof headings/descriptions/links disappear.
The shared renderer exposes source wording/date/explicit rating/public source only;
internal job, consent, source receipt and reviewer references remain private. B30 shows
collection/moderation wording only with eligible records. Page/shared-edit command
checks reject invalid evidence context. All four publication capabilities remain disabled.

Six evidence tests plus thirteen scope/policy regressions pass (19 total). TypeScript
and targeted lint pass; production build run. This is code/fixture verification, not
approval of any supplied proof. Exact next task: media provenance/consent dependencies
and safe evidence media rendering, then workflow/HTTP/browser verification. H02 OPEN.
Preserve original holds, bindings, drafts, source text and all existing working changes.
No active CMS/geography apply, publication, delivery activation or launch.


## Historical checkpoint - Evidence provenance model and private editors, 6 December 2026

Implemented versioned evidence collections for B11/B13/B14/B30 through the existing
BlockContent validator and both studios' shared editor controls. Entries retain exact
source copy, source record/URL, service/locality context, evidence/review dates, consent,
job reference and human reviewer. New entries start held. Source/context/rating changes
clear client-side previous review; authoritative command workflow still requires fresh
record review. Ratings are optional and only allowed on B13; unrated text stays unrated.
B30 records real collection/moderation. Duplicate source references, invalid dates/URLs,
unsupported ratings and missing job/permission/review evidence are rejected. Held proof
can save privately but cannot pass strict review validation. Service/locality IDs are
validated against existing supported identities; no inferred region/postcode membership.

Three evidence tests, TypeScript and targeted ESLint pass. Page inspector serialization
preserves evidence fields. Public publication support remains disabled for these types;
no source proof imported or verified by this change. Exact next task: evidence visibility/
service-locality matching and media permission/dependency rendering, then command/HTTP/
browser roundtrips. H02 remains OPEN. Keep 72 original/18 proof holds and 20 bindings;
all existing drafts and source text remain unchanged. No active CMS/geography apply.
