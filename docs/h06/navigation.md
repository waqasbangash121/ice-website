# H06 navigation preparation

Run `python3 scripts/h06-navigation.py` from the checkout to rebuild
`.data/h06/navigation.json` locally. It verifies the accepted ZIP and each
source file against the preserved manifest, then joins 61 indexed routes to their
original page files. The private artifact includes source paths, hashes and line
or index row numbers. Regenerate it in the year of rollout for the footer year.

The five header destinations use the short labels from their page's technical
breadcrumb and the canonical path from the index. The twelve footer destinations
and quote actions use the page-index labels and canonical paths. Selection and
order are implementation choices; the handoff specifies the source inventory.
The patch includes the supplier's full business name, phone and opening hours
and the D03 footer identity. It omits unrelated settings such as the existing logo.
Apply any eventual patch over the current draft at its actual version through
the ordinary settings save, review, approval and publication workflow.

The homepage has no breadcrumb. Fifty of the other 60 pages have complete
source-backed parent destinations. Pages 027–036 supply the parent city label
without a corresponding city hub in the 61-page index. The artifact retains
each full trail and withholds those ten CMS patches. Verify the missing targets
against the actual approved route inventory before linking them. H03 draft
labels derived from H1 text or including an extra state ancestor must be
reconciled against the authored technical breadcrumb when assembling H06 pages.

`node --import tsx --test tests/h06-navigation.test.ts tests/site-settings.test.ts`
checks source reconstruction, normal settings draft validation, and preservation
of published settings when a target is private. The site-settings POST handler
checks publication targets against the public link inventory in the workspace
revision being updated. Verification here used disposable in-memory records.
The prepared settings still require fresh-backend review, responsive visual
checks and staging verification.

## Directory and pricing family verification

A02 directory and A07 pricing layouts now pass the template renderer check.
A02 uses the full composer on `/services/` even when the layout uses plain
blocks. The original bootstrap directory retains its specialised rendering.
B22 comparison tables can use structured rows and columns without adding
an unsupplied body paragraph. Empty or incomplete tables still fail review.

After preparing the first wave and building, run
`node --import tsx tests/h06-directory-pricing-routes.mts` (set
`ICE_QA_BUILD_DIR` to use a production build in a separate checkout).
The test renders the five source inputs for 013–017 with the public component
and checks their supplied headings, text, authored groups and comparison cells.
It then exercises the same five local HTTP routes with clearly marked test
records reviewed and published only in a disposable local fixture. All five
returned 200/noindex with the expected introduction and comparison row.

Real source-page publication is a separate gate. The B08 pricing text on
014, 016 and 017 contains actual amounts and fails the pre-existing public
validator. Integrate verified source-bound B08 pricing approval before applying
those pages. Future destinations and media also require their normal checks.
