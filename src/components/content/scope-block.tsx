import type { BlockContent } from "@/lib/blocks/schema";
import { resolveChecklist, type ScopeSources } from "@/lib/blocks/scope";
import { ScopeChecklist } from "./scope-checklist";
export function ScopeBlock({block,sources={},serviceId,preview=false}:{block:BlockContent;sources?:ScopeSources;serviceId:string;preview?:boolean}){
 if(block.type==="B06"&&block.scope)return <ScopeChecklist key={`${block.id}:${block.scope.version}`} scope={block.scope}/>;
 if(block.type!=="B19")return null;
 const scope=resolveChecklist(block,sources,serviceId);if(!scope)return preview?<p>Choose a matching published scope revision to preview this checklist.</p>:null;
 return <ScopeChecklist key={`${block.checklist!.scopeId}:${block.checklist!.scopeRevision}`} scope={scope} interactive printLabel={block.checklist!.printLabel} resetLabel={block.checklist!.resetLabel} selectionNote={block.checklist!.selectionNote}/>;
}
