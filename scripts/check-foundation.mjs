import assert from "node:assert/strict";

const origin = new URL(process.argv[2] ?? "http://localhost:3000");
const pages = new Map();
const paths = [
  "/", "/services", "/services/end-of-lease-cleaning", "/get-a-free-quote",
  "/locations", "/locations/nsw", "/locations/nsw/suburbs/sydney",
  "/locations/nsw/suburbs/sydney/end-of-lease-cleaning",
];
for (const path of paths) {
  const response = await fetch(new URL(path, origin));
  assert.equal(response.status, 200, path);
  const html = await response.text();
  assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${path}: one H1`);
  assert.match(html, /noindex/, `${path}: development indexation policy`);
  assert.doesNotMatch(html, /Create Next App|Geist/, `${path}: starter content removed`);
  pages.set(path, html);
}
const serviceCount = (pages.get("/services").match(/<article[\s>]/g) ?? []).length;
assert.ok(serviceCount >= 12, "seed catalogue and any additional published services are available");

for (const [path, html] of pages) {
  for (const match of html.matchAll(/<a\s[^>]*href="([^"]+)"/g)) {
    const url = new URL(match[1].replaceAll("&amp;", "&"), new URL(path, origin));
    if (url.origin !== origin.origin) continue;
    if (!pages.has(url.pathname)) {
      const response = await fetch(new URL(url.pathname, origin));
      assert.equal(response.status, 200, `${path}: destination exists: ${url.pathname}`);
      pages.set(url.pathname, await response.text());
    }
    if (url.hash) {
      assert.ok(pages.get(url.pathname).includes(`id="${url.hash.slice(1)}"`), `${path}: anchor exists: ${url.hash}`);
    }
  }
}
const missing = await fetch(new URL("/foundation-missing-page", origin));
assert.equal(missing.status, 404);
assert.match(await missing.text(), /Page Not Found/);
assert.match(await (await fetch(new URL("/robots.txt", origin))).text(), /Disallow: \//);
console.log(`Journey page checks passed: ${pages.size} pages, ${serviceCount} services, internal links/anchors, metadata, robots and HTTP 404.`);
