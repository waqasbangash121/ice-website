import type { EditorialSection } from "./editorial";
import type { ImportEvidence } from "./handoff-evidence";

type SourceField = ImportEvidence["fields"][number];

/** The supplier's subheadings, paragraphs and list items occur in reading order. */
export function editorialSectionSource(
  itemId: string,
  fields: SourceField[],
  read: (field: SourceField) => string,
) {
  const rows = fields.filter(field => field.itemId === itemId && field.block === "B21"
    && !/:sentence-|:button-/.test(field.id)).sort((a, b) => a.source.start - b.source.start);
  const sections: EditorialSection[] = [];
  const copy: { pointer: string; fieldId: string }[] = [];
  const structure: { pointer: string; fieldId: string; value: string | number | boolean }[] = [];
  for (const row of rows) {
    const label = row.id.slice((itemId + ":B21:").length);
    const value = read(row);
    if (/^Subheading \d+$/.test(label)) {
      const index = sections.length;
      const id = "source-" + itemId + "-section-" + (index + 1);
      sections.push({ id, heading: value, paragraphs: [] });
      copy.push({ fieldId: row.id, pointer: "/sections/" + index + "/heading" });
      structure.push({ fieldId: row.id, pointer: "/sections/" + index + "/id", value: id });
      continue;
    }
    const section = sections.at(-1);
    if (!section) throw new Error("A source section must begin with a subheading: " + row.id);
    const prefix = "/sections/" + (sections.length - 1);
    if (/^Paragraph \d+$/.test(label)) {
      copy.push({ fieldId: row.id, pointer: prefix + "/paragraphs/" + section.paragraphs.length });
      section.paragraphs.push(value);
    } else if (/^List item \d+$/.test(label)) {
      if (!section.list) {
        section.list = { ordered: false, items: [], afterParagraphs: section.paragraphs.length };
        structure.push({ fieldId: row.id, pointer: prefix + "/list/ordered", value: false },
          { fieldId: row.id, pointer: prefix + "/list/afterParagraphs", value: section.paragraphs.length });
      }
      if (section.paragraphs.length !== section.list.afterParagraphs)
        throw new Error("Multiple separated lists require independent source blocks: " + row.id);
      copy.push({ fieldId: row.id, pointer: prefix + "/list/items/" + section.list.items.length });
      section.list.items.push(value);
    } else {
      throw new Error("Unrecognised editorial source field: " + row.id);
    }
  }
  if (!sections.length) throw new Error("No editorial sections for " + itemId);
  return { sections, copy, structure };
}

/** Resolve the handoff's "#section ... in the same order" instruction to real layout anchors. */
export function editorialContentsEntry(
  itemId: string, destination: SourceField, fields: SourceField[], read: (field:SourceField) => string,
) {
  const labels = fields.filter(field => field.itemId === itemId && field.block === "B20"
    && /:Contents link \d+ label$/.test(field.id)).sort((a,b) => a.source.start - b.source.start);
  const index = labels.findIndex(field => field.id === destination.labelFieldId);
  if (destination.itemId !== itemId || destination.block !== "B20" ||
      read(destination) !== "#section (the matching section further down this page, in the same order)" ||
      index < 0 || labels[index].id !== itemId + ":B20:Contents link " + (index + 1) + " label")
    throw new Error("Contents destination requires its ordered source instruction and original label.");
  const label = read(labels[index]);
  const count = (type:string, match: RegExp) => fields.filter(f =>
    f.itemId === itemId && f.block === type && match.test(f.id)).length;
  const sections = count("B21", /:Subheading \d+$/);
  if (sections === labels.length)
    return { label, targetType:"B21", occurrence:0, targetId:"source-" + itemId + "-section-" + (index + 1) };
  const groups = count("B19", /:Group \d+ label$/);
  if (!groups || groups + 1 !== labels.length || !count("B07", /:Heading$/))
    throw new Error("Contents targets do not match original checklist or editorial sections.");
  return index < groups
    ? { label, targetType:"B19", occurrence:0, targetId:"scope-source-" + itemId + "-checklist-group-" + (index + 1) }
    : { label, targetType:"B07", occurrence:0 };
}
