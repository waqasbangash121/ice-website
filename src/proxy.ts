import { canonicalOrigin, canonicalPath, canonicalDestination } from "@/lib/canonical-url";
import { historicalRedirect, legacyRequestUrl, sydneyHost } from "@/lib/historical-redirects";
import { productionIndexingEnabled, publishedRouteIndex, requestCanBeIndexed } from "@/lib/public-routes";
import { NextResponse, type NextRequest } from "next/server";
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
  const publicRead = request.method === "GET" || request.method === "HEAD";
  const external = legacyRequestUrl(request.url, request.headers.get("host"));
  const legacyHost = external.hostname === sydneyHost;
  if (pathname === "/robots.txt" && publicRead && productionIndexingEnabled(external.origin)) {
    const content = "User-agent: *\nAllow: /\nAllow: /api/media/\nDisallow: /admin/\nDisallow: /api/\nSitemap: " + canonicalOrigin + "/sitemap.xml\n";
    return new NextResponse(request.method === "HEAD" ? null : content, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  if (/^\/(admin|api|_next)(\/|$)/i.test(pathname) || /^\/(?:brand|images)\//.test(pathname) || /^\/(?:next|window|vercel|file|globe)\.svg$/.test(pathname) || /^\/(?:icon|apple-icon|favicon|robots|sitemap)\.[a-z0-9]+$/.test(pathname)) return NextResponse.next();
  const [store, services] = await Promise.all([readCompositions(), publicServices()]);
  if (!legacyHost && /^\/search\/?$/i.test(pathname)) {
    if (!publicRead) return new NextResponse(null, {status:405,headers:{Allow:"GET, HEAD"}});
    const target = canonicalDestination(external.href)!;
    if (pathname !== target.pathname || target.origin !== external.origin) return NextResponse.redirect(target,301);
    return new NextResponse(request.method === "HEAD" ? null : recoveryDocument(publishedRecovery(store), publishedSearchIndex(store, services), request.nextUrl.searchParams.get("q") || ""), {status:200,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex, follow"}});
  }
  const routes = publishedRouteIndex(store, services);
  const historical = publicRead ? historicalRedirect(external, routes) : undefined;
  if (historical) {
    if (routes.get(historical.pathname)) return NextResponse.redirect(historical, 301);
  } else if (!legacyHost) {
    const canonical = canonicalPath(pathname);
    const route = canonical && routes.get(canonical);
    if (route) {
      const target = canonicalDestination(external.href)!;
      if (publicRead && (pathname !== canonical || target.origin !== external.origin)) return NextResponse.redirect(target, 301);
      const indexable = publicRead && requestCanBeIndexed(external, route.path);
      const headers = new Headers(request.headers);
      headers.set("x-ice-public-path", route.path);
      headers.set("x-ice-indexable", indexable ? "1" : "0");
      const response = NextResponse.next({ request: { headers } });
      if (!indexable) response.headers.set("X-Robots-Tag", "noindex, nofollow");
      return response;
    }
  }
  const recovery = publishedRecovery(store);
  const collect = analyticsEnvironment() && request.method === "GET" && safeRecoveryPath(pathname) && !request.cookies.has("ice_staff") && request.cookies.get("ice_analytics_consent")?.value === "1" && !/bot|crawler|spider|headless/i.test(request.headers.get("user-agent") || "");
  const stamp = collect ? signContentStamp(pathname,createHash("sha256").update(JSON.stringify(recovery)).digest("hex"),"not-found") : undefined;
  return new NextResponse(request.method === "HEAD" ? null : recoveryDocument(recovery,publishedSearchIndex(store, services),undefined,stamp?{path:pathname,stamp}:undefined), { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, follow" } });
}
export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
