import { createHash } from "node:crypto";
import { CompositionInputError, type ManagedTemplate } from "./schema";

/** Normalize key order because Postgres JSONB can reorder object keys. */
export function sourceLayoutSignature(family: string, slots: ManagedTemplate["placements"]): string {
  const placements = slots.map(({ id, block, rule, contract }) => ({ id, block, rule, contract }));
  return createHash("sha256").update(JSON.stringify([family, placements])).digest("hex").slice(0, 16);
}

/** Identical slot contracts share a layout. Every page still retains its own source receipt. */
export function sourceLayout(bytes: Uint8Array, itemId: string, route: string): ManagedTemplate {
  const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes).replaceAll("\r\n", "\n");
  const family = text.match(/^- \*\*Template:\*\* (A\d\d) /m)?.[1];
  const number = text.match(/^- \*\*Page number:\*\* (\d{3}) of 61$/m)?.[1];
  const path = text.match(/^- \*\*URL path:\*\* `([^`]+)`$/m)?.[1];
  const copy = text.match(/^## Copy, in template order\n([\s\S]*?)(?=^## )/m)?.[1];
  if (!family || !number || itemId !== "page-" + number || path !== route || !copy) {
    throw new CompositionInputError("Layout source page number, route or copy section differs.");
  }
  const headings = [...copy.matchAll(/^### (B\d\d) (.+)$/gm)];
  if (!headings.length) throw new CompositionInputError("Layout has no supplied block order.");
  const placements = headings.map(([, block, label], index) => {
    const rule = label.match(/\((required|conditional|optional)\b/)?.[1];
    if (!rule) throw new CompositionInputError("Unrecognised source slot rule.");
    return { id: "source-" + index, block, rule: { required: "R", conditional: "C", optional: "O" }[rule]!, contract: "Exact original source order" };
  });
  const signature = sourceLayoutSignature(family, placements);
  return {
    id: `handoff-layout-${family.toLowerCase()}-${signature}`,
    name: `Supplied ${family} layout ${signature}`, description: "Page slots in original handoff order.",
    referenceId: family, placements,
  };
}
