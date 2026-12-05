/** URL spelling only: callers must still check publication and reject collisions. */
export const canonicalOrigin = "https://www.instantcleaningexperts.com.au";
export const routeAliases = [
  ["/services/tile-grout-cleaning", "/services/tile-and-grout-cleaning"],
  ["/services/disinfection-sanitisation", "/services/disinfection-and-sanitisation"],
  ["/locations/nsw/suburbs/sydney", "/locations/nsw/regions/sydney"],
  ["/locations/nsw/suburbs/sydney/end-of-lease-cleaning", "/locations/nsw/regions/sydney/end-of-lease-cleaning"],
] as const;
export function publicPathKey(path: string): string | null {
  if (path.startsWith("//")) return null;
  if (!/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*\/?$/i.test(path)) return null;
  const key = path.toLowerCase().replace(/\/$/, "") || "/";
  return /^\/(admin|api|_next|assets|images)(\/|$)/.test(key) ? null : key;
}
export function canonicalPath(path: string): string | null {
  const key = publicPathKey(path);
  if (key === null) return null;
  const target = routeAliases.find(([old]) => old === key)?.[1] || key;
  return target === "/" ? "/" : target + "/";
}
export function lookupPaths(path: string): string[] {
  const canonical = canonicalPath(path);
  if (canonical === null) return [];
  const key = canonical.replace(/\/$/, "") || "/";
  return [key, ...routeAliases.filter(([, target]) => target === key).map(([old]) => old)];
}
export function publicHref(href: string): string {
  const match = href.match(/^([^?#]*)([?#].*)?$/);
  const path = match && canonicalPath(match[1]);
  return path ? path + (match?.[2] || "") : href;
}
export function canonicalUrl(path: string): string | null {
  const canonical = canonicalPath(path);
  return canonical ? canonicalOrigin + canonical : null;
}

/** Call only after public eligibility has been established. Never promote a URL. */
export function canonicalDestination(requestUrl: string): URL | null {
  const target = new URL(requestUrl);
  const path = canonicalPath(target.pathname);
  if (!path) return null;
  target.pathname = path;
  if (["instantcleaningexperts.com.au", "www.instantcleaningexperts.com.au"].includes(target.hostname)) {
    target.protocol = "https:"; target.hostname = "www.instantcleaningexperts.com.au"; target.port = "";
  }
  return target;
}
