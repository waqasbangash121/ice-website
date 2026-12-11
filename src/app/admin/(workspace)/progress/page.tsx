import { readFile } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { requireStaff } from "@/lib/admin/auth";
import { readCompositions } from "@/lib/blocks/store";
import { canonicalPath } from "@/lib/canonical-url";

type SourceRoute = { item_id: string; canonical: string };
type Query = { section?: string; q?: string };
const handoffFile = (relativePath: string) => readFile(path.join(process.cwd(), "docs", relativePath), "utf8");

function parsePhases(plan: string) {
  return [...plan.matchAll(/^## (H\d\d)\s+[—–-]\s+([^\n]+)\n/gm)].map(match => {
    const start = match.index + match[0].length;
    const end = plan.indexOf("\n## ", start);
    const body = plan.slice(start, end < 0 ? undefined : end);
    const tasks = [...body.matchAll(/^- \[([ x])\] (.+)((?:\n {2}.+)*)/gm)].map(task => ({
      done: task[1] === "x",
      label: (task[2] + task[3]).replace(/\n +/g, " "),
    }));
    return { id: match[1], title: match[2].trim(), tasks, open: tasks.filter(task => !task.done).length };
  });
}

async function sourceRoutes(): Promise<SourceRoute[] | null> {
  try {
    const manifest: { supplied?: SourceRoute[] } = JSON.parse(await handoffFile("handoff-routes/manifest.json"));
    return Array.isArray(manifest.supplied) ? manifest.supplied : null;
  } catch {
    return null;
  }
}

async function ReviewContent({ query }: { query: Query }) {
  const routes = await sourceRoutes();
  if (!routes) return <section className="admin-card"><h2>Content inventory unavailable</h2></section>;
  const store = await readCompositions();
  const pagesByPath = new Map<string, typeof store.pages[string] | null>();
  for (const record of Object.values(store.pages)) {
    const url = canonicalPath(record.draft.path);
    if (url) pagesByPath.set(url, pagesByPath.has(url) ? null : record);
  }
  const entries = routes.map(route => ({ ...route, record: pagesByPath.get(route.canonical) }));
  const pageCount = entries.filter(entry => entry.item_id.startsWith("page-")).length;
  const postCount = entries.length - pageCount;
  const posts = query.section === "blog";
  const search = typeof query.q === "string" ? query.q.trim().slice(0,120) : "";
  const term = search.toLowerCase();
  const group = entries.filter(entry => entry.item_id.startsWith(posts ? "blog-" : "page-"));
  const matches = group.filter(({ item_id, canonical, record }) =>
    [item_id, canonical, record?.draft.title].some(value => value?.toLowerCase().includes(term)),
  );
  return <section className="admin-card" id="review-content">
    <h2>Review site content</h2>
    <nav aria-label="Content inventory">
      <Link href="/admin/progress#review-content" aria-current={!posts ? "page" : undefined}>Site pages ({pageCount})</Link>
      {" · "}
      <Link href="/admin/progress?section=blog#review-content" aria-current={posts ? "page" : undefined}>Blog posts ({postCount})</Link>
    </nav>
    <form action="/admin/progress#review-content" method="get" className="handoff-content-search">
      {posts && <input type="hidden" name="section" value="blog" />}
      <label htmlFor="handoff-content-query">Find by title, URL or source ID</label>
      <input id="handoff-content-query" name="q" defaultValue={search} maxLength={120} />
      <button type="submit" className="button">Search</button>
    </form>
    <p>{group.filter(entry => entry.record).length} of {group.length} supplied {posts ? "posts" : "pages"} have a matching CMS record in this environment.</p>
    {matches.length ? <ol className="handoff-content-list">
      {matches.map(({ item_id, canonical, record }) => <li key={item_id}>
        <div><strong>{record?.draft.title || canonical}</strong><small>{item_id} · {canonical}</small></div>
        {record ? <Link href={`/admin/preview/${record.draft.id}`}>Preview draft</Link> : <span>{record === null ? "Ambiguous CMS match" : "Awaiting import"}</span>}
      </li>)}
    </ol> : <p>No matching content.</p>}
  </section>;
}

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  await requireStaff();
  const [plan, query] = await Promise.all([handoffFile("HANDOFF-PLAN.md").catch(() => ""), searchParams]);
  const phases = parsePhases(plan);
  const open = phases.filter(phase => phase.open);
  return <>
    <header className="admin-heading">
      <p className="eyebrow">Website handoff</p>
      <h1>Progress &amp; next steps</h1>
      <p>Review the site drafts and check the approval and rollout tasks for each phase.</p>
    </header>
    {phases.length ? <div className="policy-review-summary">
      <section><span>Open phases</span><strong>{open.length}</strong></section>
      <section><span>Remaining plan tasks</span><strong>{open.reduce((sum, phase) => sum + phase.open, 0)}</strong></section>
      <section><span>Current phase</span><strong>{open[0]?.id || "Review"}</strong></section>
    </div> : <section className="admin-card"><h2>Phase plan unavailable</h2></section>}
    <ReviewContent query={query} />
    <div className="handoff-phase-list">
      {phases.map(phase => <section className="admin-card" key={phase.id}>
        <header><span className="policy-review-badge">{phase.id}</span><h2>{phase.title}</h2><strong>{phase.open ? `${phase.open} tasks open` : "Complete"}</strong></header>
        <ul>{phase.tasks.map((task, index) => <li key={index}><span aria-label={task.done ? "Complete" : "Open"}>{task.done ? "✓" : "○"}</span> {task.label}</li>)}</ul>
      </section>)}
    </div>
    <p><Link href="/admin/policies">Open policy workspace</Link></p>
  </>;
}
