import test from "node:test";
import assert from "node:assert/strict";
import {renderToStaticMarkup} from "react-dom/server";
import {PriceEstimator} from "../src/components/content/price-estimator";
import {validateBlock,type BlockContent} from "../src/lib/blocks/schema";
import type {EstimatorCopy} from "../src/lib/quote/estimator-copy";
const copy:EstimatorCopy={schema:1,inputHelper1:"Choose rooms.",inputHelper2:"Choose condition.",inputHelper3:"Choose a date.",extraDescription1:"Carpet steam cleaning: count rooms.",extraDescription2:"Furnishing needs assessment.",resultExplanation:"Guide only.",changedNotice:"Selections changed.",actionLabel:"Continue"};
test("estimator sentence links remain in their exact helper span and reject stale or unsupported pointers",()=>{
 const quote="Carpet steam cleaning",block:BlockContent={id:"qa-estimator-copy",type:"B09",title:"Estimator",eyebrow:"",body:"Scope",items:[],links:[],estimator:copy,inlineLinks:[{field:"/estimator/extraDescription1",start:0,end:quote.length,quote,href:"/services/carpet-cleaning/"}]};
 const valid=validateBlock(block,block,["/services/carpet-cleaning/"],true),html=renderToStaticMarkup(<PriceEstimator copy={valid.estimator!} inlineLinks={valid.inlineLinks} sourcePath="/services/end-of-lease-cleaning"/>);
 assert.match(html,/<a[^>]*href="\/services\/carpet-cleaning\/?"[^>]*>Carpet steam cleaning<\/a>: count rooms\./);
 assert.throws(()=>validateBlock({...block,inlineLinks:[{...block.inlineLinks![0],start:1}]},block,["/services/carpet-cleaning/"],true));
 assert.throws(()=>validateBlock({...block,inlineLinks:[{...block.inlineLinks![0],field:"/estimator/actionLabel"}]},block,["/services/carpet-cleaning/"],true));
});
test("blank estimator copy is a private draft and cannot pass editorial review",()=>{
 const blank={...copy,inputHelper1:""},block:BlockContent={id:"qa-incomplete-estimator",type:"B09",title:"Estimator",eyebrow:"",body:"Scope",items:[],links:[],estimator:blank};
 assert.equal(validateBlock(block,block,[],true).estimator!.inputHelper1,"");
 assert.throws(()=>validateBlock(block,block,[],false),/Complete every estimator copy/);
});
