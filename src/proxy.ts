import { canonicalPath, canonicalDestination, lookupPaths } from "@/lib/canonical-url";
import { NextResponse, type NextRequest } from "next/server";
import { knownLinks } from "@/lib/blocks/schema";
import { readCompositions } from "@/lib/blocks/store";
import { publicServices } from "@/lib/admin/content-store";
import { publishedRecovery } from "@/lib/blocks/recovery";
import { publishedSearchIndex } from "@/lib/site-search";
import { recoveryDocument } from "@/lib/recovery-html";
import {createHash} from "node:crypto";
import {analyticsEnvironment} from "@/lib/content-analytics/server";
import {safeRecoveryPath} from "@/lib/content-analytics/model";
import {signContentStamp} from "@/lib/content-analytics/stamp";

// Check publication before redirects or the streaming shell sends HTTP 200.
// Private endpoints and static assets retain their existing handlers.
export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (/^\/(admin|api|_next)(\/|$)/i.test(pathname) || /^\/(?:brand|images)\//.test(pathname) || /^\/(?:next|window|vercel|file|globe)\.svg$/.test(pathname) || /^\/(?:icon|apple-icon|favicon|robots|sitemap)\.[a-z0-9]+$/.test(pathname)) return NextResponse.next();
  const [store, services] = await Promise.all([readCompositions(), publicServices()]);
  const index = publishedSearchIndex(store, services);
  const recovery = publishedRecovery(store);
  if (/^\/search\/?$/i.test(pathname)) {
    if (!["GET", "HEAD"].includes(request.method)) return new NextResponse(null, {status:405,headers:{Allow:"GET, HEAD"}});
    const target = canonicalDestination(request.url)!;
    if (pathname !== target.pathname || target.origin !== request.nextUrl.origin) return NextResponse.redirect(target,301);
    return new NextResponse(request.method === "HEAD" ? null : recoveryDocument(recovery,index,request.nextUrl.searchParams.get("q") || ""), {status:200,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex, follow"}});
  }
  const candidates = lookupPaths(pathname);
  if (candidates.length) {
    const records = Object.values(store.pages).filter(record => record.publishedRevision > 0 && candidates.includes(record.published.path));
    // Ambiguous ownership fails closed; never silently shadow an existing page.
    const eligible = records.length === 1 ? records[0].published.path : records.length === 0 ? candidates.find(path =>
      knownLinks.includes(path) || ["/guides", "/blog"].includes(path) || services.some(service => path === `/guides/${service.slug}` || path === `/services/${service.slug}`)
    ) : undefined;
    if (eligible && !candidates.includes("/404")) {
      const canonical = canonicalPath(pathname)!;
      const target = canonicalDestination(request.url)!;
      if (["GET", "HEAD"].includes(request.method) && (pathname !== canonical || target.origin !== request.nextUrl.origin)) return NextResponse.redirect(target, 301);
      const headers = new Headers(request.headers); headers.set("x-ice-public-path", canonical);
      const internal = request.nextUrl.clone(); internal.pathname = eligible;
      const response = pathname === eligible ? NextResponse.next({ request: { headers } }) : NextResponse.rewrite(internal, { request: { headers } });
      response.headers.set("X-Robots-Tag", "noindex, nofollow");
      return response;
    }
  }
  const collect = analyticsEnvironment() && request.method === "GET" && safeRecoveryPath(pathname) && !request.cookies.has("ice_staff") && request.cookies.get("ice_analytics_consent")?.value === "1" && !/bot|crawler|spider|headless/i.test(request.headers.get("user-agent") || "");
  const stamp = collect ? signContentStamp(pathname,createHash("sha256").update(JSON.stringify(recovery)).digest("hex"),"not-found") : undefined;
  return new NextResponse(request.method === "HEAD" ? null : recoveryDocument(recovery,index,undefined,stamp?{path:pathname,stamp}:undefined), { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, follow" } });
}
export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
