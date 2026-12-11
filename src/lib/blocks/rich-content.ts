/** Data-only CommonMark/GFM. Original Markdown is retained, never HTML-executed. */
import {fromMarkdown} from 'mdast-util-from-markdown';
import {gfmFromMarkdown} from 'mdast-util-gfm';
import {gfm} from 'micromark-extension-gfm';
import type {Nodes,Root,Definition,Heading} from 'mdast';
import {canonicalPath,canonicalOrigin,publicHref}from '../canonical-url';
export interface RichBody {schema:1;markdown:string;headingOffset:0|1|2}
export interface InlineLink {field:string;start:number;end:number;quote:string;href:string}
export interface RichFields {richBody?:RichBody;inlineLinks?:InlineLink[]}
export function parseMarkdown(markdown:string):Root{return fromMarkdown(markdown,{extensions:[gfm()],mdastExtensions:[gfmFromMarkdown()]});}
export function walkMarkdown(node:Nodes,visit:(node:Nodes)=>void){visit(node);if('children'in node)for(const child of node.children)walkMarkdown(child,visit);}
export function markdownText(node:Nodes):string{return 'value'in node?node.value:'children'in node?node.children.map(c=>markdownText(c)).join(''):'';}
export function markdownHeadings(tree:Root){const used=new Set<string>();const result=new Map<Heading,string>();walkMarkdown(tree,n=>{if(n.type==='heading'){const base=markdownText(n).toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu,'').replace(/ /g,'-')||'section';let id=base,index=1;while(used.has(id))id=`${base}-${index++}`;used.add(id);result.set(n,id);}});return result;}
export function markdownDefinitions(tree:Root){const result=new Map<string,Definition>();walkMarkdown(tree,n=>{if(n.type==='definition'&&!result.has(n.identifier.toLowerCase()))result.set(n.identifier.toLowerCase(),n);});return result;}
export function internalRichTarget(href:string):{path:string;hash:string}|null{
 if(href.startsWith('#'))return{path:'',hash:href.slice(1)};
 if(href.startsWith('/')&&!href.startsWith('//')){const u=new URL(href,canonicalOrigin);return{path:u.pathname,hash:u.hash.slice(1)};}
 try{const u=new URL(href);if(u.protocol==='https:'&&!u.username&&!u.password&&['www.instantcleaningexperts.com.au','instantcleaningexperts.com.au'].includes(u.hostname))return{path:u.pathname,hash:u.hash.slice(1)};}catch{}
 return null;
}
export function validRichHref(href:string,paths:string[]){
 if(!href||href.length>2000||/[\u0000-\u0020\u007f\\]/.test(href))throw new Error('Rich links need a safe destination without control characters.');
 const internal=internalRichTarget(href);
 if(internal){if(internal.hash&&!/^[\p{L}\p{N}_-]+$/u.test(decodeURIComponent(internal.hash)))throw new Error('Invalid rich link fragment.');if(internal.path&&(!canonicalPath(internal.path)||!paths.some(p=>canonicalPath(p)===canonicalPath(internal.path))))throw new Error('Rich links must target eligible published pages.');return;}
 if(/^tel:\+?[0-9]{6,16}$/.test(href)||/^mailto:[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(href))return;
 let u:URL;try{u=new URL(href);}catch{throw new Error('Invalid rich destination.');}
 if(u.protocol!=='https:'||u.username||u.password||!/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/i.test(u.hostname)||/^(localhost|.*\.local|.*\.internal)$/i.test(u.hostname))throw new Error('External rich links require public HTTPS destinations.');
}
export function richHref(href:string){const target=internalRichTarget(href);try{validRichHref(href,target?.path?[target.path]:[]);}catch{return "#";}if(target?.path&&href.startsWith('https:')){const u=new URL(href);return canonicalOrigin+publicHref(u.pathname+u.search+u.hash);}return publicHref(href);}
export function richTextValue(input:unknown,field:string):string{
 if(!/^\/(body|estimator\/(inputHelper[1-3]|extraDescription[12]|resultExplanation|changedNotice)|scope\/(conditions\/\d+|groups\/\d+\/(title|tasks\/\d+\/(text|condition)))|authored\/groups\/\d+\/(title|introduction|items\/\d+\/(title|text|helper))|brandStory\/(paragraphs\/\d+|standards\/\d+\/(title|text))|partner\/(proposition|criteria\/\d+|nextSteps)|comparison\/rows\/\d+\/cells\/\d+|items\/\d+\/(title|text)|sections\/\d+\/(heading|paragraphs\/\d+|list\/items\/\d+))$/.test(field))throw new Error('Choose a supported text field for sentence links.');
 let value:unknown=input;for(const key of field.slice(1).split('/'))value=value&&typeof value==='object'&&Object.hasOwn(value,key)?(value as Record<string,unknown>)[key]:undefined;
 if(typeof value!=='string')throw new Error('Sentence link field must contain text.');return value;
}
export function validateMarkdown(body:RichBody,paths:string[]){
 if(body.schema!==1||typeof body.markdown!=='string'||!body.markdown.trim()||body.markdown.length>200000||![0,1,2].includes(body.headingOffset))throw new Error('Use a versioned Markdown document within 200,000 characters.');
 const tree=parseMarkdown(body.markdown),definitions=markdownDefinitions(tree);let count=0;
 walkMarkdown(tree,n=>{if(++count>20000)throw new Error('Rich document exceeds the node budget.');if(['html','image','imageReference','footnoteDefinition','footnoteReference','yaml','mdxJsxFlowElement'].includes(n.type))throw new Error('HTML, embedded media and executable rich content are not supported.');
  if(n.type==='heading'&&n.depth+body.headingOffset>6)throw new Error('Heading offset would flatten the source hierarchy.');
  if(n.type==='link'||n.type==='definition')validRichHref(n.url,paths);
  if(n.type==='linkReference'&&!definitions.has(n.identifier.toLowerCase()))throw new Error('Unresolved reference link.');
 });return tree;
}
export function validateRichFields(type:string,input:Record<string,unknown>,paths:string[],incomplete=false):RichFields{
 const result:RichFields={};
 if(input.richBody!==undefined){if(type!=='B21'||!input.richBody||typeof input.richBody!=='object'||Array.isArray(input.richBody))throw new Error('Rich Markdown bodies belong in B21.');const r=input.richBody as RichBody;
  if(incomplete&&r.schema===1&&r.markdown===''&&[0,1,2].includes(r.headingOffset))result.richBody={schema:1,markdown:r.markdown,headingOffset:r.headingOffset};else{validateMarkdown(r,paths);result.richBody={schema:1,markdown:r.markdown,headingOffset:r.headingOffset};}
  if(input.body||Array.isArray(input.sections)&&input.sections.length)throw new Error('Use a separate rich body variant; keep legacy body/sections unmodified rather than rendering duplicate content.');
 }
 if(input.inlineLinks!==undefined){if(!Array.isArray(input.inlineLinks)||input.inlineLinks.length>300)throw new Error('Use at most 300 sentence link spans.');
  result.inlineLinks=input.inlineLinks.map(raw=>{if(!raw||typeof raw!=='object')throw new Error('Invalid sentence link.');const l=raw as InlineLink,text=richTextValue(input,l.field);if(!Number.isInteger(l.start)||!Number.isInteger(l.end)||l.start<0||l.end<=l.start||l.end>text.length||typeof l.quote!=='string'||text.slice(l.start,l.end)!==l.quote)throw new Error('Sentence link range no longer matches the exact copy.');if(/\n\n/.test(l.quote))throw new Error('Sentence links cannot cross paragraph boundaries.');validRichHref(l.href,paths);return{field:l.field,start:l.start,end:l.end,quote:l.quote,href:l.href};});
  for(const field of new Set(result.inlineLinks.map(l=>l.field))){let end=0;for(const l of result.inlineLinks.filter(l=>l.field===field).sort((a,b)=>a.start-b.start)){if(l.start<end)throw new Error('Sentence links cannot overlap.');end=l.end;}}
 }
 return result;
}
export function richDestinations(block:RichFields & {authored?:{groups:{items:{links:{href:string}[]}[]}[]}}):string[]{const links=[...(block.inlineLinks||[]).map(l=>l.href),...(block.authored?.groups||[]).flatMap(g=>g.items.flatMap(i=>i.links.map(l=>l.href)))];if(block.richBody?.markdown)walkMarkdown(parseMarkdown(block.richBody.markdown),n=>{if(n.type==='link'||n.type==='definition')links.push(n.url);});return links;}

/** Preserve authored contents fragments only when their label uniquely names a heading. */
export function markdownHeadingAliases(tree:Root){const headings=markdownHeadings(tree),used=new Set(headings.values()),result=new Map<string,string[]>();walkMarkdown(tree,n=>{if(n.type!=='link'||!n.url.startsWith('#'))return;const fragment=decodeURIComponent(n.url.slice(1));if(used.has(fragment))return;const matches=[...headings].filter(([heading])=>markdownText(heading)===markdownText(n));if(matches.length!==1||!/^[_\p{L}\p{N}-]+$/u.test(fragment))return;const id=matches[0][1];result.set(id,[...(result.get(id)||[]),fragment]);used.add(fragment);});return result;}
export function markdownAnchorIds(body:RichBody){const tree=parseMarkdown(body.markdown);return [...markdownHeadings(tree).values(),...[...markdownHeadingAliases(tree).values()].flat()];}
