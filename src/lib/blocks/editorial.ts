import { canonicalPath } from "../canonical-url";
import { serviceDate } from "../quote/service-date";
import { markdownText, parseMarkdown } from "./rich-content";

/** Bounded, data-only editorial contracts. Plain sections remain data-only; the separate rich-body contract parses Markdown without HTML. */
export interface EditorialSection { id: string; heading: string; paragraphs: string[]; list?: { ordered: boolean; items: string[]; afterParagraphs?: number }; links?: { label: string; href: string }[] }
export interface AuthorReview { author: string; authorRole: string; reviewer: string; reviewerRole: string; reviewedOn: string }
export interface EditorialSource { id: string; title: string; publisher: string; url: string; retrievedOn: string; applicability: string; claims: string[]; reviewed: boolean }
export const handoffBlogTemplateId = "handoff-blog-article";
export const handoffBlogSlot = { id: "source-article", block: "B21", rule: "R", contract: "Retain the complete source Markdown, including its title, contents, body and source links." } as const;
export const handoffBlogTemplate = { id: handoffBlogTemplateId, name: "Handoff Markdown article", description: "One source-bound Markdown body per supplied article. Editorial evidence is reviewed separately from the original copy.", referenceId: "A12", placements: [handoffBlogSlot] };
export const handoffBlogPageId = (postId: string) => "handoff-blog-" + postId.toLowerCase();
export const handoffBlogBodyId = (postId: string) => handoffBlogPageId(postId) + "-body";
export const isHandoffBlogBody = (id: string) => /^handoff-blog-[a-z][1-9]\d{0,2}-body$/.test(id);
export interface HandoffBlogMetadata { postId: string; title: string; author: string; authorRole: string; cluster: string; mainServicePath: string }
export interface ArticleMetadata { kind: "guide" | "blog"; focusKeyword: string; publishedOn: string; updatedOn: string; handoff?: HandoffBlogMetadata }
export interface EditorialFields { sections?: EditorialSection[]; authorReview?: AuthorReview; sources?: EditorialSource[] }

