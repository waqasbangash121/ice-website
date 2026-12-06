import { readFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { ImportEvidence } from "../src/lib/blocks/handoff-evidence";
/** Re-derive evidence from the fixed preserved ZIP before use; never trust a batch's own policy. */
export async function loadHandoffEvidence() {
  await promisify(execFile)("python3", ["scripts/build-handoff-import-evidence.py"], { maxBuffer: 10000 });
  const raw = JSON.parse(await readFile(".data/handoff-imports/evidence.json", "utf8")) as ImportEvidence & { sources: Record<string, string> };
  const { sources: encoded, ...evidence } = raw;
  const sources = new Map(Object.entries(encoded).map(([path, bytes]) => [path, Buffer.from(bytes, "base64")]));
  return { evidence, sources };
}
