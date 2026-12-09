"use client";
import {defaultCoverageCopy,type CoverageCopy} from "@/lib/geography/coverage-model";
import type { BlockContent } from "@/lib/blocks/schema";
import { defaultFinder } from "@/lib/geography/model";
import { BuilderIcon } from "./builder-icon";
const labels = {label:"Input label",placeholder:"Input placeholder",button:"Search button text",resultText:"Matching locality description",resultAction:"Matching locality link text",emptyTitle:"No-match heading",emptyText:"No-match description",emptyAction:"Quote button text",errorText:"Search error message"};
export function FinderFields({block,change}:{block:BlockContent;change:(patch:Partial<BlockContent>)=>void}) {
  if(block.type!=="B04")return null;
  if(block.checker)return <details className="inspector-controls inspector-group inspector-disclosure" open><summary>National coverage checker<BuilderIcon name="chevron"/></summary><div className="inspector-disclosure-body">{(Object.keys(defaultCoverageCopy).filter(k=>k!=="schema") as (Exclude<keyof CoverageCopy,"schema">)[]).map(key=><label className="inspector-field" key={key}>{key.replace(/([A-Z])/g," $1").toLowerCase().replace(/^./,c=>c.toUpperCase())}<textarea aria-label={key.replace(/([A-Z])/g," $1").toLowerCase().replace(/^./,c=>c.toUpperCase())} rows={3} maxLength={2000} value={block.checker![key]} onChange={e=>change({checker:{...block.checker!,[key]:e.target.value}})}/></label>)}<p>All supplied coverage rows are searched. Yes/Ask are coverage guidance, never an appointment confirmation.</p></div></details>;
  const finder=block.finder??defaultFinder;
  return <details className="inspector-controls inspector-group inspector-disclosure" open><summary>Location search<BuilderIcon name="chevron"/></summary><div className="inspector-disclosure-body">{(Object.keys(labels) as (keyof typeof labels)[]).map(key=><label className="inspector-field" key={key}>{labels[key]}<textarea rows={key.endsWith("Text")?3:2} maxLength={1000} value={finder[key]} onChange={e=>change({finder:{...finder,[key]:e.target.value}})}/></label>)}<button type="button" onClick={()=>change({checker:defaultCoverageCopy})}>Use national coverage checker</button><p className="inspector-hint">Use {"{name}"} in matching link text for the locality name. Results come from registered localities with published pages; coverage never reserves an appointment.</p></div></details>;
}

