import { canonicalPath, canonicalDestination, lookupPaths } from "@/lib/canonical-url";
import { NextResponse, type NextRequest } from "next/server";
import { knownLinks } from "@/lib/blocks/schema";
import { readCompositions } from "@/lib/blocks/store";
import { publicServices } from "@/lib/admin/content-store";

// Check publication before redirects or the streaming shell sends HTTP 200.
// Private endpoints and static assets retain their existing handlers.
export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (/^\/(admin|api|_next)(\/|$)/i.test(pathname) || pathname.includes(".")) return NextResponse.next();
  const candidates = lookupPaths(pathname);
  if (candidates.length) {
    const [store, services] = await Promise.all([readCompositions(), publicServices()]);
    const records = Object.values(store.pages).filter(record => record.publishedRevision > 0 && candidates.includes(record.published.path));
    // Ambiguous ownership fails closed; never silently shadow an existing page.
    const eligible = records.length === 1 ? records[0].published.path : records.length === 0 ? candidates.find(path =>
      knownLinks.includes(path) || ["/guides", "/blog"].includes(path) || services.some(service => path === `/guides/${service.slug}` || path === `/services/${service.slug}`)
    ) : undefined;
    if (eligible) {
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
  return new NextResponse('<!doctype html><html lang="en-AU"><head><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page Not Found | Instant Cleaning Experts</title></head><body style="font-family:Arial,sans-serif;color:#092f4d;background:#f5f9fc;margin:0"><main style="max-width:48rem;margin:10vh auto;padding:2rem"><p>Instant Cleaning Experts</p><h1>Page Not Found</h1><p>We couldn’t find that page. Explore our cleaning services or return to the homepage.</p><p><a href="/services/">Explore Services</a> · <a href="/">Back to Home</a></p></main></body></html>', { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
