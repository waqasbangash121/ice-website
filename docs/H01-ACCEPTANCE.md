# H01 foundation acceptance

6 December 2026. H01 is complete for its local canonical/identity/import-foundation
scope. H02 is next and has not started. No active source content/geography import,
publication, deployment or launch occurred. Original product Phase 3/4 and all
later handoff acceptance gates remain separate.

| Check | Outcome | Evidence |
|---|---|---|
| H01.1 Canonical route foundation | Passed: 33 existing routes, four stable-ID aliases; query/quote compatibility and non-indexable metadata | HANDOFF-CANONICAL-ROUTES.md; current HANDOFF-ROUTE-VALIDATION.md |
| H01.2 Identity/reference planning | Passed: retain stored IDs/paths/slugs; 20 bindings; canonical reservation conflicts fail closed | HANDOFF-ROUTE-IDENTITIES.md; handoff-identities/; current HTTP/import checks |
| H01.3 Coverage identity reconciliation | Passed as planning: 15,648 rows = 1 existing planning match + 15,350 proposed candidates + 297 held without IDs | HANDOFF-COVERAGE-IDENTITIES.md; handoff-coverage/ |
| H01.4 Validated versioned imports | Passed: exact source projections/holds, dry-run diffs, CAS/dependencies, private cycles, receipts and replay fencing | HANDOFF-IMPORTS.md; handoff-imports/acceptance.json |
| H01.5 Scoped backup/rollback | Passed in isolated storage: fresh private backup, receipt-bound restore/delete, unrelated edits retained, projection/source atomicity | HANDOFF-IMPORTS.md; eight database acceptance groups in handoff-imports/acceptance.json |
| H01.6 Route/quote/privacy regression | Passed: 35 contexts, 240 missing 404s, 50 redirects, 215 anchors, 11 quote contexts, 14 media checks; unpublished shell/logo leak fixed | HANDOFF-ROUTE-VALIDATION.md; handoff-validation/verification.json |

The required phase predicates pass: exact replay writes nothing; source/revision/
dependency conflicts cannot silently overwrite edits; private imports do not alter
public snapshots; receipt-owned rollback restores intended records while retaining
unrelated drafts. Main remains revision 9 and source/capture hashes are unchanged.

All 72 original field holds, 18 derived proof holds and 20 tracker bindings remain.
Postcodes stay attributes; no proposed coverage identities, states, regions or
memberships were created or officially verified. Unsupported source fields remain
explicitly rejected until H02 implements lossless contracts. A registered/saved
block or a passing build does not imply complete functionality.

No hosted/browser/visual/mobile acceptance is claimed. The 24 supplied historical
redirects activate under H08. Noindex/robots, disabled CRM and explicit launch
approval remain independent controls. A future active apply still requires a new
fresh scope/revision backup; completed isolated tests do not waive that requirement.

Exact next task: H02's first checkbox: reconcile BLOCK-COVERAGE.md and H00 field
mapping against actual editor/renderer/validator/storage support, then implement the
shared versioned B06/B19 scope/print and other required exact-copy/media contracts.
Keep all source/legal/proof/pricing/review holds scoped and intact.
