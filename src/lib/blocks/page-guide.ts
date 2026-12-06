import type { PageComposition, TemplateSlot } from "./schema";
import type { BuilderBlock } from "./builder-model";
export interface GuideIssue { key: string; label: string; slot?: string; blockId?: string }
const sectionNames: Record<string, string> = { B01:"Introduction", B02:"Key facts", B03:"Service catalogue", B04:"Location finder", B06:"Service scope", B07:"Extras", B08:"Pricing guidance", B10:"Process", B15:"FAQs", B16:"Related links", B17:"Quote handoff", B19:"Printable checklist", B21:"Text", B40:"Local context" };
export function pageGuideIssues(page: PageComposition, slots: TemplateSlot[], blocks: Record<string, BuilderBlock>, dirty: boolean, owner: string, source: string): GuideIssue[] {
  const issues: GuideIssue[] = [];
  if (dirty) issues.push({ key: "unsaved", label: "Save your latest page and block changes." });
  if (!page.title.trim() || !page.description.trim() || !page.intent.trim()) issues.push({ key: "metadata", label: "Complete the page title, description and purpose in Settings & SEO." });
  if (!owner.trim() || !source.trim()) issues.push({ key: "provenance", label: "Add a responsible owner and source in Settings & SEO." });
  for (const [index, slot] of slots.entries()) {
    const section = `section ${index + 1} (${sectionNames[slot.block] || slot.block})`;
    const placement = page.placements.find(p => (p.slot || p.type) === slot.id);
    if (slot.rule === "R" && (!placement?.enabled || !placement.ref)) { issues.push({ key: slot.id, slot: slot.id, label: `Choose content for required ${section}.` }); continue; }
    if (!placement?.enabled) continue;
    const block = blocks[placement.ref];
    if (!block || block.type !== placement.type) issues.push({ key: slot.id, slot: slot.id, label: `Choose a matching block for ${section}.` });
    else if (!block.publishedRevision || block.status !== "published") issues.push({ key: `block-${slot.id}`, slot: slot.id, blockId: block.id, label: `Review and publish the latest version of “${block.title}”.` });
  }
  return issues;
}
