# H01.1 canonical URL foundation

## Current public routing

The proxy verifies one eligible canonical owner before a redirect. The published resolver reads the canonical route directly. A route with only a private draft stays unavailable. The two existing end-of-lease pilot URLs keep their historical public snapshots. The 24 supplied redirects preserve campaign parameters and wait for eligible destinations. `ICE_PRODUCTION_INDEXING=1` opens crawling only at the exact HTTPS canonical origin. The flag defaults off.

## Historical H01.1 checkpoint, 5 December 2026

The runtime uses lowercase public paths with trailing slashes and absolute HTTPS/www
canonical metadata. Four exact aliases resolve to the existing published records:

| Existing stored path | Public canonical path | Identity retained |
|---|---|---|
| /services/tile-grout-cleaning | /services/tile-and-grout-cleaning/ | service tile-grout-cleaning |
| /services/disinfection-sanitisation | /services/disinfection-and-sanitisation/ | service disinfection-sanitisation |
| /locations/nsw/suburbs/sydney | /locations/nsw/regions/sydney/ | page locations-sydney; locality planning-sydney-nsw |
| /locations/nsw/suburbs/sydney/end-of-lease-cleaning | /locations/nsw/regions/sydney/end-of-lease-cleaning/ | page lease-sydney; same locality |

`src/lib/canonical-url.ts` owns URL spelling, not content or publication. Proxy checks
published records and existing code fallbacks before redirecting GET/HEAD (301), then
rewrites to the existing internal route. Conflicting published page ownership fails
closed. Standard URL constructs retain the slash that NextURL would otherwise strip.
No stored path, service slug, primary ID, revision, draft or published copy was changed.
H01.2 still must plan all persisted references and import identity rules before any
CMS migration. PublicLink formats rendered links and preserves queries/fragments;
private/admin/API/assets and external/contact/fragment-only links remain unchanged.

Canonical metadata excludes query/print states. Only requests already on the supplied
public apex/www normalize host/protocol; localhost and staging keep their own origin.
Staging robots/noindex remain in place, with an additional public X-Robots-Tag.
Quote context accepts canonical and legacy published paths, retaining service IDs,
entry keys and saved drafts. Analytics continues using existing internal identity paths
and signed content stamps; consent and payload allowlists remain unchanged.

Evidence: [manifest](handoff-routes/manifest.json), [freshness](handoff-routes/baseline-freshness.json),
[isolated HTTP checks](handoff-routes/verification.json),
[final quality checks](handoff-routes/quality-checks.json). The deterministic manifest
covers 33 existing public routes, 261 supplied targets, four stable-ID aliases, all 24
supplied redirects, actual route files and quote/location-search query owners. Zero
current public canonical collisions. The 24 historical redirects are inventoried;
activation and full redirect crawl remain H08. Missing supplied pages remain 404.
There is currently no dedicated print route/action; print query spelling is preserved,
without claiming later supplied print controls are functional.

Verification: eight GET-only freshness reads matched main revision 9. Type checking,
full lint, production build and isolated production HTTP checks pass. HTTP uses private
0700/0600 temporary copies of the captured CMS, local storage and disabled analytics/
paid generation/delivery; copies are removed after tests. It checks 33 canonical 200s,
legacy redirects, 240 missing targets, private/collision 404s, query/repeated/print
preservation, HEAD, canonical metadata/noindex, admin/API/robots exclusions and both
quote source spellings saving/resuming with planning-sydney-nsw. Eighteen existing
publication/editorial/service regression tests pass. The original private snapshot hash
remains unchanged. Source copy/holds and live CMS remain untouched.

Limits: no browser interaction/visual or hosted acceptance, source-content import,
CMS backup/apply/rollback, database/schema change, publication, full legacy redirect
activation, commit/push or deployment. H01.3-H01.6 and all later phase gates stay open.
Historical H00 fingerprints describe their original code baseline; do not regenerate
old audit evidence to disguise intentional H01 runtime changes. Supabase documentation
fetch failed; freshness used the existing guarded GET-only checker unchanged apart
from its separate receipt path. No Supabase API feature/schema implementation changed.

Exact next task: H01.2 produce a service/Sydney route identity and reference migration
plan using this manifest and captured main revision 9: map both service slugs, both
Sydney page paths, all persisted/code references, conflicts and rollback implications.
Preserve planning-sydney-nsw and existing service/page IDs; do not create or promote a
region/locality record from a URL. No active CMS apply before H01.5 prerequisites.
