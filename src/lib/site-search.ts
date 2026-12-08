import { canonicalPath } from './canonical-url';
import type { CompositionStore } from './blocks/schema';
import type { Service } from '@/types/content';
export interface SearchEntry {path:string;title:string;description:string;terms?:string}
const normal=(value:string)=>value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function publishedSearchIndex(store:CompositionStore,services:readonly Service[]):SearchEntry[]{
  const index=new Map<string,SearchEntry>();
  const owners=new Map<string,number>();
  for(const record of Object.values(store.pages)){
    const path=record.publishedRevision>0&&canonicalPath(record.published.path);
    if(path)owners.set(path,(owners.get(path)||0)+1);
  }
  for(const service of services){
    const path=canonicalPath(`/services/${service.slug}`);if(!path)continue;
    index.set(path,{path,title:service.name,description:service.summary,terms:service.id==='end-of-lease-cleaning'?'bond end of lease':''});
  }
  for(const record of Object.values(store.pages)){
    if(!record.publishedRevision)continue;
    const page=record.published,path=canonicalPath(page.path);
    if(!path||['/404/','/search/'].includes(path))continue;
    if(owners.get(path)!==1){index.delete(path);continue;}
    index.set(path,{path,title:page.title,description:page.description,terms:index.get(path)?.terms});
  }
  if((owners.get('/get-a-free-quote/')||0)<=1)index.set('/get-a-free-quote/',index.get('/get-a-free-quote/')||{path:'/get-a-free-quote/',title:'Get a Free Quote',description:'Prepare and review your cleaning requirements.'});
  return [...index.values()].sort((a,b)=>a.path.localeCompare(b.path));
}
export function searchPublished(index:SearchEntry[],input:string):SearchEntry[]{
  const words=[...new Set(normal(input.slice(0,120)).split(' ').filter(Boolean))];if(!words.length)return [];
  return index.map(entry=>{
    const title=normal(entry.title),text=normal(`${entry.title} ${entry.description} ${entry.path} ${entry.terms||''}`);
    return {entry,score:words.every(word=>text.includes(word))?words.reduce((score,word)=>score+(title.includes(word)?3:1),0):0};
  }).filter(item=>item.score>0).sort((a,b)=>b.score-a.score||a.entry.path.localeCompare(b.entry.path)).slice(0,50).map(item=>item.entry);
}
