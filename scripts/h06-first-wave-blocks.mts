/** Pure projections for ordinary source blocks shared by H06 rollout waves. */
import assert from "node:assert/strict";
import { pointerValue, sourceHref, sourceValue, type ImportEvidence } from "../src/lib/blocks/handoff-evidence";
import type { ImportOperation } from "../src/lib/blocks/handoff-import";
import type { BlockContent } from "../src/lib/blocks/schema";

export const simpleTypes = ["B01", "B02", "B10", "B17", "B22"] as const;
type SimpleType = typeof simpleTypes[number];
export interface ButtonJoin {
  item_id: string; block: string; field: string; row_id: string;
  label: string; destinations: string[];
}
export interface SentenceJoin {
  item_id: string; block: string; field: string; row_id: string;
  anchor: string; destination: string;
}

export function projectSimpleSource(
  itemId: string, type: string, evidence: ImportEvidence, sources: ReadonlyMap<string, Uint8Array>,
  buttons: readonly ButtonJoin[], sentences: readonly SentenceJoin[],
): ImportOperation {
  if (!simpleTypes.includes(type as SimpleType)) throw new Error("Unsupported simple block " + type);
  const prefix = itemId + ":" + type + ":";
  const fields = evidence.fields.filter(f => f.itemId === itemId && f.block === type && !/:button-|:sentence-/.test(f.id));
  assert.ok(fields.length, prefix + "missing source block");
  assert.ok(!evidence.holds.some(h => h.itemId === itemId && h.block === type), prefix + "held block");
  const byLabel = new Map(fields.map(f => [f.id.slice(prefix.length), f]));
  const projections: ImportOperation["projections"] = [];
  const block: BlockContent = { id: "source-" + itemId + "-" + type.toLowerCase(), type: type as SimpleType, title: "", eyebrow: "", body: "", items: [], links: [], actions: [] };
  function copy(label: string, pointer: string): string {
    const field = byLabel.get(label);
    assert.ok(field, prefix + label);
    const value = sourceValue(field, sources);
    assert.equal(typeof value, "string", field.id);
    projections.push({ fieldId: field.id, pointer });
    return value as string;
  }

  if (type === "B01") {
    block.title = copy("H1", "/title");
    block.body = copy("Lead paragraph", "/body");
    block.eyebrow = copy("Eyebrow", "/eyebrow");
  } else {
    block.title = copy("Heading", "/title");
    if (type === "B17") block.body = copy("Handoff helper", "/body");
    if (type === "B02" || type === "B10") {
      if (type === "B02") block.body = copy("Short answer", "/body");
      for (let i = 0; ; i++) {
        const title = type === "B02" ? `Fact ${i + 1} label` : `Step ${i + 1} title`;
        if (!byLabel.has(title)) break;
        const text = type === "B02" ? `Fact ${i + 1} explanation` : `Step ${i + 1} body`;
        block.items.push({ title: copy(title, `/items/${i}/title`), text: copy(text, `/items/${i}/text`) });
      }
    }
    if (type === "B22") {
      const column = (n: number) => byLabel.has("Column heading " + n) ? "Column heading " + n : "Column " + n + " heading";
      block.note = copy("Assumption note", "/note");
      block.comparison = { columns: [copy(column(1), "/comparison/columns/0"), copy(column(2), "/comparison/columns/1")], rows: [] };
      for (let i = 0; byLabel.has(`Row ${i + 1} label`); i++) {
        const pointer = "/comparison/rows/" + i;
        block.comparison.rows.push({
          label: copy(`Row ${i + 1} label`, pointer + "/label"),
          cells: [copy(`Row ${i + 1} cell 1`, pointer + "/cells/0"), copy(`Row ${i + 1} cell 2`, pointer + "/cells/1")],
        });
      }
    }
  }

  for (const row of buttons.filter(r => r.item_id === itemId && r.block === type)) {
    assert.ok(["CTA label", "Primary CTA", "Secondary CTA"].includes(row.field), row.row_id);
    const i = block.actions!.length;
    const pointer = "/actions/" + i;
    const label = copy(row.field, pointer + "/label");
    assert.equal(label, row.label);
    assert.equal(row.destinations.length, 1);
    const destination = evidence.fields.find(f => f.id === prefix + row.row_id + ":destination");
    assert.ok(destination && destination.labelFieldId === prefix + row.field, row.row_id);
    const href = sourceHref(sourceValue(destination, sources) as string, 0);
    block.actions!.push({ label, href: href.startsWith("#") ? evidence.routes[itemId] + href : href, secondary: row.field === "Secondary CTA" });
    projections.push(
      { fieldId: destination.id, pointer: pointer + "/href", transform: { kind: "source-href-v1", index: 0 } },
      { fieldId: destination.labelFieldId, pointer: pointer + "/secondary", transform: { kind: "action-secondary-v1" } },
    );
  }
  for (const row of sentences.filter(r => r.item_id === itemId && r.block === type)) {
    const mapping = projections.find(p => p.fieldId === prefix + row.field && !p.transform);
    assert.ok(mapping, row.row_id + " requires source text");
    const value = pointerValue(block, mapping.pointer);
    assert.equal(typeof value, "string");
    const text = value as string;
    const start = text.indexOf(row.anchor);
    assert.ok(start >= 0 && text.indexOf(row.anchor, start + row.anchor.length) < 0, row.row_id + " ambiguous anchor");
    block.inlineLinks ??= [];
    projections.push({
      fieldId: mapping.fieldId, pointer: "/inlineLinks/" + block.inlineLinks.length,
      transform: { kind: "inline-link-v1", field: mapping.pointer, start, anchorFieldId: prefix + row.row_id + ":anchor", hrefFieldId: prefix + row.row_id + ":href" },
    });
    block.inlineLinks.push({ field: mapping.pointer, start, end: start + row.anchor.length, quote: row.anchor, href: row.destination });
  }

  // Captions stay with their source media mapping until an actual CMS asset is available.
  for (const f of fields) {
    assert.ok(f.id === prefix + "Photo caption" || projections.some(p => p.fieldId === f.id), "Missing field projection: " + f.id);
  }
  const first = fields[0].source;
  return { kind: "blocks", itemId, id: block.id, version: null,
    source: { ...first, start: 0, end: sources.get(first.path)!.length }, content: { ...block }, projections };
}
