import type { Service } from "@/types/content";
import type { BlockContent,CompositionStore,ManagedTemplate,PageComposition,Revision } from "./schema";
import { defaultListing } from "./listing";
const baseline=<T,>(content:T):Revision<T>=>({draft:structuredClone(content),published:structuredClone(content),publishedRevision:1,status:"published",version:1,owner:"Website operator",source:"Existing editorial listing route content",history:[]});
export function ensureEditorialListings(store:CompositionStore,services:Pick<Service,"id"|"slug">[]) {
  const specs=[{path:"/guides",id:"guides-index",kind:"guide" as const,serviceId:""},{path:"/blog",id:"blog-index",kind:"blog" as const,serviceId:""},...services.map(service=>({path:`/guides/${service.slug}`,id:`guides-index-${service.id}`,kind:"guide" as const,serviceId:service.id}))];
  for(const spec of specs){
    if(Object.values(store.pages).some(page=>page.draft.path===spec.path))continue;
    const layout=`${spec.id}-layout`;
    if(store.pages[spec.id]||store.templates[layout])throw new Error("Editorial listing identity conflict.");
    const guide=spec.kind==="guide";
    const block=(suffix:string,type:BlockContent["type"],title:string,body:string,extra:Partial<BlockContent>={}):BlockContent=>({id:`${spec.id}-${suffix}`,type,title,body,eyebrow:"",items:[],links:[],...extra});
    const blocks=[block("intro","B01",guide?"Practical cleaning guides":"Cleaning questions and insights",guide?"Preparation, practical decisions and limitations, with sources and human review.":"Focused answers and perspectives, separate from our step-by-step guide library.",{eyebrow:"Cleaning knowledge"}),block("results","B26","Published reading","",{listing:defaultListing(spec.kind)}),block("links","B16","Explore more","",{links:[{label:"Explore cleaning services",href:"/services"},{label:guide?"Read the blog":"Browse practical guides",href:guide?"/blog":"/guides"}]})];
    if(blocks.some(block=>store.blocks[block.id]))throw new Error("Editorial listing block identity conflict.");
    const template:ManagedTemplate={id:layout,name:spec.path+" listing",description:"Editable editorial listing shell; results use published articles.",placements:blocks.map((block,index)=>({id:`section-${index+1}`,block:block.type,rule:"R",contract:block.title}))};
    const page:PageComposition={id:spec.id,path:spec.path,template:layout,serviceId:"",listingServiceId:spec.serviceId,title:guide?(spec.serviceId?"Cleaning Guides":"Practical Cleaning Guides"):"Cleaning Questions and Insights",description:blocks[0].body,intent:"Discover published editorial content relevant to this listing.",placements:blocks.map((block,index)=>({slot:template.placements[index].id,type:block.type,ref:block.id,enabled:true}))};
    store.templates[layout]=baseline(template);store.pages[page.id]=baseline(page);for(const block of blocks)store.blocks[block.id]=baseline(block);
  }
  return store;
}
