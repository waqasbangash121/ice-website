import { CompositionInputError } from "./schema";
import type { HandoffImport } from "./handoff-import";

const waves = ["001-017", "018-036", "037-048", "049-057", "058-061"] as const;
const pageNumber = (n: number) => String(n).padStart(3, "0");

/** The key names one source page or one complete documented rollout wave. */
export function h06CompositionItems(key: string): string[] | undefined {
  const page = /^h06-page-(\d{3})-drafts(?:-r[1-9]\d*)?$/.exec(key)?.[1];
  if (page && Number(page) >= 1 && Number(page) <= 61) return ["page-" + page];
  const wave = /^h06-wave-(\d{3}-\d{3})-drafts(?:-r[1-9]\d*)?$/.exec(key)?.[1];
  const range = waves.find(candidate => candidate === wave);
  if (!range) return;
  const [first, last] = range.split("-").map(Number);
  return Array.from({ length: last - first + 1 }, (_, index) => "page-" + pageNumber(first + index));
}

export function validateH06MainBatch(batch: HandoffImport) {
  if (batch.schema !== 1 || batch.sourceVersion !== "2026-12-05" || !Array.isArray(batch.operations) || !batch.operations.length) {
    throw new CompositionInputError("Main H06 writes need a source-bound draft batch.");
  }
  const legacy = /^h06-first-wave-(page-00[1-9]|page-01[0-7])-blocks$/.exec(batch.key)?.[1];
  if (legacy && batch.operations.every(op => op.kind === "blocks" && op.version === null && op.itemId === legacy)) return;

  const items = h06CompositionItems(batch.key);
  if (!items || batch.operations.some(op => !items.includes(op.itemId) ||
      !(op.kind === "pages" ? op.version === null || Number.isSafeInteger(op.version) && op.version >= 0
        : (op.kind === "blocks" || op.kind === "templates" && /^handoff-layout-/.test(op.id)) && op.version === null))) {
    throw new CompositionInputError("Main H06 writes are limited to one named page or a documented draft wave.");
  }
  const pageOperations = batch.operations.filter(op => op.kind === "pages");
  if (pageOperations.length !== items.length || pageOperations.some((op, index) => op.itemId !== items[index])) {
    throw new CompositionInputError("Include exactly one draft page per selected source item, in rollout order.");
  }
}
