import { canonicalOrigin, canonicalPath } from "./canonical-url";

// Source: preserved handoff archive, 5-site-wide/redirects.csv (24 HTTP 301 rows).
const main = new Map([
  ["/end-of-lease-cleaning-bond-cleaning", "/services/end-of-lease-cleaning/"],
  ["/general-cleaning", "/services/house-cleaning/"],
  ["/general-cleaning-2", "/services/house-cleaning/"],
  ["/carpet-cleaning", "/services/carpet-cleaning/"],
  ["/upholstery-cleaning", "/services/upholstery-cleaning/"],
  ["/window-cleaning", "/services/window-cleaning/"],
  ["/end-of-construction-cleaning", "/services/end-of-construction-cleaning/"],
  ["/tile-and-grout-cleaning", "/services/tile-and-grout-cleaning/"],
  ["/hardwood-floor-cleaning", "/services/hardwood-floor-cleaning/"],
  ["/commercial-flooring-care", "/services/commercial-floor-cleaning/"],
  ["/pressure-wadhing", "/services/pressure-washing/"],
  ["/disinfection-and-sanitization", "/services/disinfection-and-sanitisation/"],
  ["/pet-urine-removal", "/services/pet-urine-removal/"],
  ["/resources", "/guides/"],
  ["/gallery", "/case-studies/"],
  ["/about-us", "/about/"],
  ["/what-makes-us-different", "/about/"],
  ["/partner-with-us", "/about/partner-with-us/"],
  ["/free-quote", "/get-a-free-quote/"],
  ["/book-now", "/get-a-free-quote/"],
  ["/contact-us", "/contact/"],
]);

export const sydneyHost = "sydney.instantcleaningexperts.com.au";
const sydney = new Map([
  ["/", "/locations/nsw/regions/sydney/end-of-lease-cleaning/"],
  ["/privacy-policy.html", "/privacy-policy/"],
  ["/terms-condition.html", "/terms-and-conditions/"],
]);
const productionHosts = new Set(["www.instantcleaningexperts.com.au", "instantcleaningexperts.com.au"]);

/** Self-hosted Next.js may supply its internal listening hostname in request.url. */
export function legacyRequestUrl(url: string, host: string | null): URL {
  const external = new URL(url);
  const requestedHost = host?.toLowerCase();
  if (requestedHost && (productionHosts.has(requestedHost) || requestedHost === sydneyHost)) {
    external.host = requestedHost;
    external.port = "";
  }
  return external;
}

/** Host-specific historical mappings. The caller must verify live route eligibility. */
export function historicalRedirect(request: URL, existing: ReadonlyMap<string, unknown>): URL | undefined {
  const from = request.pathname.replace(/\/$/, "").toLowerCase() || "/";
  const isSydney = request.hostname === sydneyHost;
  if (!isSydney && !productionHosts.has(request.hostname)) return;
  const path = (isSydney ? sydney : main).get(from);
  if (!path) return;
  const existingPath = canonicalPath(request.pathname);
  // An active, distinct CMS page retains ownership on the main domain.
  if (!isSydney && existingPath && existingPath !== path && existing.has(existingPath)) return;
  const target = new URL(path, canonicalOrigin);
  target.search = request.search;
  return target;
}
