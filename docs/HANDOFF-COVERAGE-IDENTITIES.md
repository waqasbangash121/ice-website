# Coverage locality identity reconciliation — H01.3

5 December 2026. H01.3 complete as a source identity reconciliation. H01 remains open.
No runtime, schema or active geography records changed; the checker is not implemented
by this task. H01.4 import code and H04 checker acceptance remain required.

Every supplied row is accounted for exactly once:

| Disposition | Source rows | Treatment |
|---|---:|---|
| Existing planning match | 1 | Sydney NSW 2000 retains planning-sydney-nsw and planning status |
| New source candidates | 15,350 | Proposed stable IDs for unique name/state groups; no records created |
| Ambiguous/held | 297 | 292 rows in 139 same-name/state groups, plus five Other Territories rows; no IDs assigned |
| Total | 15,648 | All source attributes and outcomes retained |

The 144 held groups are explicit in [ambiguous-groups.json](handoff-coverage/ambiguous-groups.json).
A duplicate name/state can refer to different places, even with different postcodes:
Alison NSW 2259 is Yes/Sydney while Alison NSW 2420 is Ask. Do not merge them, select
the first row, discard Ask rows or manufacture a disambiguating geographic identity.
The five OT rows remain source rows pending an explicit territory model disposition.
They are not silently reassigned to NSW/WA or omitted from national checker planning.

There are 330 missing postcode attributes, including 21 Yes rows; empty stays empty.
Preserve leading-zero postcodes such as 0822. Fifteen postcodes span multiple states.
Lookup must disambiguate source rows rather than use a postcode as a primary ID.
Identity holds do not prevent H04 from using the exact supplied coverage rows and
presenting choices; unresolved rows must not fabricate locality IDs in quote handoff.
All 4,017 Yes and 11,631 Ask outcomes remain exact. Search/no-match wording and tool
behavior still belong to H04; missing directory pages never mean an area is unserved.

## Stable proposed ID contract

[scripts/reconcile-coverage-identities.py](../scripts/reconcile-coverage-identities.py)
verifies both immutable original source hashes, coverage entry CRC, captured private
snapshot hash and a fresh GET-only baseline before building the plan. It assigns a
proposed source-locality UUIDv5 only after matching existing records, grouping normalized
state/name, checking existing route reservations and checking slug collisions.
Same-name multirow groups, invalid/conflicting attributes, slug collisions and OT
category cases remain held. No current slug collisions were found.

The fixed namespace and algorithm are in [summary.json](handoff-coverage/summary.json).
The ID seed contains lowercase state and NFKC/casefold/whitespace-normalized source
name. It excludes postcode, source row order, Yes/Ask, city link, council, statistical
region and source version. Name spelling is retained for display; generated slugs are
only proposals. Proposed register status is planning, never verified. This source is
coverage evidence, not an official geographic register or permission to publish pages.

Once an identity is committed through a later command/receipt, preserve it. On a source
update, reuse existing/receipt mappings; changed or newly ambiguous keys require review.
Never regenerate committed IDs after a name/source change. Existing planning-sydney-nsw
always wins over a proposed ID for its exact matched name/state/postcode. It is not
promoted to verified, renamed or expanded to cover 938 Sydney coverage rows.

## States, city destinations and regions

[state-reconciliation.json](handoff-coverage/state-reconciliation.json) retains existing
NSW and records seven new state-code candidates with record naming/provenance dependencies;
OT stays held. No state records were created. Apply must satisfy existing foreign keys
through the authoritative command boundary, after scoped backup/rollback checks.

The 13 [coverage destinations](handoff-coverage/coverage-destinations.json) all match
supplied page URLs. Sydney's 938 rows point to the existing canonical hub route; the
other 3,079 Yes rows point to 12 source pages not yet imported. Preserve these source
destinations; link publicly only when eligible, with the truthful quote fallback per
H04's contract. Do not publish an empty destination to make a link work.

Coverage city, Council area and Region are preserved source attributes/categories.
A City page URL does not establish a database region or locality-region membership.
No region IDs or memberships were inferred or created. Any future region model needs
separately sourced identity/context, explicit commands and applicable migration checks.

## Evidence and verification

Ten reproducible files in docs/handoff-coverage/ include freshness, summary, row receipts,
proposed candidate identities, held groups, matched existing identity, state dependencies,
city destinations, national lookup ambiguities and verification. The two NDJSON files
are data-only audit/import planning artifacts; the runtime does not read them as a second
content store. Each row receipt has the original source line and source-row hash; the
CSV SHA256 binds all receipts to the preserved ZIP entry.

Verification checks all row partitions and exact name/postcode/outcome/destination
attributes, one retained planning match, candidate ID uniqueness and existing-ID
separation, input-order independence, all ambiguity/missing-value counts, all 13 supplied
destinations, original source hashes/CRC and unchanged private snapshot bytes. Eight
fresh GETs match main revision 9. Final [quality receipt](handoff-coverage/quality-checks.json) records byte-identical replay,
tracker/hold preservation and continuity checks. No raw private CMS copy is exported.
No full app build or browser/hosted acceptance is needed or claimed for this offline
reconciliation; H01.1 runtime receipts remain unchanged historical evidence.

No database/schema/CMS write, active import, publication, commit/push or deployment.
All 20 existing tracker bindings, 72 exact source holds, disabled delivery and staging
noindex remain intact. H01.4-H01.6 and all later required acceptance checks remain open.
Launch still requires explicit approval.

Exact next task: H01.4 implement validated, versioned imports through authoritative CMS
commands: canonical-aware typed bindings/reservations, exact source receipts, dry-run
diffs, CAS/dependency conflict detection and replay safety. Preserve private drafts,
source holds and existing records. Active apply remains gated by H01.5 fresh scoped
backup and isolated rollback/source-projection checks; do not activate delivery/launch.