const object = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Enter a valid editorial object.");
  return value as Record<string, unknown>;
};
function text(value: unknown, max: number, required = true): string {
  if (typeof value !== "string" || value.length > max || (required && !value.trim()) || /<\/?[a-z][^>]*>/i.test(value)) throw new Error(`Editorial text must be plain text, at most ${max} characters.`);
  return value;
}
function strings(value: unknown, maxItems: number, maxLength: number): string[] {
  if (!Array.isArray(value) || value.length > maxItems) throw new Error("Too many editorial items.");
  return value.map(item => text(item, maxLength));
}
export function validDate(value: string) { return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value; }
function date(value: unknown) { const result = text(value, 10, false); if (result && !validDate(result)) throw new Error("Use a real date in YYYY-MM-DD format."); return result; }
export function sourceUrl(value: unknown) {
  const result = text(value, 700); const url = new URL(result);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || /^(localhost|.*\.local|.*\.internal)$/i.test(url.hostname) || !/^[a-z][a-z0-9.-]*\.[a-z]{2,}$/i.test(url.hostname)) throw new Error("Sources need a public HTTPS URL without credentials, query strings or fragments.");
  return url.href;
}
export function validateEditorialFields(type: string, input: Record<string, unknown>, paths: string[]): EditorialFields {
  const result: EditorialFields = {};
  const richEditorial = type === "B21" && input.richBody !== undefined && isHandoffBlogBody(String(input.id));
  if (input.sections !== undefined) {
    if (type !== "B21" || !Array.isArray(input.sections) || input.sections.length > 24) throw new Error("Only editorial bodies support up to 24 sections.");
    const ids = new Set<string>();
    result.sections = input.sections.map(raw => {
      const section = object(raw); const id = text(section.id, 60);
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || ids.has(id)) throw new Error("Sections need unique lowercase IDs.");
      ids.add(id);
      const paragraphs = strings(section.paragraphs, 12, 2500);
      const parsed: EditorialSection = { id, heading: text(section.heading, 150), paragraphs };
      if (section.list !== undefined) { const list = object(section.list); if (typeof list.ordered !== "boolean") throw new Error("Choose a list format."); parsed.list = { ordered: list.ordered, items: strings(list.items, 20, 600) };
        if (list.afterParagraphs !== undefined) {
          const at = list.afterParagraphs;
          if (typeof at !== "number" || !Number.isSafeInteger(at) || at < 0 || at > paragraphs.length)
            throw new Error("List position must be within its section paragraphs.");
          parsed.list.afterParagraphs = at;
        } }
      if (section.links !== undefined) {
        if (!Array.isArray(section.links) || section.links.length > 6) throw new Error("Use at most six contextual links per section.");
        parsed.links = section.links.map(rawLink => { const link = object(rawLink); const href = text(link.href, 200); if (!paths.includes(href)) throw new Error("Editorial links must target published pages."); return { label: text(link.label, 120), href }; });
      }
      if (!paragraphs.length && !parsed.list?.items.length) throw new Error("Every section needs useful content.");
      return parsed;
    });
    if (JSON.stringify(result.sections).length > 90000) throw new Error("Editorial content exceeds the page budget.");
  }
  if (input.authorReview !== undefined) {
    if (type !== "B23" && !richEditorial) throw new Error("Author/reviewer details belong in B23 or a rich editorial body.");
    const value = object(input.authorReview);
    result.authorReview = { author: text(value.author, 120, false), authorRole: text(value.authorRole, 250, false), reviewer: text(value.reviewer, 120, false), reviewerRole: text(value.reviewerRole, 250, false), reviewedOn: date(value.reviewedOn) };
  }
  if (input.sources !== undefined) {
    if ((type !== "B24" && !richEditorial) || !Array.isArray(input.sources) || input.sources.length > 20) throw new Error("Use up to twenty references in B24 or a rich editorial body.");
    const ids = new Set<string>();
    result.sources = input.sources.map(raw => { const value = object(raw); const id = text(value.id, 60); if (!/^[a-z0-9-]+$/.test(id) || ids.has(id)) throw new Error("Source IDs must be unique."); ids.add(id); if (typeof value.reviewed !== "boolean") throw new Error("Choose the source review state."); return { id, title: text(value.title, 200), publisher: text(value.publisher, 160), url: sourceUrl(value.url), retrievedOn: date(value.retrievedOn), applicability: text(value.applicability, 800), claims: strings(value.claims, 15, 400), reviewed: value.reviewed }; });
  }
  return result;
}
export function validateArticle(value: unknown): ArticleMetadata {
  const input = object(value); if (input.kind !== "guide" && input.kind !== "blog") throw new Error("Choose guide or blog.");
  const article: ArticleMetadata = { kind: input.kind, focusKeyword: text(input.focusKeyword, 120), publishedOn: date(input.publishedOn), updatedOn: date(input.updatedOn) };
  if (input.handoff !== undefined) {
    const source = object(input.handoff);
    const postId = text(source.postId, 12), mainServicePath = text(source.mainServicePath, 200);
    if (input.kind !== "blog" || !/^[A-Z][1-9]\d{0,2}$/.test(postId) || canonicalPath(mainServicePath) !== mainServicePath) throw new Error("Use the original handoff article identity and destination.");
    article.handoff = { postId, mainServicePath, title: text(source.title, 150), author: text(source.author, 120), authorRole: text(source.authorRole, 250), cluster: text(source.cluster, 120) };
  }
  return article;
}
export function handoffBlogBodyMatches(markdown: string, title: string) {
  const headings = parseMarkdown(markdown).children.filter(node => node.type === "heading" && node.depth === 1);
  return headings.length === 1 && markdownText(headings[0]) === title;
}
export function handoffBlogServiceId(path: string, services: { draft: { id: string; slug?: string }; published?: { id: string; slug?: string } }[]) {
  if (path === "/about/partner-with-us/") return "";
  const servicePath = /^\/locations\/[a-z]+\/regions\/[a-z0-9-]+\/end-of-lease-cleaning\/$/.test(path) ? "/services/end-of-lease-cleaning/" : path;
  return services.find(({ draft, published }) => canonicalPath("/services/" + (published?.slug || draft.slug || draft.id)) === servicePath)?.draft.id;
}
export function editorialPublicationIssues(page: { template: string; article?: ArticleMetadata }, blocks: ({ type: string; body: string; richBody?: {markdown:string; headingOffset?:number} } & EditorialFields)[], family = page.template): string[] {
  const imported = page.template === handoffBlogTemplateId;
  if (imported) family = "A12";
  if (!["A10", "A12"].includes(family)) return [];
  const issues: string[] = [];
  const today = serviceDate();
  if (!page.article || page.article.kind !== (family === "A10" ? "guide" : "blog")) issues.push("Article metadata must match its page family.");
  if (!page.article?.publishedOn || !page.article.updatedOn || page.article.publishedOn > page.article.updatedOn || page.article.updatedOn > today) issues.push("Enter genuine publication/update dates in chronological order.");
  const compactBody = imported ? blocks.find(b => b.type === "B21") : undefined;
  if (imported && (!page.article?.handoff || !compactBody?.richBody?.markdown || compactBody.richBody.headingOffset !== 0 || !handoffBlogBodyMatches(compactBody.richBody.markdown, page.article.handoff.title))) issues.push("The handoff article needs its original top-level headline and Markdown body.");
  const review = (imported ? compactBody : blocks.find(b => b.type === "B23"))?.authorReview;
  if (imported && (review?.author !== page.article?.handoff?.author || review?.authorRole !== page.article?.handoff?.authorRole)) issues.push("Keep the supplied handoff author and role.");
  if (!review?.author || !review.authorRole || !review.reviewer || !review.reviewerRole || !review.reviewedOn || review.reviewedOn > today || (page.article?.updatedOn && review.reviewedOn < page.article.updatedOn)) issues.push("A real author and reviewer must review the current article and record their experience/date.");
  const sources = (imported ? compactBody : blocks.find(b => b.type === "B24"))?.sources;
  if (!sources?.length || sources.some(s => !s.reviewed || !s.retrievedOn || s.retrievedOn > today || !s.claims.length || (review?.reviewedOn && s.retrievedOn > review.reviewedOn))) issues.push("Verify every source, its retrieval date, applicability and supported claims before publication.");
  if (!blocks.some(b => b.type === "B21" && (b.body.trim() || b.sections?.length || b.richBody?.markdown.trim()))) issues.push("The article needs an editorial body.");
  return issues;
}
