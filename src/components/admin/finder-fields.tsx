"use client";
import type { BlockContent } from "@/lib/blocks/schema";
import { defaultFinder } from "@/lib/geography/model";
import { BuilderIcon } from "./builder-icon";
const labels = {label:"Input label",placeholder:"Input placeholder",button:"Search button text",resultText:"Matching locality description",resultAction:"Matching locality link text",emptyTitle:"No-match heading",emptyText:"No-match description",emptyAction:"Quote button text",errorText:"Search error message"};
export function FinderFields({block,change}:{block:BlockContent;change:(patch:Partial<BlockContent>)=>void}) {
  if(block.type!=="B04")return null;
  const finder=block.finder??defaultFinder;
  return <details className="inspector-controls inspector-group inspector-disclosure" open><summary>Location search<BuilderIcon name="chevron"/></summary><div className="inspector-disclosure-body">{(Object.keys(labels) as (keyof typeof labels)[]).map(key=><label className="inspector-field" key={key}>{labels[key]}<textarea rows={key.endsWith("Text")?3:2} maxLength={1000} value={finder[key]} onChange={e=>change({finder:{...finder,[key]:e.target.value}})}/></label>)}<p className="inspector-hint">Use {"{name}"} in matching link text for the locality name. Results come from registered localities with published pages; coverage never reserves an appointment.</p></div></details>;
}

