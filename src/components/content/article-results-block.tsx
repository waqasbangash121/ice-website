import {ArticleResults,type ArticleCard} from './article-results';
import type {BlockContent} from '@/lib/blocks/schema';
import {MediaSlots} from './media-slots';
export function ArticleResultsBlock({block,filters,articles,kind,serviceId='',preview=false,serviceNames={}}:{block:BlockContent;filters?:BlockContent;articles:ArticleCard[];kind:'guide'|'blog';serviceId?:string;preview?:boolean;serviceNames?:Record<string,string>}){
 const cards=(block.authored?.groups||[]).flatMap(g=>g.items.map(item=>({title:item.title,text:item.text,href:item.links[0]?.href||'',links:item.links,media:<MediaSlots key={item.id} block={block} slot="card" targetId={item.serviceId||item.id} preview={preview}/>})));
 const previewArticles=preview?cards.filter(card=>card.href.startsWith('/')&&!articles.some(a=>a.path.replace(/\/$/,'')===card.href.replace(/\/$/,''))).map((card,index)=>({id:`private-result-${index}`,path:card.href,title:card.title,description:card.text,serviceId,kind,publishedOn:''})):[];
 return <ArticleResults articles={[...articles,...previewArticles]} kind={kind} serviceId={serviceId} copy={filters?.listing||block.listing} serviceNames={serviceNames} authoredCards={cards}/>;
}
