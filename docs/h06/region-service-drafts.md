# H06 regional service draft identities

The original ZIP supplies 15 new A06 regional service page identities. For pages
019, 021–022, 024–025 and 027–036, the CMS accepts a draft with the supplied
canonical path, the corresponding existing catalogue service and the original
A06 slot layout. The stable private page ID is `h06-page-NNN`. Each source
pathname and page digest is checked against the original ZIP in
`tests/h06-region-drafts.test.mts`. There is no locality or region ID created by
this operation.

Existing Sydney pages 018 and 020 keep their stored paths, record IDs and
`planning-sydney-nsw` binding. A new region draft cannot borrow that locality.
Its page identity and context are immutable through normal content saves, and
template changes, approval and publication are blocked for the pending regional
IDs. The team can edit the private content and verify it before the register work.

To release these drafts, reconcile the actual region records and their sourced
relationships, then implement and verify the scoped context transition with
current CMS revisions and a backup. The coverage CSV's city destinations alone
do not establish that relationship. See `docs/HANDOFF-ROUTE-IDENTITIES.md` and
`docs/handoff-identities/conflicts.json` (I02). No geography table, historical
locality or public routing rule changed in this step.
