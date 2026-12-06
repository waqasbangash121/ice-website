/** Bounded, data-only editorial contracts. Plain sections remain data-only; the separate rich-body contract parses Markdown without HTML. */
export interface EditorialSection { id: string; heading: string; paragraphs: string[]; list?: { ordered: boolean; items: string[] }; links?: { label: string; href: string }[] }
export interface AuthorReview { author: string; authorRole: string; reviewer: string; reviewerRole: string; reviewedOn: string }
export interface EditorialSource { id: string; title: string; publisher: string; url: string; retrievedOn: string; applicability: string; claims: string[]; reviewed: boolean }
export interface ArticleMetadata { kind: "guide" | "blog"; focusKeyword: string; publishedOn: string; updatedOn: string }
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
  if (input.sections !== undefined) {
    if (type !== "B21" || !Array.isArray(input.sections) || input.sections.length > 24) throw new Error("Only editorial bodies support up to 24 sections.");
    const ids = new Set<string>();
    result.sections = input.sections.map(raw => {
      const section = object(raw); const id = text(section.id, 60);
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || ids.has(id)) throw new Error("Sections need unique lowercase IDs.");
      ids.add(id);
      const paragraphs = strings(section.paragraphs, 12, 2500);
      const parsed: EditorialSection = { id, heading: text(section.heading, 150), paragraphs };
      if (section.list !== undefined) { const list = object(section.list); if (typeof list.ordered !== "boolean") throw new Error("Choose a list format."); parsed.list = { ordered: list.ordered, items: strings(list.items, 20, 600) }; }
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
    if (type !== "B23") throw new Error("Author/reviewer details belong in B23.");
    const value = object(input.authorReview);
    result.authorReview = { author: text(value.author, 120, false), authorRole: text(value.authorRole, 250, false), reviewer: text(value.reviewer, 120, false), reviewerRole: text(value.reviewerRole, 250, false), reviewedOn: date(value.reviewedOn) };
  }
  if (input.sources !== undefined) {
    if (type !== "B24" || !Array.isArray(input.sources) || input.sources.length > 20) throw new Error("B24 supports up to twenty source references.");
    const ids = new Set<string>();
    result.sources = input.sources.map(raw => { const value = object(raw); const id = text(value.id, 60); if (!/^[a-z0-9-]+$/.test(id) || ids.has(id)) throw new Error("Source IDs must be unique."); ids.add(id); if (typeof value.reviewed !== "boolean") throw new Error("Choose the source review state."); return { id, title: text(value.title, 200), publisher: text(value.publisher, 160), url: sourceUrl(value.url), retrievedOn: date(value.retrievedOn), applicability: text(value.applicability, 800), claims: strings(value.claims, 15, 400), reviewed: value.reviewed }; });
  }
  return result;
}
export function validateArticle(value: unknown): ArticleMetadata {
  const input = object(value); if (input.kind !== "guide" && input.kind !== "blog") throw new Error("Choose guide or blog.");
  return { kind: input.kind, focusKeyword: text(input.focusKeyword, 120), publishedOn: date(input.publishedOn), updatedOn: date(input.updatedOn) };
}
export function editorialPublicationIssues(page: { template: string; article?: ArticleMetadata }, blocks: ({ type: string; body: string; richBody?: {markdown:string} } & EditorialFields)[], family = page.template): string[] {
  if (!["A10", "A12"].includes(family)) return [];
  const issues: string[] = []; const today = new Date().toISOString().slice(0, 10);
  if (!page.article || page.article.kind !== (family === "A10" ? "guide" : "blog")) issues.push("Article metadata must match its page family.");
  if (!page.article?.publishedOn || !page.article.updatedOn || page.article.publishedOn > page.article.updatedOn || page.article.updatedOn > today) issues.push("Enter genuine publication/update dates in chronological order.");
  const review = blocks.find(b => b.type === "B23")?.authorReview;
  if (!review?.author || !review.authorRole || !review.reviewer || !review.reviewerRole || !review.reviewedOn || review.reviewedOn > today || (page.article?.updatedOn && review.reviewedOn < page.article.updatedOn)) issues.push("A real author and reviewer must review the current article and record their experience/date.");
  const sources = blocks.find(b => b.type === "B24")?.sources;
  if (!sources?.length || sources.some(s => !s.reviewed || !s.retrievedOn || s.retrievedOn > today || !s.claims.length || (review?.reviewedOn && s.retrievedOn > review.reviewedOn))) issues.push("Verify every source, its retrieval date, applicability and supported claims before publication.");
  if (!blocks.some(b => b.type === "B21" && (b.body.trim() || b.sections?.length || b.richBody?.markdown.trim()))) issues.push("The article needs an editorial body.");
  return issues;
}
