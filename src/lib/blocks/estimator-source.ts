import assert from "node:assert/strict";
import {sourceValue,type ImportEvidence} from "./handoff-evidence";
import type {ImportOperation} from "./handoff-import";
import type {BlockContent} from "./schema";
import type {EstimatorCopy} from "../quote/estimator-copy";
export function projectEstimatorSource(itemId:string,evidence:ImportEvidence,sources:ReadonlyMap<string,Uint8Array>):ImportOperation {
 const fields=evidence.fields.filter(f=>f.itemId===itemId&&f.block==="B09"&&!/:button-|:sentence-/.test(f.id));assert.equal(fields.length,10);
 const estimator={schema:1} as EstimatorCopy;
 const block:BlockContent={id:"source-"+itemId+"-b09",type:"B09",title:"",eyebrow:"",body:"",items:[],links:[],estimator};
 const labels:Record<string,Exclude<keyof EstimatorCopy,"schema">>={"Input helper 1":"inputHelper1","Input helper 2":"inputHelper2","Input helper 3":"inputHelper3","Extra description 1":"extraDescription1","Extra description 2":"extraDescription2","Result explanation":"resultExplanation","Changed-selection notice":"changedNotice","Action label":"actionLabel"};
 const projections:ImportOperation["projections"]=[];
 for(const field of fields){const label=field.id.slice((itemId+":B09:").length),copy=sourceValue(field,sources);assert.equal(typeof copy,"string");let pointer:string;
 if(label==="Heading"){block.title=copy as string;pointer="/title";}else if(label==="Introductory line"){block.body=copy as string;pointer="/body";}else{assert.ok(labels[label],field.id);estimator[labels[label]]=copy as string;pointer="/estimator/"+labels[label];}projections.push({fieldId:field.id,pointer});}
 for(const anchor of evidence.fields.filter(f=>f.itemId===itemId&&f.block==="B09"&&/:sentence-.*:anchor$/.test(f.id))){
  const quote=sourceValue(anchor,sources) as string,hrefField=evidence.fields.find(f=>f.id===anchor.id.replace(/:anchor$/,":href"));assert.ok(hrefField);
  const parents=fields.filter(f=>(sourceValue(f,sources) as string).includes(quote));assert.equal(parents.length,1,"Unambiguous estimator sentence source required");
  const parent=parents[0],text=sourceValue(parent,sources) as string,start=text.indexOf(quote),field=projections.find(p=>p.fieldId===parent.id)!.pointer;assert.equal(text.indexOf(quote,start+quote.length),-1);
  block.inlineLinks||=[];const index=block.inlineLinks.length;block.inlineLinks.push({field,start,end:start+quote.length,quote,href:sourceValue(hrefField,sources) as string});
  projections.push({fieldId:parent.id,pointer:"/inlineLinks/"+index,transform:{kind:"inline-link-v1",field,start,anchorFieldId:anchor.id,hrefFieldId:hrefField.id}});
 }
 return {kind:"blocks",id:block.id,itemId,version:null,source:{...fields[0].source,start:0,end:sources.get(fields[0].source.path)!.length},content:block as unknown as Record<string,unknown>,projections};
}
