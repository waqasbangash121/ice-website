import { LinkedText } from "./rich-content";
import {policyContents}from "@/lib/blocks/policy";
import Link from "@/components/ui/public-link";
import type { BlockContent } from "@/lib/blocks/schema";
import { blockSectionId } from "@/lib/blocks/structured";
export function StructuredBlock({ block, blocks, publicPaths = [], path = "" }: { block: BlockContent; blocks: BlockContent[]; publicPaths?: string[]; path?: string }) {
  if (block.type === "B20" && block.contents) return <nav aria-label={block.title}><ol>{block.contents.map((entry,index)=>{const target=blocks.map((b,i)=>({b,i})).filter(({b})=>b.type===entry.targetType)[entry.occurrence];return target?<li key={index}><a href={`#${entry.targetId || blockSectionId(blocks,target.i)}`}>{entry.label}</a></li>:null;})}</ol></nav>;
  if (block.type === "B27") { if (!block.links.length) return null; const current = block.links.findIndex(link => link.href === path); return <nav aria-label={block.title || "Pagination"} className="content-pagination">{current > 0 && <Link rel="prev" href={block.links[current - 1].href}>Previous</Link>}<ol>{block.links.map((link, index) => <li key={link.href}><Link href={link.href} aria-current={link.href === path ? "page" : undefined} aria-label={link.label}>{index + 1}</Link></li>)}</ol>{current >= 0 && current < block.links.length - 1 && <Link rel="next" href={block.links[current + 1].href}>Next</Link>}</nav>; }
  if(block.type==='B20'&&blocks.some(b=>b.policy&&policyContents(b.policy).length))return <nav aria-label={block.title}><ol>{blocks.flatMap(b=>b.policy?policyContents(b.policy):[]).map(c=><li key={c.id}><a href={`#${c.id}`}>{c.heading}</a></li>)}</ol></nav>;
  if (block.type === "B20") return <nav aria-label={block.title}><ol className="block-links">{blocks.map((section, index) => !["B01", "B20", "B17"].includes(section.type) && <li key={`${section.id}-${index}`}><a href={`#${blockSectionId(blocks, index)}`}>{section.title}</a></li>)}</ol></nav>;
  if (block.type === "B22" && block.comparison) return <div className="comparison-scroll" role="region" aria-label={block.title} tabIndex={0}><table className="comparison-table"><caption>{block.title}</caption><thead><tr><th scope="col">Criterion</th>{block.comparison.columns.map((column, i) => <th scope="col" key={i}>{column}</th>)}</tr></thead><tbody>{block.comparison.rows.map((row, i) => <tr key={i}><th scope="row">{row.label}</th>{row.cells.map((_, n) => <td key={n}><LinkedText block={block} field={`/comparison/rows/${i}/cells/${n}`}/></td>)}</tr>)}</tbody></table></div>;
  if (["B05", "B38"].includes(block.type)) {
    const links = block.type === "B38" ? [...new Set([...publicPaths, ...block.links.map(link => link.href)])].map(href => ({ href, label: block.links.find(link => link.href === href)?.label || (href === "/" ? "Home" : href.split("/").filter(Boolean).at(-1)!.replaceAll("-", " ")) })) : block.links;
    const groups = Map.groupBy(links, link => link.href.split("/")[block.type === "B05" ? 2 : 1] || "Home");
    return <nav aria-label={block.title} className="service-grid">{[...groups].map(([group, links]) => <section className="service-card" key={group}><h3>{group.replaceAll("-", " ")}</h3><ul>{links.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul></section>)}</nav>;
  }
  if (block.type === "B36") return <div className="service-grid">{block.links.map(link => <article className="service-card" key={link.href}><h3><Link href={link.href}>{link.label}</Link></h3></article>)}</div>;
  return null;
}
