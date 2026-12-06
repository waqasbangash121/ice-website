/** Synthetic local-only H01.6 dependencies; never changes captured or active records. */
import { applyCompositionCommand, type RecordKind, publicLinks } from "../src/lib/blocks/commands";
import { applyDraftBundle } from "../src/lib/blocks/draft-import";
import { applyHandoffImportIsolated, type ImportServices } from "../src/lib/blocks/handoff-import";
import { cycleFixture } from "./handoff-fixtures";
import { bundleFixture } from "./content-fixtures";
import type { BlockContent, CompositionStore, PageComposition } from "../src/lib/blocks/schema";
export function addHandoffRouteFixtures(store: CompositionStore, services: ImportServices, media: Record<string, string>) {
  const publishedServicePaths=services.filter(s=>s.published).map(s=>`/services/${s.published!.slug||s.published!.id}`);
  function command(kind:RecordKind,id:string,action:string,content?:unknown){
    const form=new FormData();form.set('action',action);form.set('newId',id);form.set('version',String(store[kind][id]?.version??0));form.set('owner','Synthetic H01.6 reviewer');form.set('source','Synthetic isolated route/privacy verification');if(content)form.set('content',JSON.stringify(content));
    return applyCompositionCommand(store,kind,action==='create'?'new':id,form,'Synthetic H01.6 reviewer',services,publishedServicePaths);
  }
  function publish(kind:RecordKind,id:string){for(const action of ['review','approve','publish'])command(kind,id,action);}
  const image=(src:string)=>({src,alt:'Synthetic H01.6 image',caption:'Synthetic fixture',description:'Local test only'});
  store.blocks['home-introduction'].published.media=image(media.public);
  store.blocks['home-introduction'].draft.media=image(media.draft);
  const cycle=cycleFixture(store,services);applyHandoffImportIsolated(store,cycle.batch,services,cycle.sources,'Synthetic H01.6 import',cycle.evidence);
  store.blocks['cycle-intro'].draft.media=image(media.privateBlock);store.blocks['cycle-intro'].published.media=image(media.privateBlock);
  const baseBlock=(id:string,type:BlockContent['type'],extra:Partial<BlockContent>={}):BlockContent=>({id,type,title:'Synthetic H01.6 '+id,eyebrow:'',body:'Synthetic isolated route fixture',items:[],links:[],...extra});
  const definitions=[baseBlock('qa-h01-intro','B01'),baseBlock('qa-h01-contents','B20'),baseBlock('qa-h01-scope-one','B06',{items:[{title:'First synthetic scope',text:'Fixture only'}]}),baseBlock('qa-h01-scope-two','B06',{items:[{title:'Second synthetic scope',text:'Fixture only'}]}),baseBlock('qa-h01-disabled','B02',{media:image(media.disabled)})];
  for(const b of definitions){command('blocks',b.id,'create',b);publish('blocks',b.id);}
  const layout={id:'qa-h01-anchor-layout',name:'Synthetic H01.6 anchors',description:'Synthetic repeated scope verification',placements:definitions.map((b,i)=>({id:'qa-slot-'+i,block:b.type,rule:i===4?'C':'R',contract:'Synthetic test'}))};
  command('templates',layout.id,'create',layout);publish('templates',layout.id);
  const page:PageComposition={id:'qa-h01-anchors',template:layout.id,path:'/qa-h01-anchors',serviceId:'end-of-lease-cleaning',title:'Synthetic H01.6 anchor page',description:'Synthetic isolated test page',intent:'Test repeated generated anchors',placements:definitions.map((b,i)=>({slot:'qa-slot-'+i,type:b.type,ref:b.id,enabled:i!==4}))};
  command('pages',page.id,'create',page);command('pages',page.id,'save',page);publish('pages',page.id);
  // A published but unused block attached only to a private page grants no public media access.
  const orphan=baseBlock('qa-h01-orphan','B01',{media:image(media.privatePage)});command('blocks',orphan.id,'create',orphan);publish('blocks',orphan.id);
  store.pages['cycle-page-b'].draft.placements[0].ref=orphan.id;store.pages['cycle-page-b'].published.placements[0].ref=orphan.id;
  const guide=bundleFixture();guide.page.serviceId='tile-grout-cleaning';guide.page.path='/guides/tile-grout-cleaning/qa-h01-public-guide';guide.page.title='Synthetic H01.6 published guide';
  const imported=applyDraftBundle(store,guide,'Synthetic H01.6 author',services,publishedServicePaths);
  const article=store.pages[imported.pageId];const today=new Date().toISOString().slice(0,10);article.draft.article!.publishedOn=today;article.draft.article!.updatedOn=today;command('pages',imported.pageId,'save',article.draft);
  for(const p of article.draft.placements.filter(p=>p.enabled)){
    const b=store.blocks[p.ref];
    if(b.draft.type==='B23')b.draft.authorReview={author:'Synthetic author',authorRole:'Test author',reviewer:'Synthetic reviewer',reviewerRole:'Test reviewer',reviewedOn:today};
    if(b.draft.type==='B24')b.draft.sources!.forEach(s=>{s.reviewed=true;s.retrievedOn=today;});
    if(['B23','B24'].includes(b.draft.type))command('blocks',p.ref,'save',b.draft);
    publish('blocks',p.ref);
  }
  publish('pages',imported.pageId);
  const privateGuide=bundleFixture();privateGuide.page.serviceId='tile-grout-cleaning';privateGuide.page.path='/guides/tile-grout-cleaning/qa-h01-private-guide';privateGuide.page.title='QA_H01_PRIVATE_GUIDE_MARKER';
  applyDraftBundle(store,privateGuide,'Synthetic H01.6 author',services,publishedServicePaths);
  // A private blog uses its own family and empty required slots, never an A10 bundle.
  command('pages','qa-h01-private-blog','create',{id:'qa-h01-private-blog',template:'A12',path:'/blog/qa-h01-private-blog',serviceId:'end-of-lease-cleaning',title:'QA_H01_PRIVATE_BLOG_MARKER',description:'Synthetic private blog fixture',intent:'Verify unpublished article exclusion'});
  return {anchorPath:page.path,guidePath:guide.page.path,privatePaths:['/synthetic-a/','/synthetic-b/',privateGuide.page.path+'/','/blog/qa-h01-private-blog/'],privateMarkers:['QA_H01_PRIVATE_GUIDE_MARKER','QA_H01_PRIVATE_BLOG_MARKER'],publicPaths:publicLinks(store,publishedServicePaths)};
}
