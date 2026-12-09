import { canonicalPath } from "@/lib/canonical-url";
import { ButtonLink } from "@/components/ui/primitives";

export function quoteHref(context: { serviceId?: string; location?: string; sourcePath?: string; coverageId?:string; coverageQuery?:string } = {}) {
  const params = new URLSearchParams();
  if(context.coverageId)params.set("coverage",context.coverageId);
  if(context.coverageQuery)params.set("coverage_query",context.coverageQuery);
  if (context.serviceId) params.set("service", context.serviceId);
  if (context.location) params.set("area", context.location);
  if (context.sourcePath) params.set("from", canonicalPath(context.sourcePath) || context.sourcePath);
  return "/get-a-free-quote/" + (params.size ? "?" + params : "");
}
export function QuoteLink({ serviceId, location, sourcePath, coverageId, coverageQuery, children = "Get a Free Quote" }: {
  serviceId?: string; location?: string; sourcePath?: string; coverageId?:string; coverageQuery?:string; children?: React.ReactNode;
}) {
  return <ButtonLink href={quoteHref({ serviceId, location, sourcePath,coverageId,coverageQuery })}>{children}</ButtonLink>;
}
