/** H01.1 data-only manifest. Inventory never grants publication. */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { canonicalOrigin, canonicalPath, lookupPaths, routeAliases } from "../src/lib/canonical-url";
const read = async (path: string) => JSON.parse(await readFile(path, "utf8"));
const existing = await read("docs/handoff-inventory/public-route-eligibility.json");
const pages = await read("docs/handoff-audit/pages.json");
const blogs = await read("docs/handoff-audit/blogs.json");
const redirects = await read("docs/handoff-conflicts/redirect-target-joins.json");
const freshness = await read("docs/handoff-routes/baseline-freshness.json");
assert.equal(freshness.matches_capture, true);
assert.equal(existing.length, 33); assert.equal(pages.length, 61); assert.equal(blogs.length, 200); assert.equal(redirects.length, 24);
const current = existing.map((row: { path: string }) => ({ ...row, before: row.path, canonical: canonicalPath(row.path), cms_write: false }));
const sources = [...pages.map((row: {item_id:string;path:string}) => ({item_id:row.item_id,path:row.path})), ...blogs.map((row: {item_id:string;metadata:{slug:string}}) => ({item_id:row.item_id,path:row.metadata.slug}))].map(row => {
  const matches = existing.filter((entry: {path:string}) => lookupPaths(row.path).includes(entry.path));
  return {...row, canonical:canonicalPath(row.path), existing:matches, status:matches.length ? "existing-public-runtime;source-not-imported" : "not-published;must-return-404", http_acceptance:false};
});
const groups = new Map<string,string[]>();
for (const row of current) groups.set(row.canonical, [...(groups.get(row.canonical)||[]),row.before]);
const collisions = [...groups].filter(([,paths])=>paths.length>1).map(([canonical,paths])=>({canonical,paths}));
assert.equal(collisions.length,0);
const data={schema:1,canonical_origin:canonicalOrigin,workspace_revision:freshness.workspace_revision,app_route_inventory:await read("docs/handoff-inventory/app-route-files.json"),actual_query_states:[{path:"/get-a-free-quote/",keys:["service","area","from"],owner:"src/app/(public)/get-a-free-quote/page.tsx"},{path:"/api/locations/search",keys:["q"],public_url_formatting:false,owner:"src/app/api/locations/search/route.ts"}],source_evidence:["docs/handoff-audit/pages.json","docs/handoff-audit/blogs.json","docs/handoff-conflicts/redirect-target-joins.json"],existing:current,supplied:sources,aliases:routeAliases.map(([before,after])=>({before,canonical:after+"/",stable_identity:existing.find((row:{path:string})=>row.path===before),mode:"runtime-rewrite-to-existing-published-record;no-CMS-rename"})),legacy_redirects:redirects.map((row:Record<string,string>)=>({...row,canonical_target:canonicalPath(new URL(row["New address"]).pathname),implementation:"inventoried;activation-and-crawl-remain-H08"})),collisions,states:[
 {state:"query and repeated parameters",rule:"301 and internal rewrite preserve the original search string; canonical metadata excludes it"},
 {state:"quote service/area/from",rule:"service IDs unchanged; canonical and legacy published source paths accepted; cookie/version/entry-key preserved"},
 {state:"fragments and section anchors",rule:"rendered links retain fragment exactly; browser handles fragments; server receives no fragment"},
 {state:"print",rule:"no dedicated print route or print action currently implemented; print query remains same-page; supplied controls remain later feature work"},
 {state:"admin/API/assets/media",rule:"excluded from public formatting; existing private/auth/media handlers remain authority"},
 {state:"drafts and missing source targets",rule:"source inventory cannot grant public eligibility; ambiguous published aliases fail closed"},
 {state:"HTTPS/www",rule:"canonical metadata uses supplied public origin; request host normalization only on public apex/www; staging/local stay on their own origins"}
],limits:"Local implementation evidence only. No source content import, hosted acceptance, full redirect activation, CMS apply, publication or launch approval."};
await mkdir("docs/handoff-routes",{recursive:true});await writeFile("docs/handoff-routes/manifest.json",JSON.stringify(data,null,2)+"\n");
console.log("Canonical manifest: 33 current, 261 supplied, 4 stable-ID aliases, 24 inventoried redirects; zero public collisions.");
