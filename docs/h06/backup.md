# H06 workspace backup

Run from the checkout configured for the intended ICE Supabase backend. The command
uses the same server-side `ICE_STORAGE=supabase` and `SUPABASE_DB_URL` settings as
the existing importer. The role must be able to read the CMS source documents,
their projections and the six geography/business dependency tables. Clear
`ICE_STORAGE_SCOPE` and `ADMIN_DATA_DIR` to use workspace `main`.

```sh
node --import tsx scripts/h06-backup.mts
```

This calls `backupHandoffScope` in one repeatable-read, read-only transaction.
It checks the workspace projections and saves the full private scoped backup in
`.data/backups/handoff/`. It verifies the saved file and prints the observed
workspace revision, time, private path, file and content digests, import baseline
and counts. Keep the backup on private storage. Preserve the receipt alongside the
rollout's private records. The file digest is SHA-256 of the saved bytes. The
content digest uses the importer's canonical JSON hashing.

Use this snapshot's workspace and service revisions when compiling the versioned
batch. Dry-run the exact batch with the existing `scripts/handoff-import.mts`
operator. Recheck the workspace revision, baseline, dependencies and proposed diff
before any active draft change. A changed baseline requires a new backup and
dry-run. Active import, media changes, publication and delivery are separate steps.

## Plan the first private block batch offline

Generate the first-wave per-page source inputs with
`node --import tsx scripts/h06-first-wave.mts`. Use the private
backup path and the **fileSha256** from the successful H06 backup receipt.

```sh
node --import tsx scripts/h06-backup-plan.mts "$backup_path" "$file_sha256" page-001 "$actor"
```

The planner selects all prepared create-only block operations for that page,
regenerates source evidence and checks the original ZIP and evidence hashes.
It uses all service revisions and the workspace payload from the verified backup.
A single conflicting ID, missing dependency or rejected operation stops that page
before a batch is written. Review the conflict against the actual record. Preserve
its identity and version. Each successful invocation creates a new private
directory under `.data/h06/plans/` containing the import envelope and its diff
receipt. This covers draft blocks; page/template composition, media, CMS review and
browser acceptance remain separate.

Run the normal read-only operator against the configured backend with the **same
actor** and the emitted batch path. Compare revision, digest and diffHash to the
offline receipt. On drift, take a new backup and repeat the plan.

```sh
node --import tsx scripts/handoff-import.mts --batch "$batch_path" --actor "$actor"
```

## Plan, apply or roll back reviewed H06 drafts

The operator defaults to read-only. The explicit main apply accepts the existing first-wave block-only receipts, or a verified composition batch for one supplied page or one complete ordered H06 wave. A composition batch can create source-bound blocks and layouts, create pages, or save the exact current version of a bound page as a draft. It preserves published snapshots, immutable page context and records outside the batch. Publication, media and delivery stay under their existing workflows.

For a native apply, use a PostgreSQL connection to the named Supabase project. Capture a project-bound backup and save the command's JSON output with owner-only access. Generate and review the batch and plan receipt against the file and SHA-256 in that output. Backups without a capture-time project reference remain usable for read-only planning.

```sh
umask 077
node --import tsx scripts/h06-backup.mts > "$backup_receipt"
node --import tsx scripts/h06-page-draft-plan.mts "$backup_path" "$file_sha256" h06-page-001-drafts "$actor"
node --import tsx scripts/handoff-import.mts --batch "$batch_path" --actor "$actor"
```

Full-wave keys are `h06-wave-001-017-drafts`, `h06-wave-018-036-drafts`, `h06-wave-037-048-drafts`, `h06-wave-049-057-drafts` and `h06-wave-058-061-drafts`. Generate each reviewed plan from the fresh backup at that point in the rollout. The optional final planning argument points to the verified private H06 input directory if the packets were generated in a disposable checkout. To prepare a legacy first-wave block-only receipt, continue to use `scripts/h06-backup-plan.mts`.

After reviewing the dry run and confirming the active scope, the explicit apply command requires the batch, backup, backup receipt and reviewed plan receipt. Its actor label records provenance. Access depends on the operator's database credential and the matching project reference.

```sh
node --import tsx scripts/handoff-import.mts --apply-main-drafts \
  --batch "$batch_path" --actor "$actor" --project-ref "$project_ref" \
  --backup "$backup_path" --backup-receipt "$backup_receipt" --plan-receipt "$plan_receipt"
```

The commit rechecks the locked workspace and service baseline, geography, the exact plan and source projections before the compare-and-swap. It verifies the resulting relational projections in the same transaction and treats an exact unchanged replay as a no-op. A changed baseline requires a fresh backup and plan before the next batch.

Rollback uses the original batch, backup and receipts and the actual current workspace revision. It removes the receipt's unchanged new drafts and restores its changed page records from the verified backup. It refuses later edits or dependent page, checklist, policy or private-link changes. It records a tombstone so the old batch cannot replay. For a new reviewed import after rollback, add `-r<current-revision>` to the page or wave key.

```sh
node --import tsx scripts/handoff-import.mts --rollback-main-drafts \
  --batch "$batch_path" --actor "$actor" --project-ref "$project_ref" \
  --backup "$backup_path" --backup-receipt "$backup_receipt" --plan-receipt "$plan_receipt" \
  --expected-revision "$current_revision"
```
