import {canonicalPath} from "@/lib/canonical-url";
import type { BlockContent } from "@/lib/blocks/schema";
import { ButtonLink } from "@/components/ui/primitives";
import { quoteHref } from "@/components/quote/quote-link";

export function BlockActions({ block, context }: { block: BlockContent; context: { serviceId?: string; location?: string; sourcePath?: string } }) {
  return block.actions?.length ? <div className="actions">{block.actions.map((action,index) => <ButtonLink key={index} href={canonicalPath(action.href.split("#")[0]) === "/get-a-free-quote/" ? quoteHref(context)+(action.href.includes("#")?"#"+action.href.split("#")[1]:"") : action.href} variant={action.secondary ? "secondary" : undefined}>{action.label}</ButtonLink>)}</div> : null;
}

