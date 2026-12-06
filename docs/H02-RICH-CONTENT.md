# H02 rich-content implementation

## Current checkpoint - H02 rich editor roundtrips verified; policy contracts next, 6 December 2026

H02 remains in progress; H01 remains accepted locally. The rich-content model,
renderer, both studios' fields and page-inspector serialization are implemented.
Original Markdown is retained verbatim; data-only rendering supports emphasis,
nested lists, tables and authored heading anchors. Exact sentence spans preserve
underlying copy. Versioned source transforms cover Markdown, explicit scope status
labels and receipt-backed sentence links. Publication checks fragments/dependencies;
rollback detects incoming Markdown links. No active content or geography apply.

Verified before interruption: 56 tests, TypeScript, full ESLint, production build,
isolated HTTP saves/private preview/public snapshot separation, responsive public
browser checks at 390/743/1440px, and full route/privacy regression. All 200 supplied
blog bodies pass exact validator/source-projection checks: 4,806 links, 126 tables,
2,170 local contents links; eight authored apostrophe anchors retain aliases.
One actual supplied sentence-link projection also passes. Main revision 9 remains
unchanged by eight GET-only freshness reads. See H02-RICH-CONTENT.md and h02-rich/.

Block Studio and Page Studio rich editor checks now pass on disposable fixtures.
Page Studio saved raw Markdown byte-for-byte, retained sentence quote/ranges and
query destinations after reload, and rendered the saved copy in its embedded preview.
H02 remains open. Exact next task: implement B18/B37 policy/reassurance contracts,
approved clause references and generated policy contents, preserving all source holds.
Then remaining evidence/brand/partner/quote/404/media variants and native print QA.

Preserve all existing drafts/snapshots, source bytes, 20 tracker bindings, 72 original
holds and 18 proof holds. Staging remains non-indexable; CRM delivery disabled.
Launch requires explicit approval. Future active applies require fresh scoped backup.

Implementation: src/lib/blocks/rich-content.ts, rich-publication.ts, handoff-evidence.ts; shared content renderer and rich-fields editor. The existing CMS command/store authority remains unchanged. No database migration or second content store was introduced. Raw HTML/media embeds and unsafe link schemes are rejected. Heading offsets cannot flatten hierarchy; missing/duplicate fragments are publication errors. Specialised layouts reject unsupported sentence-link fields.

Evidence: h02-rich/source-corpus.json, http-verification.json, browser-verification.json, route-regression.json and freshness before/after. Evidence fields increased from 7,118 to 7,468 by adding 350 exact source table-cell receipts for 175 sentence mappings. Historical receipts remain historical; originals are unchanged. Source parsing is capability verification, not business/source approval or active import.
