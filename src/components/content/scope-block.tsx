import {MediaSlots} from "./media-slots";
import type { BlockContent } from "@/lib/blocks/schema";
import { resolveChecklist, type ScopeSources } from "@/lib/blocks/scope";
import { ScopeChecklist } from "./scope-checklist";
export function ScopeBlock({block,sources={},serviceId,preview=false}:{block:BlockContent;sources?:ScopeSources;serviceId:string;preview?:boolean}){
 if(block.type==="B06"&&block.scope)return <ScopeChecklist key={`${block.id}:${block.scope.version}`} scope={block.scope} source={block} anchorPrefix={block.id} groupMedia={Object.fromEntries(block.scope.groups.map(g=>[g.id,<MediaSlots key={g.id} block={block} slot="checklist" targetId={g.id} preview={preview}/>]))}/>;
 if(block.type!=="B19")return null;
 const scope=resolveChecklist(block,sources,serviceId);if(!scope)return preview?<p>Choose a matching published scope revision to preview this checklist.</p>:null;
 return <>{preview&&block.checklist!.scopeRevision===0&&<p className="scope-preview-note">Private source preview · this scope is not approved for publication.</p>}<ScopeChecklist key={`${block.checklist!.scopeId}:${block.checklist!.scopeRevision}`} scope={scope} source={sources[block.checklist!.scopeId]?.content} anchorPrefix={block.id} groupMedia={Object.fromEntries(scope.groups.map(g=>[g.id,<MediaSlots key={g.id} block={block} slot="checklist" targetId={g.id} preview={preview}/>]))} interactive printLabel={block.checklist!.printLabel} resetLabel={block.checklist!.resetLabel||undefined} selectionNote={block.checklist!.selectionNote||undefined}/></>;
}
