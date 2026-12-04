export interface Comparison { columns: string[]; rows: { label: string; cells: string[] }[] }
export interface StructuredFields { comparison?: Comparison }
export const itemBlockTypes = ["B02", "B06", "B07", "B10", "B15"];
export const linkBlockTypes = ["B05", "B16", "B27", "B36", "B38"];
export function validateStructuredFields(type: string, input: Record<string, unknown>): StructuredFields {
  if (input.comparison === undefined) return {};
  if (type !== "B22") throw new Error("Comparison data belongs in B22.");
  const value = input.comparison as Comparison;
  const text = (v: unknown, max: number) => { if (typeof v !== "string" || !v.trim() || v.length > max) throw new Error("Complete every comparison heading and cell with plain text."); return v.trim(); };
  if (!value || !Array.isArray(value.columns) || value.columns.length < 2 || value.columns.length > 5 || !Array.isArray(value.rows) || value.rows.length < 1 || value.rows.length > 30) throw new Error("Use 2–5 comparison columns and 1–30 criteria.");
  const columns = value.columns.map(v => text(v, 120));
  if (new Set(columns).size !== columns.length) throw new Error("Comparison column headings must be distinct.");
  const rows = value.rows.map(row => {
    if (!row || !Array.isArray(row.cells) || row.cells.length !== columns.length) throw new Error("Every comparison criterion needs one cell per column.");
    return { label: text(row.label, 150), cells: row.cells.map(v => text(v, 1000)) };
  });
  return { comparison: { columns, rows } };
}
/** The same IDs are used by both renderers and the generated contents block. */
export function blockSectionId(blocks: { type: string }[], index: number) {
  const type = blocks[index].type;
  return (type === "B06" ? "scope" : `block-${type.toLowerCase()}`) + (blocks.slice(0, index).some(b => b.type === type) ? `-${index}` : "");
}
