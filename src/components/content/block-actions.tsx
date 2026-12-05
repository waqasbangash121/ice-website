import type { BlockContent } from "@/lib/blocks/schema";
import { ButtonLink } from "@/components/ui/primitives";
import { quoteHref } from "@/components/quote/quote-link";

export function BlockActions({ block, context }: { block: BlockContent; context: { serviceId?: string; location?: string; sourcePath?: string } }) {
  return block.actions?.length ? <div className="actions">{block.actions.map((action,index) => <ButtonLink key={index} href={action.href === "/get-a-free-quote" ? quoteHref(context) : action.href} variant={action.secondary ? "secondary" : undefined}>{action.label}</ButtonLink>)}</div> : null;
}

