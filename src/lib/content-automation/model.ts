import { sourceUrl, type EditorialSource } from "@/lib/blocks/editorial";
export const promptVersion = "ice-editorial-1";
export interface ContentTopic {
  id: string; title: string; serviceId: string; kind: "guide" | "blog"; path: string;
  focusKeyword: string; intentKey: string; intent: string; audience: string; angle: string;
  brief: string; approvedFacts: string; briefApproved: boolean; author: string; reviewer: string;
  sources: EditorialSource[];
}
export interface ContentJob {
  id: string; scope: string; topic_id: string; state: string; payload: ContentTopic; base: import("@/lib/blocks/draft-import").DraftBundle["base"] | null;
  result: unknown; issues: string[]; actor: string; attempt: number; deliveries: number; lease: string; cancel_requested: boolean; error_code: string | null; page_id: string | null; updated_at: string;
  reservedMicros?: number;
}
const text = (input: unknown, limit: number) => { if (typeof input !== "string" || !input.trim() || input.length > limit || /<\/?[a-z][^>]*>/i.test(input)) throw new Error(`Enter plain text, at most ${limit} characters.`); return input.trim(); };
export const normalizedIntent = (input: string) => input.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).filter(w => !["a", "an", "the", "for", "and"].includes(w)).sort().join(" ");
export function parseTopic(value: unknown): ContentTopic {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Enter a content brief.");
  const input = value as Record<string, unknown>;
  if (/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b|\b(?:sk-|sb_secret_)[a-z0-9_-]{12,}|\b(?:password|api[_ -]?key|quote[_ -]?token)\s*[:=]/i.test(JSON.stringify(input))) throw new Error("Remove contact details and secrets from the editorial brief.");
  const id = text(input.id, 60); if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error("Use a lowercase topic ID.");
  if (input.kind !== "guide" && input.kind !== "blog") throw new Error("Only guides and blogs can be generated.");
  const serviceId = text(input.serviceId, 80); const path = text(input.path, 200);
  if (!(input.kind === "guide" ? new RegExp(`^/guides/${serviceId}/[a-z0-9]+(?:-[a-z0-9]+)*$`) : /^\/blog\/[a-z0-9]+(?:-[a-z0-9]+)*$/).test(path)) throw new Error("Use the canonical guide/service/article or blog/article path.");
  const focusKeyword = text(input.focusKeyword, 120);
  if (input.briefApproved !== true) throw new Error("A human must approve the source brief before commissioning generation.");
  if (!Array.isArray(input.sources) || !input.sources.length || input.sources.length > 12) throw new Error("Supply between one and twelve source references.");
  const sources: EditorialSource[] = input.sources.map((raw, i) => { const s = raw as Record<string, unknown>; return { id: `source-${i + 1}`, title: text(s.title, 200), publisher: text(s.publisher, 160), url: sourceUrl(s.url), applicability: text(s.applicability, 800), retrievedOn: "", claims: [], reviewed: false }; });
  return { id, kind: input.kind, serviceId, path, title: text(input.title, 150), focusKeyword, intentKey: `${serviceId}:${normalizedIntent(focusKeyword)}`, intent: text(input.intent, 500), audience: text(input.audience, 300), angle: text(input.angle, 500), brief: text(input.brief, 6000), approvedFacts: text(input.approvedFacts, 6000), briefApproved: true, author: text(input.author, 120), reviewer: text(input.reviewer, 120), sources };
}
