import { createHash } from "node:crypto";
import { importBaseline, importHash, type HandoffImport, type ImportOperation, type ImportServices } from "../src/lib/blocks/handoff-import";
import type { ImportEvidence } from "../src/lib/blocks/handoff-evidence";
import { slotsFor, type CompositionStore, type BlockContent } from "../src/lib/blocks/schema";
export function syntheticBatch(store: CompositionStore, services: ImportServices, inputs: Omit<ImportOperation, "source" | "projections">[], key = "handoff-synthetic-001") {
  const evidence: ImportEvidence = { schema: 1, originalSha256: "synthetic-test-only", fields: [], holds: [], bindings: {}, routes: {} };
  const sources = new Map<string, Uint8Array>();
  const operations: ImportOperation[] = inputs.map((input, index) => {
    const bytes = Buffer.from(JSON.stringify(input.content)); const path = `synthetic-${index}.json`;
    sources.set(path, bytes); evidence.routes[input.itemId] = input.kind === "pages" ? String(input.content.path) : evidence.routes[input.itemId] || "/synthetic";
    const source = { path, sha256: createHash("sha256").update(bytes).digest("hex"), start: 0, end: bytes.length };
    const projections: ImportOperation["projections"] = [];
    function walk(value: unknown, pointer: string) {
      if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, `${pointer}/${k.replace(/~/g, "~0").replace(/\//g, "~1")}`);
      else {
        const id = `${index}:${pointer}`;
        evidence.fields.push({ id, itemId: input.itemId, block: input.kind === "blocks" ? String(input.content.type) : "META", source, format: "json", pointer });
        projections.push({ pointer, fieldId: id });
      }
    }
    walk(input.content, ""); return { ...input, source, projections };
  });
  const batch: HandoffImport = { schema: 1, key, sourceVersion: "synthetic-test-only", evidenceHash: importHash(evidence), baseline: importBaseline(store, services), operations };
  return { batch, evidence, sources };
}
export function cycleFixture(store: CompositionStore, services: ImportServices) {
  const block = (id: string, type: BlockContent["type"], href?: string): BlockContent => ({ id, type, title: `Synthetic ${id}`, eyebrow: "", body: "Synthetic private test content", items: [], links: href ? [{ label: "Synthetic next", href }] : [] });
  const blocks = [block("cycle-intro", "B01"), block("cycle-list", "B26"), block("cycle-link-a", "B16", "/synthetic-b/"), block("cycle-link-b", "B16", "/synthetic-a/")];
  const inputs: Omit<ImportOperation, "source" | "projections">[] = blocks.map(content => ({ kind: "blocks", id: content.id, version: null, itemId: content.id.endsWith("b") ? "page-b" : "page-a", content: { ...content } }));
  for (const letter of ["a", "b"]) {
    const content = { id: `cycle-page-${letter}`, template: "A09", path: `/synthetic-${letter}/`, serviceId: "", title: `Synthetic ${letter}`, description: "Synthetic private cycle test", intent: "Synthetic test", placements: slotsFor("A09").map(s => ({ slot: s.id, type: s.block, ref: s.block === "B01" ? "cycle-intro" : s.block === "B26" ? "cycle-list" : s.block === "B16" ? `cycle-link-${letter}` : "", enabled: s.rule === "R" })) };
    inputs.push({ kind: "pages", id: content.id, version: null, itemId: `page-${letter}`, content });
  }
  return syntheticBatch(store, services, inputs, "handoff-cycle-001");
}
