import {canonicalPath} from '../canonical-url';
import {partnerHref} from './organisation';
export interface AuthoredLink {label:string;href:string;summary:string}
export interface AuthoredItem {id:string;title:string;text:string;helper?:string;serviceId:string;links:AuthoredLink[]}
export interface AuthoredGroup {id:string;title:string;introduction:string;items:AuthoredItem[]}
export interface AuthoredFields {authored?:{schema:1;groups:AuthoredGroup[]};contents?:{label:string;targetType:string;occurrence:number;targetId?:string}[]}
export const authoredTypes=['B03','B05','B07','B08','B15','B16','B18','B24','B26','B36','B38','B40'];
const text=(value:unknown,max:number)=>{if(typeof value!=='string'||value.length>max)throw new Error('Preserve exact authored text within its limits.');return value;};
export function authoredHref(href:string,paths:string[],incomplete=false){
  if(href.startsWith('#')&&/^#[a-z][a-z0-9-]*$/.test(href))return;
  const path=href.split('#')[0];
  if(canonicalPath(path)&&!href.includes('?')&&(!href.includes('#')||/^#[a-z][a-z0-9-]*$/.test(href.slice(href.indexOf('#'))))&&(incomplete||paths.some(p=>canonicalPath(p)===canonicalPath(path))))return;
  if(/^tel:\+?[0-9]{6,16}$/.test(href))return;
  partnerHref(href,paths);
}
export function validateAuthored(type:string,input:Record<string,unknown>,paths:string[],incomplete=false):AuthoredFields{
  const result:AuthoredFields={};
  if(input.authored!==undefined){const raw=input.authored as NonNullable<AuthoredFields['authored']>;
    if(!authoredTypes.includes(type)||!raw||raw.schema!==1||!Array.isArray(raw.groups)||raw.groups.length>40)throw new Error('Use versioned authored groups in a supported content block.');
    const ids=new Set<string>();let count=0;const id=(value:unknown)=>{const key=text(value,120);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key)||ids.has(key))throw new Error('Authored group/item IDs must be unique and stable.');ids.add(key);return key;};
    result.authored={schema:1,groups:raw.groups.map(group=>{
      if(!group||!Array.isArray(group.items)||group.items.length>80)throw new Error('Use at most eighty items per group.');
      return{id:id(group.id),title:text(group.title,500),introduction:text(group.introduction,15000),items:group.items.map(item=>{
        if(++count>300||!item||!Array.isArray(item.links)||item.links.length>12)throw new Error('Bound authored cards and destinations.');
        if(!incomplete&&(![item.title,item.text,item.helper,...item.links.map(l=>l.label)].some(v=>typeof v==='string'&&v.trim())||type==='B15'&&(!item.title?.trim()||!item.text?.trim())))throw new Error('Published cards and questions need their actual content.');
        return{id:id(item.id),title:text(item.title,500),text:text(item.text,15000),...(item.helper!==undefined?{helper:text(item.helper,3000)}:{}),serviceId:text(item.serviceId,80),links:item.links.map(link=>{const href=text(link.href,2000);authoredHref(href,paths,incomplete);if(type==='B05'&&!href.startsWith('#')&&!/^\/locations(?:\/|$)/.test(href))throw new Error('Geographic groups require location destinations.');const label=text(link.label,1000);if(!incomplete&&!label.trim())throw new Error('Published destinations need their exact labels.');return{label,href,summary:text(link.summary,3000)};})};
      })};
    })};
    if(!incomplete&&(!result.authored.groups.length||type==='B38'&&result.authored.groups.some(g=>!g.items.some(i=>i.links.length))))throw new Error('Published authored groups need content and sitemap groups need eligible destinations.');
    if(Array.isArray(input.items)&&input.items.length)throw new Error('Use an authored variant without duplicating legacy content items.');
    if(Array.isArray(input.links)&&input.links.length)throw new Error('Use an authored variant without duplicating legacy destinations.');
  }
  if(input.contents!==undefined){if(type!=='B20'||!Array.isArray(input.contents)||input.contents.length>80)throw new Error('Authored contents belong in B20.');result.contents=input.contents.map(entry=>{if(!entry||!/^B(?:0[1-9]|[1-3][0-9]|40)$/.test(entry.targetType)||!Number.isSafeInteger(entry.occurrence)||entry.occurrence<0||entry.occurrence>39)throw new Error('Contents must identify actual block occurrences.');if(entry.targetId!==undefined&&!/^[a-z][a-z0-9-]*$/.test(entry.targetId))throw new Error('Use an actual section anchor.');return{label:text(entry.label,500),targetType:entry.targetType,occurrence:entry.occurrence,...(entry.targetId?{targetId:entry.targetId}:{})};});}
  return result;
}
