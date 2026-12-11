# H09 release audit

H09 remains open. The release inventory reconciles 61 H06 pages and 200 H07 posts across the audited source, the route manifest and the progress tracker. Each entry carries its source hash, canonical path, review and staging state, and applicable holds. The captured baseline expects 21 source routes to resolve and 240 to return HTTP 404. It carries 24 historical redirects, four stored aliases, 72 original field holds and 18 derived proof holds. [Progress tracker](HANDOFF-PROGRESS.csv) · [Route manifest](handoff-routes/manifest.json)

## Reproduce the inventory and crawl

Run these commands from the repository root. The first command requires no network. The HTTP commands require an explicitly selected deployment origin and use anonymous GET and HEAD requests. They never submit a form, send credentials or follow a server-provided redirect to an unselected host.

```sh
mkdir -p -m 700 .data/h09
umask 077
python3 scripts/h09-release-audit.py > .data/h09/inventory.json
python3 scripts/h09-release-audit.py --origin "$verified_origin" > .data/h09/crawl-baseline.json
python3 scripts/h09-release-audit.py --origin "$verified_origin" --release > .data/h09/crawl-release.json
```

The baseline profile compares the observed routes with the archived publication capture. The release profile expects every supplied route to resolve, including those that currently have no active record. A deliberately withheld route will remain a visible finding for the owner to reconcile with the release inventory. Both profiles check route status, heading count, absolute canonicals, a true GET/HEAD 404, search noindex, crawl blocking, XML sitemap membership, rendered internal links and fragments, and the four stored aliases. Historical paths are checked on the corresponding verified origins. On the canonical origin, the repeatable `--legacy-origin` option adds the source-listed Sydney origin for its three redirects. The audit sends a fixed campaign parameter and verifies one-hop permanent redirects. It skips other origins and reports them. `--indexing-open` changes expectations for a post-approval release crawl on the canonical origin only. Report exit codes are 0 for an internally consistent inventory or passing crawl, 1 for observed HTTP findings and 2 for invalid input or evidence. [Audit runner](../scripts/h09-release-audit.py)

The supplied canonical origin is `https://www.instantcleaningexperts.com.au`. It identifies the requested public address. GitHub supplied no deployment record that maps the current checkout to a hosted URL. A HEAD attempt to the canonical origin returned Cloud proxy `CONNECT 403` before reaching the site. Hosted acceptance requires the actual release-candidate URL and its build or deployment ID. [Canonical origin source](handoff-routes/manifest.json)

The updated loopback build completed the baseline crawl on 11 December 2026. It checked 275 paths and 323 distinct rendered internal links and fragments. The audit passed 623 checks with no timeouts. The tile-and-grout, disinfection and Sydney region routes each returned 200, and their three old aliases redirected in one permanent hop while preserving the campaign parameter. The blog index returned 200 and all 200 unpublished article paths returned 404. The missing-route GET and HEAD returned 404, search stayed noindex and robots blocked crawling.

All four findings in that intermediate run concerned page 018, the Sydney end-of-lease service. At that point the canonical and old alias returned 404, the Sydney region page linked to the missing destination, and the XML sitemap listed 32 URLs. The release capture lists `lease-sydney` as previously eligible. Confirm its active published snapshot on the authorized release target before accepting the route, link, alias and sitemap together. The loopback crawl skipped all 24 historical redirects because the selected origin does not own those host-specific rules. The local receipt is in `.data/h09/loopback-baseline-recheck.json`.

The final optimized build preserved the two pre-existing pilot baselines, including the published Sydney service route. Its crawl checked 275 paths and 332 rendered links and fragments. All 630 checks passed with zero findings. The host-specific redirects were verified separately on loopback using the exact configured hostnames and eligible test destinations. Live-host verification remains open. The owner-only final receipts are `.data/h09/loopback-optimized-final.json`, `.data/h09/private-browser-final.json` and `.data/h09/private-blog-listing-final.json`.

## Hosted checkpoint, 11 December 2026 Sydney

GitHub `main` received tested application code commit `13035f7`. Cloud's configured network returned 403 at the proxy before either the Netlify project or canonical domain was reached. GitHub returned a Supabase Preview check and no Netlify production deployment receipt. Hosted acceptance and publication remain open. Verify the exact deployed version on the existing project before publishing any source drafts. Lead delivery remains disabled.

The Supabase check independently failed with SQLSTATE `42P07` because it attempted to create the existing `ice_business_settings` table. The provider's default branch had an empty ledger. The first isolated PostgreSQL 17.12 rehearsal reproduced the error with all eight migrations installed. Reconciling its ledger left the schema and fixture data byte-identical and no pending versions. The production reconciliation below uses the production PGMQ version and exact catalog evidence.

The owner authorizes the Netlify deployment and the public rollout with lead delivery disabled. The local Services Directory rollback passed against the exact revision-23 scope with byte-identical restored HTML. Hosted rollback and the public release crawl are still open.

