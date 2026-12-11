# Validated handoff import commands - H01.4

The H06 first-wave [backup and operator guide](h06/backup.md) describes the later guarded `main` draft-block apply and rollback. The H01.4 acceptance below describes the isolated operator and its original verification scope.

6 December 2026. H01.4 accepted locally and in isolated database storage. H01 remains
open. H01.5 fresh-backup/scoped-rollback evidence is tracked separately below and
H01.6 still requires route/HTTP privacy regression checks.

The runtime authority remains `ice_documents` and its transactional relational
projections. `src/lib/blocks/handoff-import.ts` plans commands on a copy;
`handoff-evidence.ts` verifies exact per-field source projections;
`handoff-storage.ts` prepares read-only plans and commits only to an explicitly
named `h01-import-<UUID>` workspace under serializable transaction/CAS locks.
It never writes projection tables. There is no active `--apply` switch or admin
import endpoint. Ordinary publication/review/dependency checks remain authoritative.

## Source contract

`python3 scripts/build-handoff-import-evidence.py` reads the fixed preserved ZIP's
START-HERE before supporting entries, verifies its original SHA256/CRC, checks
4,918 audited page field spans against actual page bytes, and reads all 200 original
nested Markdown posts: 2,000 exact frontmatter fields and 200 complete body spans.
Only source-format pipe escaping is decoded for table-cell values. No trimming,
rewriting, truncation, fabricated dates, official locality verification, region
membership inference or source-content publication is performed.

The generator verifies all 72 original hold instructions against the original hold
CSV and carries the 18 derived proof holds and all 20 existing tracker bindings.
The private evidence lives under ignored `.data/handoff-imports/`, not a runtime
content database. Every batch binds its evidence digest. Every changed copy scalar
must have a named source field projection matching the exact source span; unchanged
existing fields and validated structural identities are retained. Missing source
fields, cross-item/block mappings, changed policy, source mismatch, lossy schema
round trips, route/ID/context drift and conflicting canonical reservations fail.
Unsupported H02 fields/over-limit bodies remain rejected, never shortened. Held
block imports/visibility fail closed until a dedicated H02 per-field omission or
generated-content contract is available; a source instruction is never visitor copy.

Canonical page paths resolve to retained stored paths at typed boundaries. New
service-root compositions require explicit compatible service binding intent.
Existing service/page/locality IDs, slugs, derived guide IDs and contexts remain.
Same-batch private page paths may form cycles; normal review/publication receives
only eligible published destinations and cannot publish these private references.

## Dry-run, commit and replay

`node node_modules/tsx/dist/cli.mjs scripts/handoff-import.mts --batch <private.json>
--actor <owner>` defaults to a read-only main-workspace plan. The JSON envelope is
schema 1 with key, sourceVersion, evidenceHash, baseline and ordered operations.
Each operation specifies itemId, kind, stable id, expected version (null for new),
content, a source-file SHA256/range and exact `{pointer, fieldId}` projections.
An optional compositionServiceId authorizes a compatible new service composition.

Use `importBaseline` over the freshly loaded workspace/full service revisions and
`importHash` over the fixed generated evidence to prepare an envelope. Output diffs
contain only stable IDs/hashes; record payloads remain private. History timestamps
are excluded from diff hashes, while replay receipts fingerprint complete records.
The existing CMS validators/commands determine supported schema/immutable contexts.
A new page is created and then saved through commands to validate authored placements.

The isolated apply requires both `--workspace h01-import-<UUID>` and
`--apply-isolated`. A fresh transaction reloads/locks services then workspace,
recomputes the source/dependency baseline and diff, and checks the prepared revision.
Receipt and draft changes share one source-document CAS write. The existing trigger
updates records, template slots, placements and history atomically, and the adapter
checks all projections before commit. Concurrent losers are fenced by serialization
or revision conflicts; rerun a dry-run after a conflict. Exact replay writes nothing;
changed content under a key or later edited outputs cannot be overwritten.

## Acceptance and H01.5

`node node_modules/tsx/dist/cli.mjs --test tests/handoff-import.test.ts
 tests/handoff-integration.test.ts tests/content.test.ts` passes 25 tests.
TypeScript, full ESLint and production build pass. `tests/handoff-storage.mts`
backs up the current main authority/dependencies privately, imports an actual source
metadata field into an isolated clone, verifies exact copy/public-snapshot retention,
dry-run/replay/CAS, concurrent writers, private cycles and anonymous exclusion.
It also tests transactional source rollback after a deferred projection failure.
No raw private CMS text is written to tracked acceptance files.

`backupHandoffScope` saves a coherent 0600 source snapshot, service revisions,
geography/business dependencies and verified projection counts under ignored
`.data/backups/handoff/`. Backup hashes and check names are in
[acceptance.json](handoff-imports/acceptance.json). Backups are scoped evidence, not
permission to restore a stale whole workspace. Every future active apply needs a
fresh backup for that actual scope/revision; this receipt is not a reusable waiver.

Rollback accepts only receipt-owned, unedited records and the expected current
workspace/service revisions. It restores/deletes only those records through the
source authority, preserves unrelated later drafts and refuses changed incoming
block/template dependencies or outside canonical links to a removed page. It records
a rollback tombstone so an old import key cannot silently reapply. Main/active
rollback is unavailable through the isolated entry point. Geography is backed up as
a dependency but never restored or changed by this content importer.

No active content/geography import, launch, delivery activation, publication or
hosted/browser acceptance is implied. Keep staging non-indexable and CRM disabled.

H01.5 acceptance is complete: all eight isolated database check groups pass, including
new-record rollback and original-record backup integrity. Two disposable workspaces
were removed; active main remains revision 9. H01.6 is the next required task.
