# Frontend CMS functionality audit

Date: 5 December 2026. Static source audit; no runtime/browser or database verification performed.

The site does not yet meet complete backend ownership of public content.

Confirmed gaps:
- SiteShell imports navigation/contact from config; utility text, footer sections, CTA labels and destinations remain in JSX. G01-G04 library records do not drive these global components.
- Homepage composition edits main block text, but block-renderer.tsx fixes hero image/alt/caption, hero note, CTA labels/destinations, services CTA and coverage CTA in code. Service cards are limited to six in code.
- Services directory loads published services but its introduction, metadata, grouping presentation and card action wording are fixed.
- Location directory pages use route JSX; LocationFinder recognizes Sydney/2000 with a hardcoded match list. No general backend locality search/configuration.
- EditorialIndex loads published articles but introductions and cross-navigation labels are fixed. Blog metadata is fixed in its route.
- Quote route introduction/metadata and QuoteForm labels, options, steps, notices and actions are code-owned. Submission is disabled and contact fields are not persisted/transmitted. Requires a separately approved delivery/privacy implementation.
- Only 23/40 content contracts have reusable composer support. B09, B11-B14, B18-B19, B28-B35, B37 and B39 lack reusable support (some have dedicated route implementations). See BLOCK-COVERAGE.md for precise distinctions.
- Pending block records expose generic text editing, not dedicated functional editors. Saved record coverage must not be confused with functional coverage.
- Template reference registration does not connect all 20 page families to public routes; required renderer/family publication holds remain.
- Large directory/result pagination and shared scope/checklist printing remain open.

Implementation target: every public route resolves a managed published page snapshot; global shell resolves published site settings; block schemas expose every displayed text/media/action field; typed actions preserve quote context and safe URL validation. Add asset selection/alt/caption controls and backend collection settings where output is generated. Keep behavior/validation in code while allowing approved content/options/actions through validated schemas.

Suggested order: global settings and route ownership inventory; complete existing blocks including homepage media/actions; migrate static route shells/directories; finish missing contracts and family wiring; configure quote delivery; run frontend-to-editor field parity and draft/publication checks on every route.

Exact next step: inventory every visible field/action by route and renderer, then implement a versioned global settings model and complete homepage block media/action schemas. Do not claim full CMS acceptance before runtime parity verification.

5 December implementation update: shared header/footer controls and /services directory CMS ownership are implemented. Existing audit bullets describe the initial findings. Current services copy/metadata/breadcrumb/cards now use backend snapshots; locations/finder and editorial listing shells remain next. See PROJECT-STATUS.md for verification/limits.

5 December update: existing location/state/Sydney page shells and finder wording now use CMS snapshots; finder matching reads geography tables instead of hardcoded Sydney aliases. Geography register authoring/import and broader locality creation remain open, as do editorial listing shells and pending specialist blocks.

5 December update: guide/blog/service-guide listing shells now use CMS snapshots, including search/filter/result/reset/type/empty copy and navigation. Quote-page/form controls, specialist blocks and full scale/hosted acceptance remain open.
