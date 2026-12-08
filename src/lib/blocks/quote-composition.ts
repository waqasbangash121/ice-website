import type { BlockContent, PageComposition } from "./schema";
import type { QuoteExperienceFields } from "./quote-experience";

export const isQuoteBlock = (type: string) => ["B33", "B34", "B35"].includes(type);

// Callers supply published snapshots or authenticated preview drafts. Never look
// up a draft here, and never let an unplaced/disabled record supply public copy.
export function quoteCompositionCopy(page: PageComposition, blocks: BlockContent[]): QuoteExperienceFields {
  const copy: QuoteExperienceFields = {};
  for (const placement of page.placements) {
    if (!placement.enabled || !isQuoteBlock(placement.type)) continue;
    const block = blocks.find(block => block.id === placement.ref && block.type === placement.type);
    if (!block) continue;
    if (block.type === "B33" && !copy.quoteForm && block.quoteForm) copy.quoteForm = block.quoteForm;
    if (block.type === "B34" && !copy.quoteSummary && block.quoteSummary) copy.quoteSummary = block.quoteSummary;
    if (block.type === "B35" && !copy.quoteRecovery && block.quoteRecovery) copy.quoteRecovery = block.quoteRecovery;
  }
  return copy;
}
