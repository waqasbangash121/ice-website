# H01.6 route, quote and privacy verification

6 December 2026. H01.6 is accepted for the current route/import foundation. All H01
checks are now complete locally; H02 CMS contracts/media is next. This does not
close original Phase 3/4 CMS acceptance or any later handoff phase.

The production HTTP suite in `tests/handoff-routes.mts` uses disposable 0700/0600
local copies of the captured revision-9 workspace and services. Synthetic blocks,
custom layout, repeated scope sections, published guide, private imported cycles,
blog, images, staff session and quote drafts never touch active storage. The
original private capture stays byte-identical. Temporary fixtures are removed.

## Verified behavior

[verification.json](handoff-validation/verification.json) records 450 requests:

- 35 public contexts: all 33 existing routes plus two synthetic published contexts;
  lowercase/trailing slash spelling, absolute canonical metadata and noindex pass.
- 50 redirect checks include all four aliases with legacy/canonical-key, uppercase
  and slash variants. Each reaches a 200 in one hop with no further Location header;
  repeated/empty campaign parameters and print query values remain exact. HEAD,
  pure HTTPS/www normalization, local/staging origin isolation and fragments pass.
- All 240 missing supplied targets return 404. Imported private cycles, private
  guide/blog pages and unknown region/service paths remain inaccessible. Guide IDs
  and the existing tile-grout-cleaning guide path remain stable; no replacement
  guide alias or region identity is inferred from canonical service/city URLs.
- 215 fragment checks resolve to unique actual DOM IDs, including cross-page links,
  generated contents and repeated B06 scope sections. Fragments remain browser-side.
- Canonical-equivalent published page collisions fail closed for old/new Sydney
  paths; restoring the isolated fixture takes effect on the next request. Normal
  page approval rejects unpublished dependencies despite private import references.
- Eleven legacy/canonical/service/guide quote contexts save, resume, edit, reject
  stale versions and preserve original source attribution/entry keys. Service IDs
  remain stable; Sydney retains planning-sydney-nsw with postcode as an attribute.
  An unauthenticated second session cannot read a draft. Private entry paths are
  rejected or normalized to the neutral quote source. Delivery remains disabled.
- Fourteen media checks cover published media, draft edits, unpublished blocks,
  private pages, disabled placements, unreferenced images, unpublished/published
  logos and authenticated private previews. Returned images match the fixture bytes;
  no-store/nosniff headers and empty 404 bodies remain intact.

## Privacy fix

The test reproduced an unpublished settings logo returning HTTP 200. The layout
also selected the placeholder's unpublished settings. Added `publishedSiteSettings`
in the existing settings schema: only a positive published revision supplies the
public shell; otherwise it uses the existing public defaults. Both the layout and
media authorization now use that selector. A private placeholder cannot expose its
logo or shell text. Editing a previously published settings record retains its
published shell/logo; staff can still preview private images. No saved settings or
media were modified outside disposable fixtures.

## Evidence and limits

Fresh [before](handoff-validation/freshness.json) and
[after](handoff-validation/freshness-after.json) receipts each contain eight guarded
GET-only reads, matching main revision 9, services and geography to the original
capture. There were no live quote/auth/lead reads or CMS/database/storage writes.
The production build, TypeScript, full ESLint and 29 related import/content/settings/
media tests pass. [quality-checks.json](handoff-validation/quality-checks.json)
records source/capture/tracker preservation and code fingerprints.

The 24 historical redirects remain H08 work. Preserved print parameters are not
acceptance of the future B19 print controls. Hosted/browser/visual/mobile, actual
content migration, checker/estimator and delivery/launch acceptance remain later
phase gates. Staging remains non-indexable; CRM remains disabled; explicit launch
approval is still required. Future active applies require a new scope/revision-bound
backup, even though isolated backup/rollback acceptance has passed.
