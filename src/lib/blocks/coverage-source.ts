import assert from "node:assert/strict";
import {sourceValue,type ImportEvidence} from "./handoff-evidence";
import type {ImportOperation} from "./handoff-import";
import type {BlockContent} from "./schema";
import {defaultCoverageCopy,type CoverageCopy} from "../geography/coverage-model";
export function projectCoverageSource(itemId:string,evidence:ImportEvidence,sources:ReadonlyMap<string,Uint8Array>):ImportOperation{
 const fields=evidence.fields.filter(f=>f.itemId===itemId&&f.block==="B04"&&!/:button-|:sentence-/.test(f.id));assert.ok(fields.length);
 const checker={...defaultCoverageCopy};const block:BlockContent={id:"source-"+itemId+"-b04",type:"B04",title:"",eyebrow:"",body:"",items:[],links:[],actions:[],checker};
 const labels:Record<string,Exclude<keyof CoverageCopy,"schema">>={"Input label":"inputLabel","Placeholder":"placeholder","Selection instruction":"selectionInstruction","Action label":"checkLabel","Coverage qualification":"qualification","Result heading (covered)":"coveredHeading","Result text (covered)":"coveredText","Result heading (no match)":"askHeading","Result text (no match)":"askText","Result action label":"quoteLabel"};
 const projections:ImportOperation["projections"]=[];
 for(const field of fields){const label=field.id.slice((itemId+":B04:").length),copy=sourceValue(field,sources);assert.equal(typeof copy,"string");let pointer:string;
  if(label==="Heading"){block.title=copy as string;pointer="/title";}else if(label==="Eyebrow"){block.eyebrow=copy as string;pointer="/eyebrow";}else if(label==="Introductory line"){block.body=copy as string;pointer="/body";}else{assert.ok(labels[label],field.id);checker[labels[label]]=copy as string;pointer="/checker/"+labels[label];}projections.push({fieldId:field.id,pointer});
 }
 assert.equal(fields.length,13);return{kind:"blocks",id:block.id,itemId,version:null,source:{...fields[0].source,start:0,end:sources.get(fields[0].source.path)!.length},content:block as unknown as Record<string,unknown>,projections};
}
