# H00.2 source and CMS capability audit

Date: 5 December 2026 (Asia/Karachi). H00.2 complete as an offline structural audit.
H00 remains open: actual CMS inventory (H00.3), joined field/link/image/conflict
report (H00.4) and final decision dispositions (H00.5) are still required.

## Evidence and scope

Read the preserved ZIP's START-HERE.md before supporting records. The audit reads
all 61 page files, not just the CSV, and all 200 nested blog bodies. It reconciles
all 4,918 page fields to the CSV by page/block/field, including 296 locked-wording
rows and the 72 individual special-field instructions. It scans 26,900 blog body
lines (1,786,140 characters), all frontmatter, headings, inline links, lists and
tables; it fingerprints every body line. Both separate policy bodies, all 18
supplied 404 fields and G01-G04 shared shell contracts are accounted for.

The static map covers all 36 content block types used by the pages, their source
variants and 18 source template families. It records current editor, validator,
renderer and storage entry points. None of the source page block orders refers
to a block absent from its registered template; all required template slots have
source copy rows. This says nothing about actual saved layouts or executable
family coverage. Runtime family support remains narrower than the registry.

This is a full structural scan with reviewed code-contract findings, not human
editorial/factual/legal approval of 200 posts, visual acceptance, HTTP link/anchor
verification or an audit of actual CMS data. External source URLs were inventoried,
not fetched. Actual records, drafts and public snapshots were not read or changed.
The tool brief remains authoritative for B04/B09 behavior; no prices were derived.

## Reproduce and inspect

From the repository root in WSL:

```sh
python3 scripts/audit-handoff.py
# With the installed Node 22 bin directory on PATH:
node_modules/.bin/tsx scripts/verify-handoff-capabilities.mts
```

The Python audit uses only the standard library and repository/source files. It
verifies both original source hashes and reads ZIPs in memory without extracting
paths. It writes only the generated documentation under `docs/handoff-audit/`;
no environment files, credentials, network, CMS reads or runtime imports are used.
The capability probe executes current validators and static React rendering, with
no database, workspace mutation or provider call. `code-baseline.json` fingerprints
the reviewed implementation and audit/probe scripts; rerun after code changes.

| Artifact | Contents |
|---|---|
| [page-fields.csv](handoff-audit/page-fields.csv) | 4,918 source fields, exact page copy, archive-relative file/line, field hash, CSV equality/status, hold disposition, current counterpart/limit/code reference and block-level gap |
| [pages.json](handoff-audit/pages.json) | 61 page hashes, local variant names, ordered blocks, template comparison, pending types and technical-notes hash |
| [block-capabilities.csv](handoff-audit/block-capabilities.csv) | All source block types plus META, page/template/variant references, current shared/specialist implementation and missing contracts |
| [page-csv-differences.json](handoff-audit/page-csv-differences.json) | Both values for all 74 differences and page-file precedence |
| [blogs.json](handoff-audit/blogs.json) | 200 file/body hashes, full frontmatter, all headings and link labels/destinations/body lines, formatting/length findings and anchor candidates |
| [blog-body-lines.csv](handoff-audit/blog-body-lines.csv) | Every body line's source, type, length and hash; coverage evidence without duplicating raw bodies |
| [policies.json](handoff-audit/policies.json) | Exact-body hashes/lengths excluding wrapper instructions; B37/contents gaps |
| [not-found-fields.csv](handoff-audit/not-found-fields.csv) | All 18 supplied 404 fields and current code-owned counterpart |
| [shell-capabilities.csv](handoff-audit/shell-capabilities.csv) | G01-G04 actual settings, validation, renderers and limitations |
| [summary.json](handoff-audit/summary.json), [code-baseline.json](handoff-audit/code-baseline.json) | Totals, scope, capacity gate and reproducible code fingerprints |

A current counterpart is a candidate storage field, not an approved conversion or
a claim that the complete block renders correctly. `NO_EXACT_CURRENT_FIELD` means
retain the source and implement/resolve the structure; never concatenate or discard
it silently. The 2,048 such ledger fields include holds; 1,981 are non-held rows.
There are no character-limit overruns among the mapped page-field candidates.
This does not make the unmapped fields compatible or guarantee aggregate budgets.

## Findings and migration gates

### Source precedence and holds — H00.4/H00.5

The 74 literal page/CSV differences consist of 36 DO NOT BUILD, 34 LEAVE BLANK,
two BUILD FROM THE POLICY TEXT instruction wrappers and two policy-file references.
They are not 74 conflicting visitor-copy rewrites. The page files explicitly add
hold behavior; the CSV omits those wrappers. Pages 058/059 point to the actual
`058_policy-text.md` / `059_policy-text.md` files, while the CSV retains older names.
Page-file precedence is recorded; do not publish either set of instructions.
No other page-copy row differs under escaped-pipe table decoding.

All original 72 holds remain individually tracked. Page 001's populated B11 cards
remain additionally subject to D04: the overview says approved cases are pending.
Older technical notes prohibiting ABN do not override D03/current user instructions.
The legal 24-hour wording and marketing 72-hour process remain D05; no legal text
was rewritten. Missing image-workbook information remains D08 for H00.4/H02.

### Executable blocks and page variants — H02

The current schema supports 23 composer types. The 13 other types used by source
pages are B09, B11, B13, B14, B18, B19, B30, B31, B32, B33, B34, B35 and B37.
They have generic saved-draft capability, not dedicated publishable contracts.
B33-B35 have a separate quote implementation but no reusable CMS form contract.
A type appearing only in a held/omitted source field is not authorization to build
or publish that field. Full 44-type/20-family acceptance remains a separate track.

