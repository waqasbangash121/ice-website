"use client";
import type {BlockContent} from "@/lib/blocks/schema";
import type {EstimatorCopy} from "@/lib/quote/estimator-copy";
export function EstimatorFields({block,change}:{block:BlockContent;change:(patch:Partial<BlockContent>)=>void}) {
 if(block.type!=="B09")return null;
 if(!block.estimator)return <button type="button" onClick={()=>change({estimator:{schema:1,inputHelper1:"",inputHelper2:"",inputHelper3:"",extraDescription1:"",extraDescription2:"",resultExplanation:"",changedNotice:"",actionLabel:""}})}>Add estimator copy</button>;
 return <details className="inspector-controls inspector-group" open><summary>Estimator copy</summary>{(Object.keys(block.estimator).filter(k=>k!=="schema") as Exclude<keyof EstimatorCopy,"schema">[]).map(key=>{const label=key.replace(/([A-Z])/g," $1").replace(/(\D)(\d)/g,"$1 $2").toLowerCase().replace(/^./,c=>c.toUpperCase());return <label className="inspector-field" key={key}>{label}<textarea aria-label={label} rows={3} maxLength={2000} value={block.estimator![key]} onChange={e=>change({estimator:{...block.estimator!,[key]:e.target.value}})}/></label>;})}</details>;
}
