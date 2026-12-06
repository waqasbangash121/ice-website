import {Fragment,type ReactNode}from'react';
import type{Nodes}from'mdast';
import {parseMarkdown,markdownHeadingAliases,markdownHeadings,markdownDefinitions,markdownText,richHref,richTextValue,type RichBody,type RichFields}from'@/lib/blocks/rich-content';
import Link from'@/components/ui/public-link';
export function LinkedText<T extends RichFields&object>({block,field}:{block:T;field:string}){
 const text=richTextValue(block,field),links=(block.inlineLinks||[]).filter(l=>l.field===field).sort((a,b)=>a.start-b.start);let position=0;const parts:ReactNode[]=[];
 for(const l of links){if(l.start<position||text.slice(l.start,l.end)!==l.quote)return <>{text}</>;parts.push(text.slice(position,l.start),<Link key={l.start} href={richHref(l.href)} rel={l.href.startsWith('https:')?'noopener noreferrer':undefined}>{l.quote}</Link>);position=l.end;}
 parts.push(text.slice(position));return <>{parts}</>;
}
export function RichDocument({body}:{body:RichBody}){
 const tree=parseMarkdown(body.markdown),headings=markdownHeadings(tree),aliases=markdownHeadingAliases(tree),definitions=markdownDefinitions(tree);let tables=0;
 function render(n:Nodes,index=0):ReactNode{
  const children='children'in n?n.children.map((child,i)=><Fragment key={i}>{render(child,i)}</Fragment>):null;
  switch(n.type){case'root':return children;case'text':return n.value;case'paragraph':return<p>{children}</p>;case'emphasis':return<em>{children}</em>;case'strong':return<strong>{children}</strong>;case'delete':return<del>{children}</del>;case'break':return<br/>;case'inlineCode':return<code>{n.value}</code>;case'code':return<pre><code>{n.value}</code></pre>;case'blockquote':return<blockquote>{children}</blockquote>;case'thematicBreak':return<hr/>;
   case'heading':{const H=`h${n.depth+body.headingOffset}`as'h1'|'h2'|'h3'|'h4'|'h5'|'h6';return<>{aliases.get(headings.get(n)!)?.map(id=><span key={id} id={id} aria-hidden="true"/>)}<H id={headings.get(n)}>{children}</H></>;}
   case'list':return n.ordered?<ol start={n.start??undefined}>{children}</ol>:<ul>{children}</ul>;
   case'listItem':return<li>{typeof n.checked==='boolean'&&<input type="checkbox" disabled checked={n.checked} aria-label={markdownText(n)}/>} {children}</li>;
   case'link':return<Link href={richHref(n.url)} title={n.title||undefined} rel={n.url.startsWith('https:')?'noopener noreferrer':undefined}>{children}</Link>;
   case'linkReference':{const d=definitions.get(n.identifier.toLowerCase());return d?<Link href={richHref(d.url)} title={d.title||undefined}>{children}</Link>:children;}
   case'definition':return null;
   case'table':return<div className="rich-table-scroll" role="region" aria-label={`Content table ${++tables}`} tabIndex={0}><table><thead><tr>{n.children[0]?.children.map((c,i)=><th scope="col" key={i} style={{textAlign:n.align?.[i]||undefined}}>{c.children.map((v,j)=><Fragment key={j}>{render(v,j)}</Fragment>)}</th>)}</tr></thead><tbody>{n.children.slice(1).map((r,i)=><tr key={i}>{r.children.map((c,j)=><td key={j} style={{textAlign:n.align?.[j]||undefined}}>{c.children.map((v,k)=><Fragment key={k}>{render(v,k)}</Fragment>)}</td>)}</tr>)}</tbody></table></div>;
   default:return <Fragment key={index}>{'value'in n?n.value:children}</Fragment>;
  }
 }
 return<div className="rich-document">{render(tree)}</div>;
}

export function LinkedParagraphs({block}:{block:RichFields&{body:string}}){const paragraphs=block.body.split(/(\n\n+)/);return <>{paragraphs.map((text,i)=>{const start=paragraphs.slice(0,i).join('').length,offset=start+text.length;if(i%2||!text)return null;const links=(block.inlineLinks||[]).filter(l=>l.field==='/body'&&l.start>=start&&l.end<=offset).map(l=>({...l,start:l.start-start,end:l.end-start}));return <p key={i}><LinkedText block={{body:text,inlineLinks:links}} field="/body"/></p>;})}</>;}
