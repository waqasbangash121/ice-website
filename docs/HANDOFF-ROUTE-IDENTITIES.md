# Service and Sydney route identity plan — H01.2

5 December 2026. H01.2 complete as an identity/reference plan. H01 remains open.
No runtime or live CMS changes in this task. Existing H01.1 aliases remain the URL layer.

## Identity decisions

| Item | Supplied public URL | Existing binding to retain |
|---|---|---|
| 007 | /services/tile-and-grout-cleaning/ | service:tile-grout-cleaning |
| 011 | /services/disinfection-and-sanitisation/ | service:disinfection-sanitisation |
| 018 | /locations/nsw/regions/sydney/end-of-lease-cleaning/ | page:lease-sydney; service end-of-lease-cleaning; locality planning-sydney-nsw |
| 020 | /locations/nsw/regions/sydney/ | page:locations-sydney; locality planning-sydney-nsw |

Keep stored service slugs and page paths; H01.1 already maps them to supplied public
URLs. Preserve primary IDs, map keys, revisions, drafts, published snapshots and history.
Do not rename service IDs, create duplicate services or blindly replace URL substrings.
The four former tracker alias candidates now have explicit verified record bindings;
this is identity reconciliation, not source-copy import, content review or publication.
All 16 prior bindings remain, bringing current definite bindings to 20.

Derived guide page/template IDs, serviceId/listingServiceId, placements/block refs and
existing /guides/tile-grout-cleaning/ and /guides/disinfection-sanitisation/ URLs stay
intact. The handoff supplies neither replacement guide path. Existing service-root
fallbacks must not acquire a second competing page owner during imports. H01.4 must
explicitly choose an existing binding or a compatible new composition intent through
CMS commands, preserving service identity and rejecting duplicate route ownership.

## Reference inventory and typed handling

[scripts/plan-route-identities.py](../scripts/plan-route-identities.py) verifies source
and private snapshot hashes, actual record identities, fresh source hashes and all
canonical draft/published page reservations before emitting data-only evidence:

- [identity-plan.json](handoff-identities/identity-plan.json): four exact bindings and no-rename strategy.
- [stored-references.json](handoff-identities/stored-references.json): 99 reference rows from 3,813 stored string leaves, including derived object keys, draft/published fields, shared block links, service slugs and geography relationship IDs. Private values are hashes/lengths, never exported copy.
- [code-references.json](handoff-identities/code-references.json): 219 literal/dynamic reference rows across runtime, tests, tooling, schema files and root Next config; exact file/line/hash locations.
- [source-references.json](handoff-identities/source-references.json): 1688 reference-bearing lines across all 379 recursive archive entries and the separate tool brief. Original bytes and locked copy remain immutable.
- [conflicts.json](handoff-identities/conflicts.json): zero distinct-page draft/published canonical reservation collisions; five explicit later implementation gates I01-I05.
- [freshness.json](handoff-identities/freshness.json) and [verification.json](handoff-identities/verification.json): eight guarded GETs match main revision 9; source hashes and offline checks pass.

Reference matches deliberately include embedded tokens in derived IDs and absolute
URLs. They are an exhaustive candidate inventory, not a search-and-replace patch.
Classify each use: identities/map keys/routes/history/labels remain unchanged; typed
hrefs resolve at the canonical boundary. Do not rewrite legal text, reviews, captions,
source bodies, guide IDs, old quote source paths/entry keys or signed analytics stamps.
Default shell URLs remain code defaults, not a saved CMS settings record.

H01.4 must extend the typed import/validation boundary: accept canonical supplied hrefs
by resolving them to the correct existing or same-batch private destination; reserve
canonical-equivalent paths across drafts/published pages/service fallbacks; fail on
ambiguous or conflicting ownership. Existing immutable page context rules stay in
force. Private drafts may refer to planned private dependencies only under an explicit
import contract; final publication must still require complete eligible dependencies.
No broad allowlist, early publication, duplicate page or guard bypass is authorized.
Shared national/Sydney source variants remain D18/H02 work, not edits to shared blocks.

## Sydney geography boundary

The current register has one planning-sydney-nsw locality, postcode 2000 as an attribute,
zero region records and zero region memberships. A /regions/sydney/ URL does not turn
that locality into a verified metropolitan region. Keep the existing pages' locality
context for compatibility. H01.3 must reconcile each supplied suburb/postcode row
against actual locality identity; coverage city links identify a destination, not
membership evidence or permission to bind every Sydney suburb to one locality.
Any later region model/context change needs separately sourced identity/membership,
explicit schema/command design and isolated migration checks. Do not invent facts.

## Migration order and rollback rules

1. H01.3 reconcile coverage identities and ambiguous/missing matches, retaining planning status.
2. H01.4 implement typed source-to-record bindings, canonical reservations, versioned dry-run/conflict/replay receipts and source-exact private imports.
3. H01.5 take a fresh scoped backup before active apply; verify isolated restore and source/projection atomicity. Stop on revision/dependency drift.
4. H01.6 verify aliases/anchors/queries/quote resume/private media and dependency exclusion, including guide/service/region context and canonical collisions.
5. H08 activates the separately inventoried 24 old redirects against eligible destinations and verifies one-hop chains; H09 retains explicit launch approval.

There is no persisted route rename to undo under this plan. Roll back later draft
imports only within their receipt-owned scope, with CAS checks that refuse overwriting
subsequent edits; preserve unrelated drafts/history and use the authoritative adapter
so projections stay atomic. Do not restore an entire stale workspace over newer work.
Routing-code rollback is separate from CMS restore and must retain noindex and disabled
CRM delivery. Rollback has been planned here; isolated rollback acceptance remains H01.5.

Verification scope: source SHA256/CRC, full stored/code/source reference scan, exact
identity/context assertions, zero canonical reservation collisions and byte-identical
offline replay. Final [quality-checks.json](handoff-identities/quality-checks.json) records the seven-file
identical replay, tracker preservation and continuity checks. No new web runtime
behavior, database/schema write, live CMS apply,
source content import, publication, browser/hosted QA, deployment, commit or push.
H01.1 build/HTTP receipts remain historical evidence for that unchanged implementation;
no unnecessary app rebuild is claimed for this offline planning task.

Exact next task: H01.3 reconcile all 15,648 supplied coverage rows with current locality
IDs, state/slug/postcode attributes and coverage destinations. Produce a deterministic
matched/new/ambiguous identity plan, preserve planning-sydney-nsw and distinguish city
coverage URLs from locality/region membership. No active geography write before H01.5.
