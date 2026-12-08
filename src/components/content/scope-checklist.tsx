"use client";
import { useId, useState } from "react";
import type {ReactNode} from "react";
import Link from "@/components/ui/public-link";
import { scopeStatusLabels, type ServiceScope } from "@/lib/blocks/scope";
export function ScopeChecklist({scope,interactive=false,printLabel="Print this checklist",resetLabel="Clear ticks",anchorPrefix,groupMedia={},selectionNote="Ticks are personal notes and do not change your booked scope."}:{anchorPrefix?:string;groupMedia?:Record<string,ReactNode>;scope:ServiceScope;interactive?:boolean;printLabel?:string;resetLabel?:string;selectionNote?:string}){
 const instance=useId().replace(/[^a-zA-Z0-9-]/g,'-');const prefix=anchorPrefix||instance;const [checked,setChecked]=useState<Set<string>>(()=>new Set());
 return <div className="scope-checklist" data-scope-version={scope.version} data-scope-service={scope.serviceId}>
  <p className="scope-version">Scope {scope.version}{scope.effectiveOn&&<> · Effective <time dateTime={scope.effectiveOn}>{scope.effectiveOn}</time></>}</p>
  {interactive&&<><div className="scope-actions"><button type="button" className="button button-secondary" onClick={()=>window.print()}>{printLabel}</button><button type="button" className="text-button" onClick={()=>setChecked(new Set())}>{resetLabel}</button></div><p className="scope-personal-note">{selectionNote}</p></>}
  <nav className="scope-jump" aria-label="Checklist groups"><ul>{scope.groups.map(g=><li key={g.id}><a href={`#scope-${prefix}-${g.id}`}>{g.title}</a></li>)}</ul></nav>
  {scope.conditions.length>0&&<aside className="scope-conditions" aria-label="Scope conditions">{scope.conditions.map((c,i)=><p key={i}>{c}</p>)}</aside>}
  {scope.groups.map(g=><section key={g.id} id={`scope-${prefix}-${g.id}`} className="scope-group"><h3>{g.title}</h3>{groupMedia[g.id]}<ul>{g.tasks.map(task=><li key={task.id} className="scope-task"><div>{interactive&&<input type="checkbox" id={`task-${prefix}-${task.id}`} checked={checked.has(task.id)} onChange={e=>setChecked(current=>{const next=new Set(current);if(e.target.checked)next.add(task.id);else next.delete(task.id);return next;})}/>}<div className="scope-task-copy">{interactive?<label htmlFor={`task-${prefix}-${task.id}`}>{task.text}</label>:<p>{task.text}</p>}<div className="scope-statuses">{task.statuses.map(s=><span className={`scope-status scope-status-${s}`} key={s}>{scopeStatusLabels[s]}</span>)}</div>{task.condition&&<p className="scope-condition">{task.condition}</p>}</div></div></li>)}</ul></section>)}
  {scope.policyHref&&<p><Link href={scope.policyHref}>Service conditions</Link></p>}
 </div>;
}
