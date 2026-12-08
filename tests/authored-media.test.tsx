import test from 'node:test';
import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {validateBlock,supportsBlock,supportsDraftBlock,type BlockContent} from '../src/lib/blocks/schema';
import {visibleMediaSlots,type MediaSlot} from '../src/lib/blocks/media-slots';
import {ComposedServicePage} from '../src/components/content/block-renderer';
import {AuthoredFieldsEditor} from '../src/components/admin/authored-fields';
import {MediaSlotFieldsEditor} from '../src/components/admin/media-slot-fields';
import {richPageIssues} from '../src/lib/blocks/rich-publication';
import {richDestinations} from '../src/lib/blocks/rich-content';
import {seedCompositions} from '../src/lib/blocks/seeds';
import {baseBlock,scopeCommand,scopeFixture} from './scope-fixtures';
import {ArticleResultsBlock} from '../src/components/content/article-results-block';
import {defaultListing,validateListing,matchesListingFilter} from '../src/lib/blocks/listing';
const page={id:'homepage',template:'A01',path:'/',serviceId:'',title:'Synthetic page',description:'Synthetic page',intent:'Verification',placements:[]};
const image=():MediaSlot=>({id:'media-test',slot:'section',targetId:'',src:'/api/media/12345678-1234-4234-8234-123456789abc.webp',alt:' Exact alternative text ',caption:' Illustrative image only ',title:' Exact title ',width:800,height:1200,sourceName:'original.webp',sourceReference:'Synthetic source receipt',sourceSlot:'section:one',originalUrl:'https://example.org/original.webp',notes:'Exact crop note',sourceSha256:'a'.repeat(64),permissionReference:'Synthetic permission',jobReference:'',reviewedBy:'Synthetic reviewer',reviewedOn:'2026-12-08',kind:'illustrative',held:false,fit:'contain',positionX:50,positionY:50});
const authored=():NonNullable<import("../src/lib/blocks/authored").AuthoredFields["authored"]>=>({schema:1 as const,groups:[{id:'group-one',title:' Exact group ',introduction:' Exact introduction\nSecond line. ',items:[{id:'card-one',title:' Exact title ',text:' Exact Services sentence. ',serviceId:'',links:[{label:' Exact destination ',href:'/services',summary:' Exact destination summary '}]}]}]});
test('grouped variants preserve exact copy and sentence links across validation and full layouts',()=>{
 const block:BlockContent={...baseBlock('authored-cards','B03'),body:'',authored:authored(),inlineLinks:[{field:'/authored/groups/0/items/0/text',start:7,end:15,quote:'Services',href:'/services'}]};
 const valid=validateBlock(block,block,['/services'],true);assert.deepEqual(valid.authored,block.authored);assert.deepEqual(richDestinations(block),['/services','/services']);
 const html=renderToStaticMarkup(<ComposedServicePage page={page} blocks={[baseBlock('intro','B01'),valid]} draftPreview/>);
 assert.match(html,/ Exact group /);assert.match(html,/Exact <a href="\/services\/?">Services<\/a> sentence/);assert.match(html,/ Exact destination summary /);assert.equal((html.match(/Exact title/g)||[]).length,1);
 assert.match(renderToStaticMarkup(<AuthoredFieldsEditor block={block} change={()=>{}}/>),/Destination 1/);
 assert.throws(()=>validateBlock({...block,items:[{title:'Duplicate',text:'Duplicate'}]},block,['/services'],true),/duplicating|does not support/);
 assert.throws(()=>validateBlock({...block,authored:{...authored(),groups:[...authored().groups,...authored().groups]}},block,['/services'],true),/unique/);
});
test('authored contents retain labels and target real scope groups and repeated sections',()=>{
 const scope={...baseBlock('scope-one','B06'),scope:scopeFixture(),items:[]};
 const contents={...baseBlock('contents-one','B20'),contents:[{label:' Exact room label ',targetType:'B06',occurrence:0,targetId:'scope-scope-one-kitchen'},{label:'Exact extras label',targetType:'B07',occurrence:1}]};
 const blocks=[baseBlock('intro','B01'),contents,scope,baseBlock('extras-one','B07'),baseBlock('extras-two','B07')];
 const html=renderToStaticMarkup(<ComposedServicePage page={{...page,id:'checklist',serviceId:'end-of-lease-cleaning'}} blocks={blocks}/>);
 assert.match(html,/href="#scope-scope-one-kitchen"/);assert.match(html,/id="scope-scope-one-kitchen"/);assert.match(html,/href="#block-b07-4"/);assert.match(html,/ Exact room label /);
 const store=seedCompositions();assert.deepEqual(richPageIssues(page,blocks,store,[]),[]);
 const broken=structuredClone(contents);broken.contents[0].targetId='missing-anchor';assert.ok(richPageIssues(page,[...blocks.filter(b=>b!==contents),broken],store,[]).some(i=>i.includes('Contents')));
});
test('mapped images hide held or unreviewed slots and never expose private receipts',()=>{
 const block={...baseBlock('image-one','B21'),mediaSlots:{schema:1 as const,entries:[image()]}};
 const valid=validateBlock(block,block,[],true);assert.deepEqual(valid.mediaSlots,block.mediaSlots);
 let html=renderToStaticMarkup(<ComposedServicePage page={page} blocks={[baseBlock('intro','B01'),valid]}/>);
 assert.match(html,/width="800" height="1200"/);assert.match(html,/ Exact alternative text /);assert.ok(!html.includes('Synthetic source receipt'));assert.ok(!html.includes('Synthetic reviewer'));assert.ok(!html.includes('original.webp'));
 block.mediaSlots.entries[0].held=true;html=renderToStaticMarkup(<ComposedServicePage page={page} blocks={[baseBlock('intro','B01'),block]}/>);assert.ok(!html.includes('/api/media/'));
 assert.equal(visibleMediaSlots('B11',{mediaSlots:{schema:1,entries:[image()]}}).length,0);
 assert.equal(visibleMediaSlots('B21',block,true).length,1);
 assert.match(renderToStaticMarkup(<MediaSlotFieldsEditor block={block} change={()=>{}}/>),/Keep image held/);
});
test('authoritative create, copy and image changes require a separate review save',()=>{
 const store=seedCompositions();const block={...baseBlock('image-review','B21'),mediaSlots:{schema:1 as const,entries:[image()]}};
 scopeCommand(store,'blocks',block.id,'create',block);assert.equal(store.blocks[block.id].draft.mediaSlots!.entries[0].reviewedBy,'');
 const saved=structuredClone(store.blocks[block.id].draft);saved.mediaSlots!.entries[0].reviewedBy='Synthetic reviewer';saved.mediaSlots!.entries[0].reviewedOn='2026-12-08';scopeCommand(store,'blocks',block.id,'save',saved);assert.equal(store.blocks[block.id].draft.mediaSlots!.entries[0].reviewedBy,'Synthetic reviewer');
 saved.mediaSlots!.entries[0].alt+=' changed';scopeCommand(store,'blocks',block.id,'save',saved);assert.equal(store.blocks[block.id].draft.mediaSlots!.entries[0].reviewedBy,'');
 assert.ok(supportsDraftBlock('B37'));assert.ok(!supportsBlock('B37'));assert.ok(!supportsDraftBlock('B09'));
});
test('full A17 composition uses one supplied journey and excludes inactive state copy',()=>{
 const blocks=[baseBlock('intro','B01'),baseBlock('form','B33'),baseBlock('summary','B34'),baseBlock('recovery','B35'),baseBlock('pathways','B36')];blocks[4].links=[{label:'Existing enquiry',href:'/services'}];
 const html=renderToStaticMarkup(<ComposedServicePage page={{...page,id:'quote',template:'A17',path:'/get-a-free-quote'}} blocks={blocks} quoteJourney={<form id="single-journey">Single journey</form>}/>);
 assert.equal((html.match(/id="single-journey"/g)||[]).length,1);assert.match(html,/Existing enquiry/);assert.ok(!html.includes('Synthetic recovery'));assert.ok(!html.includes('Synthetic summary'));
});
test('multi-target helper links retain one exact source line with distinct destinations',()=>{
 const block={...baseBlock('multi-helper','B05'),links:[],authored:authored(),inlineLinks:[{field:'/authored/groups/0/items/0/helper',start:9,end:17,quote:'Brisbane',href:'/locations/qld/regions/brisbane/'},{field:'/authored/groups/0/items/0/helper',start:21,end:31,quote:'Gold Coast',href:'/locations/qld/regions/gold-coast/'}]};
 block.authored.groups[0].items[0]={...block.authored.groups[0].items[0],links:[],helper:'Open the Brisbane or Gold Coast page.'};
 const paths=block.inlineLinks.map(l=>l.href);validateBlock(block,block,paths,true);const html=renderToStaticMarkup(<ComposedServicePage page={page} blocks={[baseBlock('intro','B01'),block]} draftPreview/>);assert.match(html,/Open the <a href="\/locations\/qld\/regions\/brisbane\/?">Brisbane<\/a> or <a href="\/locations\/qld\/regions\/gold-coast\/?">Gold Coast<\/a> page\./);
});
test('source result titles, summaries and labels stay distinct and unavailable articles stay hidden',()=>{
 const block={...baseBlock('source-results','B26'),body:'',authored:authored()};block.authored.groups[0].items[0].links=[{label:' Exact read label ',href:'/blog/published/',summary:' Exact helper '}];
 const articles=[{id:'published',path:'/blog/published',title:'Catalogue title',description:'Catalogue description',serviceId:'house-cleaning',kind:'blog' as const,publishedOn:'2026-12-08'},{id:'unrelated',path:'/blog/unrelated',title:'Unrelated catalogue title',description:'Unrelated',serviceId:'house-cleaning',kind:'blog' as const,publishedOn:'2026-12-08'}];
 const html=renderToStaticMarkup(<ArticleResultsBlock block={block} articles={articles} kind="blog"/>);assert.ok(html.includes(' Exact title '));assert.ok(html.includes(' Exact read label '));assert.ok(!html.includes('Catalogue title'));assert.ok(!html.includes('Unrelated catalogue title'));
 assert.ok(!renderToStaticMarkup(<ArticleResultsBlock block={block} articles={[]} kind="blog"/>).includes(' Exact read label '));
 const preview=renderToStaticMarkup(<ArticleResultsBlock block={block} articles={[]} kind="blog" preview/>);assert.ok(preview.includes(' Exact read label '));assert.ok(!preview.includes('<time'));
});
test('reviewed media frames retain crop ratio and prevent enlargement beyond measured source width',()=>{
 const entry={...image(),aspectRatio:16/9,fit:'cover' as const};const block={...baseBlock('framed-image','B21'),mediaSlots:{schema:1 as const,entries:[entry]}};assert.equal(validateBlock(block,block,[],true).mediaSlots!.entries[0].aspectRatio,16/9);const html=renderToStaticMarkup(<ComposedServicePage page={{...page,id:'media'}} blocks={[block]}/>);assert.match(html,/aspect-ratio:1\.777/);assert.match(html,/max-width:800px/);assert.match(html,/object-fit:cover/);
 assert.throws(()=>validateBlock({...block,mediaSlots:{schema:1,entries:[{...entry,aspectRatio:0}]}},block,[],true),/ratio/);
});
test('filter groups use explicit selectors and preserve exact source labels and placeholders',()=>{
 const copy={...defaultListing('blog'),searchPlaceholder:' Exact source placeholder ',filters:[{id:'lease-and-bond',label:' Exact source filter ',serviceIds:['end-of-lease-cleaning'],keywords:['bond']}]};assert.deepEqual(validateListing(copy),copy);
 assert.equal(matchesListingFilter({serviceId:'house-cleaning',title:'Bond preparation',description:''},copy.filters[0]),true);assert.equal(matchesListingFilter({serviceId:'house-cleaning',title:'Routine kitchen care',description:''},copy.filters[0]),false);assert.throws(()=>validateListing({...copy,filters:[{...copy.filters[0],serviceIds:[],keywords:[]}]}),/explicit/);
 const pricing={...baseBlock('private-price-copy','B08'),body:'Exact supplied $365 source copy',authored:authored()};assert.equal(validateBlock(pricing,pricing,[],true).body,pricing.body);assert.throws(()=>validateBlock(pricing,pricing,[]),/Prices remain disabled/);
});
test('empty proof hides filter headings; permitted proof remains filterable without exposing provenance',()=>{
 const filters={...baseBlock('proof-filters','B25'),title:'Synthetic proof filters',listing:{...defaultListing('blog'),searchPlaceholder:'Search exact proof'}};
 const evidence={...baseBlock('proof-collection','B11'),evidence:{schema:1 as const,collectionMethod:'Synthetic collection',moderation:'Synthetic moderation',entries:[{id:'evidence-job-one',title:'Synthetic actual job',text:'Exact public job text',sourceReference:'PRIVATE PROOF RECEIPT',sourceUrl:'',serviceId:'',localityId:'',observedOn:'2026-12-01',permissionReference:'PRIVATE CONSENT',reviewedBy:'Synthetic reviewer',reviewedOn:'2026-12-08',jobReference:'PRIVATE JOB',held:true}]}};
 let html=renderToStaticMarkup(<ComposedServicePage page={{...page,id:'proof'}} blocks={[baseBlock('intro','B01'),filters,evidence]}/>);assert.ok(!html.includes('Synthetic proof filters'));assert.ok(!html.includes('Synthetic actual job'));
 evidence.evidence.entries[0].held=false;html=renderToStaticMarkup(<ComposedServicePage page={{...page,id:'proof'}} blocks={[baseBlock('intro','B01'),filters,evidence]}/>);assert.match(html,/Search exact proof/);assert.match(html,/Exact public job text/);assert.ok(!html.includes('PRIVATE PROOF'));assert.equal((html.match(/Synthetic actual job/g)||[]).length,1);
});