Supported types also have structural gaps: B03 gets card titles/summaries from
shared services; B05 cannot preserve authored geographic groups/helpers; B06 has
flat items rather than shared grouped checklist tasks; B16 lacks per-link summaries;
B20 generates block titles rather than authored/actual policy-clause contents;
B25/B26 lack supplied multi-filter/result-card overrides and real pagination;
B36 lacks helpers/mailto; B38 generates groups rather than authored introductions;
B40 cannot accept label/explanation items. All per-field dispositions and local
source variants are in the ledger rather than inferred from a saved type count.

Reserved homepage/services/location/editorial-listing renderers have additional
restrictions: homepage handles only B01/B03/B10/B21/B17, services directory only
B01/B03, and other special renderers omit generic structured block paths. Adding a
registered block to their saved layouts is not proof it appears on the page. H02
must verify each required page-family variant end to end.

### Exact Markdown, dates, sources and capacity — H01/H02/H07

All 200 posts exceed the generic 2,500-character body field. None exceeds the
single-heading-per-section 24-section count, and no audited paragraph span exceeds
2,500 characters; those bounds do not solve lossless rendering. Current B21 sections
are plain text with one optional list and detached published-page links. All posts
need preservation of inline links; 113 contain tables; 82 contain external links.
The complete scan found 2,462 internal links, 2,170 same-body anchors, 174 external
links, 8,767 list lines, 1,008 table lines and 3,024 emphasis-bearing lines. Current
B21 renders Markdown punctuation literally; do not flatten the final supplied text.
A sanitized lossless editorial representation/renderer and editor round trip must
be designed within the existing versioned CMS before imports.

All posts have one H1 and April Soriano / Operations Manager in frontmatter; all
metadata/heading lengths fit the checked current limits. Genuine publication,
update, review and source-retrieval/claim-review facts are not supplied in that
frontmatter. Existing publication guards require actual review dates and verified
sources; inventing dates or marking source review from supplied status is invalid.
B23 currently displays a separate review date, which must be reconciled with the
handoff's visible-byline requirement while retaining internal approval evidence.
B24 URL validation rejects query strings/fragments; preserve external body links
and source addresses rather than silently stripping them to satisfy validation.

Eight authored local anchors differ from a naive punctuation-removal slugger
(apostrophes become hyphen boundaries in those supplied targets). These are
implementation candidates, not confirmed broken source links: preserve the exact
anchor destinations and assign compatible section IDs/aliases, then perform actual
anchor checks in H00.4/H07. Details are in each affected blogs.json entry.

A naive six-separate-required-blocks-per-A12-post import needs 1,200 block records
for the 200 posts, before existing blocks and 61 pages. Both creation and draft
import enforce a 1,000-block collection cap. H01/H02/H07 need a measured capacity
and storage/import design, including safe sharing only where editorial ownership
allows it. Do not bypass or raise the guard without checking the actual inventory,
payload limits, performance and approval dependencies.

### Pricing, tools, policy, media and search — H02/H04/H05/H08

Actual probes confirm that B08 rejects currency and B36 rejects the supplied email
links. B08 currency appears on pages 001, 002, 003, 014, 016, 017, 018, 019 and 037.
Cost-factor pairs also cannot use its current item model. Price text must stay out
of public imports until a reviewed versioned contract supports the supplied values;
H05 still needs the full reference pricing matrix. No calculator formula is inferred.

B04's current submit-only published-locality finder does not model the national
selected Yes/Ask flow or all thirteen supplied B04 fields. B09 is pending. Saved
QuoteDetails lacks kitchens/living counts and detailed extra quantities/options.
The exact brief's tool selections, stable locality reconciliation and lossless quote
transfer remain H04/H05 work; postcode is never identity.

Media controls are only exposed/rendered for the special homepage hero. A generic
`media` JSON field alone does not deliver service heroes, section or card images.
H00.4 must join all image mappings and check unsupported slots/missing metadata;
H02 must extend actual editors/renderers and preserve original alt/caption wording.
No image was uploaded or exposed publicly.

Both policy bodies exceed 2,500 characters and depend on B37, which is pending.
Their actual clause headings are plain text, not Markdown # headings. Generate
contents from the real clauses without rewriting legal text or publishing wrapper
instructions. Accessibility remains explicitly held. The code-owned 404 lacks the
supplied copy and public site search; H08 must verify real 404/noindex behavior and
published-only search. No WordPress/live-site changes are implied by source notes.

## Verification and exact next task

Passed exhaustive source key/count/hold reconciliation, both baseline hashes,
200 unique blog slugs/authors, body-line coverage and static code fingerprints.
Offline executable probes passed B08 pricing rejection, B36 mailto rejection,
B40 item rejection, B21 size/literal Markdown, bare-anchor rejection, pending types
and six required A12 slots. All 11 artifacts reproduced byte-for-byte on rerun.
Focused TypeScript probe lint, Python syntax/escaped-pipe/balanced-link checks,
ledger identity/hold/readiness checks, documentation links and git diff --check passed.
A full app build/browser/hosted run is not a required check for these offline audit
scripts; no application/runtime code changed. No active data backup/apply/rollback
receipt exists because no active data was read or mutated. Git edits from the prior
checkpoint are retained; no commit, push or deployment performed.

Exact next task: H00.3 read-only inventory of actual workspace pages, services,
blocks, templates, site settings, localities and published snapshots, plus code route
ownership. Distinguish persisted source records from compatibility bootstraps; the
raw document and repository-derived view must not be conflated. Record stable IDs,
revisions, snapshot/dependency hashes and existing drafts without copying secrets
or private auth/lead records into tracked artifacts. Then H00.4 joins this inventory
with every source field/link/image and reports collisions before any import.
