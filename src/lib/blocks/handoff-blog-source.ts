import { createHash } from "node:crypto";
import { handoffBlogBodyId, handoffBlogPageId, handoffBlogSlot, handoffBlogTemplate, handoffBlogTemplateId } from "./editorial";
import type { ImportEvidence } from "./handoff-evidence";
import type { ImportOperation } from "./handoff-import";

type EvidenceField = ImportEvidence["fields"][number];
type ReadField = (field: EvidenceField) => unknown;

export function handoffBlogSource(itemId: string, evidence: ImportEvidence, sources: ReadonlyMap<string, Uint8Array>, read: ReadField, serviceId: string) {
  const fields = new Map(evidence.fields.filter(row => row.itemId === itemId).map(row => [row.id, row]));
  const body = fields.get(itemId + ":B21:body");
  const bytes = body && sources.get(body.source.path);
  if (!/^blog-[A-Z][1-9]\d{0,2}$/.test(itemId) || !body || !bytes ||
      body.source.end !== bytes.length || createHash("sha256").update(bytes).digest("hex") !== body.source.sha256 ||
      evidence.holds.some(row => row.itemId === itemId)) {
    throw new Error("A handoff article needs its complete original Markdown file and source disposition.");
  }
  const source = { ...body.source, start: 0, end: bytes.length };
  function metadata(key: string) {
    const field = fields.get(itemId + ":META:" + key);
    if (!field || field.source.path !== source.path || field.source.sha256 !== source.sha256 || field.source.end > body!.source.start) {
      throw new Error("Missing original frontmatter for " + key + ".");
    }
    const value = read(field);
    if (typeof value !== "string" || !value) throw new Error("Invalid source frontmatter for " + key + ".");
    return value;
  }
  const postId = metadata("post_id");
  const path = metadata("slug");
  const markdown = read(body);
  if (itemId !== "blog-" + postId || path !== evidence.routes[itemId] || typeof markdown !== "string" || !markdown.trim()) {
    throw new Error("Article identity, destination or body does not match the handoff.");
  }
  const id = handoffBlogPageId(postId), bodyId = handoffBlogBodyId(postId);
  const title = metadata("title"), author = metadata("author"), authorRole = metadata("author_title");
  const focusKeyword = metadata("target_keyword");
  const handoff = { postId, title, author, authorRole, cluster: metadata("cluster"), mainServicePath: metadata("main_service_page") };
  const projection = (pointer: string, key: string) => ({ pointer, fieldId: itemId + ":META:" + key });
  const blockOperation: ImportOperation = {
    kind: "blocks", id: bodyId, version: null, itemId, source,
    content: { id: bodyId, type: "B21", title, eyebrow: "", body: "", items: [], links: [],
      richBody: { schema: 1, markdown, headingOffset: 0 },
      authorReview: { author, authorRole, reviewer: "", reviewerRole: "", reviewedOn: "" },
    },
    projections: [projection("/title", "title"), projection("/authorReview/author", "author"), projection("/authorReview/authorRole", "author_title"),
      { pointer: "/richBody", fieldId: body.id, transform: { kind: "markdown-v1", headingOffset: 0 } }],
  };
  const pageOperation: ImportOperation = {
    kind: "pages", id, version: null, itemId, source,
    content: { id, template: handoffBlogTemplateId, path, serviceId, title: metadata("seo_title"), description: metadata("meta_description"), intent: focusKeyword,
      placements: [{ slot: handoffBlogSlot.id, type: handoffBlogSlot.block, enabled: true, ref: bodyId }],
      article: { kind: "blog", focusKeyword, publishedOn: "", updatedOn: "", handoff },
    },
    projections: [projection("/path", "slug"), projection("/title", "seo_title"), projection("/description", "meta_description"),
      projection("/intent", "target_keyword"), projection("/article/focusKeyword", "target_keyword"), projection("/article/handoff/postId", "post_id"),
      projection("/article/handoff/title", "title"), projection("/article/handoff/author", "author"), projection("/article/handoff/authorRole", "author_title"),
      projection("/article/handoff/cluster", "cluster"), projection("/article/handoff/mainServicePath", "main_service_page")],
  };
  return { postId, handoff, body: blockOperation, page: pageOperation, original: source };
}

export function handoffBlogTemplateOperation(source: ReturnType<typeof handoffBlogSource>): ImportOperation {
  if (source.postId !== "A1") throw new Error("Bind the shared handoff article layout to the first source article.");
  return { kind: "templates", id: handoffBlogTemplateId, version: null, itemId: "blog-A1", source: source.original,
    content: structuredClone(handoffBlogTemplate), projections: [] };
}