### Production migration reconciliation

The production migration ledger now contains all eight tracked versions with their 199 original statements. The guarded transaction recorded the exact history rows generated by Supabase CLI 2.72.7. The production catalog and scoped content digests were identical before and after, and the connector's migration list matched all eight names and versions. Workspace revision is 23. The verified backfill had zero projection drift. A forced rollback, different fingerprint and already populated history were tested in isolation before the production repair. Keep the provider-default grants and extension patch as deployed. [Project checkpoint](PROJECT-STATUS.md)

The first Preview retry reported a version mismatch. The old CLI sorts migration filenames and database versions differently when an eight-digit version shares its prefix with longer versions. The private-storage file now starts with `20261126000000`, and its SQL bytes and stored history statements are identical. Exactly one production history key changed. The isolated CLI dry run and normal push both confirmed zero pending migrations after the paired change. [Supabase CLI issue](https://github.com/supabase/cli/issues/6036)

Run the offline dependency planner with the verified revision-23 receipt before preparing release batches. The receipt and report contain private release context. Keep them in owner-only storage.

```sh
umask 077
node --import tsx scripts/handoff-release-dependencies.mts "$verified_backup_receipt" > .data/h09/release-dependencies.json
```

The planner checks all 261 canonical reservations and distinguishes published route contracts, private dependencies and missing fragments. It orders four waves of dependency groups on the revision-23 snapshot. The two groups of 100 posts require coordinated publication, with the second group depending on the first. The planner has no database or HTTP write path. Confirm actual hosted fragments and normal eligibility separately. In particular, the public Locations finder now renders the exact anchor used by the Sydney helpers.

The release eligibility rehearsal accepts the same verified backup plus exact source item versions. Its private view checks the combined dependency state and existing public incoming links. An independent run of the normal workflow on a copy distinguishes an eligible single-page command sequence. The complete revision-23 rehearsal reported 822 findings. It includes six missing fragment references, 137 held media mappings, 15 regional relationship checks and outstanding editorial evidence across 204 entries, including all 200 migrated posts. Reproduce a selected check with the exact version from the backup, such as `node --import tsx scripts/handoff-release-rehearsal.mts "$verified_backup_receipt" page-013@3`.

## Release evidence still required

| Gate | Evidence required for the selected deployment |
| --- | --- |
| Build and source parity | Record the exact revision and build ID, lint, typecheck and build results, source-preservation checks, the release crawl and the test logs for the CMS, quote, report and other unique variants. Verify each route’s CMS binding and approval in the tracker. |
| Storage, privacy and recovery | On the selected environment, verify scoped storage and projection parity, backup read-back, allowed and denied media requests, anonymous exclusion of drafts and auth expiry. Use private controlled accounts and test assets. Verify the authorized rollback rehearsal against the applicable version and keep the scoped receipt on private storage. |
| Desktop and mobile | Run the representative families and every unique interactive variant on the selected build. Record keyboard navigation, labels and error states, responsive layout, image crops and Core Web Vitals with the page paths, device profiles and test date. |
| Owner decisions | Review unresolved legal, factual, pricing, editorial and accessibility material with the source dispositions. Record each held route, block or field and its release behavior. Record approval for the exact set of changes. |
| Delivery | Verify the configured destination, server-owned defaults, approved image type/count/size and retention, idempotency and failure states, and actual provider receipts during an authorized delivery run. Current acceptance remains open. |
| Deployment and monitoring | Record approved origin, environment, commit, build and deployment ID, CMS revision, operator and time. Assign monitoring and rollback owners and record the checks and escalation contact. Complete indexing and delivery verification only within the approved launch scope. |

## Release exceptions and rollback

- The H06 ledger keeps 137 media mappings held and six as no-image. It also records 15 regional relationship gates, ten unresolved breadcrumb parents, 18 layout approval issues, enabled draft-only slots and five enabled unbound slots. Page 001’s exact reassurance depends on the eligible page 056 route. [H06 rollout](H06-ROLLOUT.md)
- D04 requires original job evidence, permission and approval before exposing proof. The 11 December owner decision for D05 sets the 24-hour reporting clock from service completion and the 72-hour eligible resolution clock from report receipt. The supplied Terms are retained. Furnished-rental applicability and formal policy review metadata remain held. The second-update and accessibility material still requires its source and owner evidence. [Owner decision register](HANDOFF-DECISIONS.md)
- For a code rollback, identify the previous approved hosting build and retain its deployment reference before launch. Use the host’s approved rollback flow, then rerun the public crawl and compare it with the previous receipt. For a CMS rollback, use the scoped record and revision checks described for the guarded drafts. Check incoming dependencies and verify source projection parity. Keep code and content rollback receipts with the release record. [Scoped backup and rollback](h06/backup.md)
