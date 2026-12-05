import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { canonicalOrigin, canonicalDestination, canonicalPath, lookupPaths, publicHref, routeAliases } from "../src/lib/canonical-url";
import { emptyDetails } from "../src/lib/quote/schema";

for (const [old,target] of routeAliases) {
  assert.equal(canonicalPath(old.toUpperCase()+"/"),target+"/");
  assert.deepEqual(lookupPaths(target+"/"),[target,old]);
  assert.equal(publicHref(old+"?a=1&a=2#scope"),target+"/?a=1&a=2#scope");
}
for (const href of ["//example.com/a","//","/api/quote-draft","/admin/login","/images/logo.svg","/a%2fb","#scope","tel:1800934009","mailto:a@example.com","https://example.com/a"]) assert.equal(publicHref(href),href);
assert.equal(publicHref("/Services?x=1#scope"),"/services/?x=1#scope");
assert.equal(canonicalPath("/"),"/");
for (const origin of ["http://instantcleaningexperts.com.au", "https://instantcleaningexperts.com.au", "http://www.instantcleaningexperts.com.au", canonicalOrigin]) assert.equal(canonicalDestination(origin+"/SERVICES/tile-grout-cleaning?x=1&x=2")?.href,canonicalOrigin+"/services/tile-and-grout-cleaning/?x=1&x=2");
assert.equal(canonicalDestination("https://ice-website-live.netlify.app/services")?.origin,"https://ice-website-live.netlify.app");
assert.equal(canonicalDestination("http://localhost:3017/services")?.origin,"http://localhost:3017");
assert.equal(canonicalDestination("http://localhost:3017/api/quote-draft"),null);
const capture = JSON.parse(await readFile("docs/handoff-inventory/capture.json","utf8"));
const raw = await readFile(capture.private_snapshot_path);
assert.equal(createHash("sha256").update(raw).digest("hex"),capture.private_snapshot_file_sha256);
const snapshot=JSON.parse(raw.toString());
const original = JSON.stringify(snapshot.workspace.payload);
const store = structuredClone(snapshot.workspace.payload);
const hidden = structuredClone(store.pages.homepage); hidden.draft={...hidden.draft,id:"qa-private-route",path:"/qa-private-route",title:"Private routing fixture"}; hidden.published=hidden.draft; hidden.publishedRevision=0; hidden.status="draft";
store.pages[hidden.draft.id]=hidden;
const root=await mkdtemp(path.join(tmpdir(),"ice-canonical-"));
const admin=path.join(root,"admin");await mkdir(path.join(admin,"composition"),{recursive:true,mode:0o700});await mkdir(path.join(admin,"content"),{mode:0o700});
const fixture=path.join(admin,"composition/workspace.json");
await writeFile(fixture,JSON.stringify(store),{mode:0o600});
for (const service of snapshot.services) await writeFile(path.join(admin,"content",service.id+".json"),JSON.stringify(service.payload),{mode:0o600});
const base="http://localhost:3017";
const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","--port","3017"],{env:{...process.env,ICE_STORAGE:"local",ADMIN_DATA_DIR:admin,QUOTE_DRAFT_DIR:path.join(root,"quotes"),ICE_ANALYTICS_ENABLED:"false",ICE_CONTENT_AUTOMATION_ENABLED:"false",OPENAI_API_KEY:""},stdio:["ignore","pipe","pipe"]});
let logs="";server.stdout!.on("data",c=>logs+=c);server.stderr!.on("data",c=>logs+=c);
const request=(p:string,init?:RequestInit)=>fetch(base+p,{redirect:"manual",...init});
let checked=0;
try {
  let ready=false;for(let i=0;i<100;i++){if(server.exitCode!==null)throw new Error("Isolated server exited");try {if((await request("/admin/login")).status===200){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,150));}assert.ok(ready);
  const manifest=JSON.parse(await readFile("docs/handoff-routes/manifest.json","utf8"));
  for (const row of manifest.existing) {
    if(row.before!==row.canonical){const old=await request(row.before);assert.equal(old.status,301,row.before);assert.equal(new URL(old.headers.get("location")!,base).pathname,row.canonical);}
    const res=await request(row.canonical);assert.equal(res.status,200,row.canonical);const html=await res.text();
    assert.ok(html.includes(`rel="canonical" href="${canonicalOrigin}${row.canonical}"`),row.canonical+" canonical metadata");for (const match of html.matchAll(/href="(\/[^"<>]*)"/g)) assert.equal(publicHref(match[1]),match[1],row.canonical+" rendered public href "+match[1]);
    assert.match(html,/noindex/);assert.match(res.headers.get("x-robots-tag")||"",/noindex/);checked++;
  }
  for(const [old,target] of routeAliases){const res=await request(old.toUpperCase()+"?a=1&a=2&print=1");assert.equal(res.status,301);const location=new URL(res.headers.get("location")!,base);assert.equal(location.origin,base);assert.equal(location.pathname,target+"/");assert.equal(location.search,"?a=1&a=2&print=1");assert.equal((await request(location.pathname+location.search)).status,200);}
  const head=await request("/services",{method:"HEAD"});assert.equal(head.status,301);assert.equal(await head.text(),"");
  for(const row of manifest.supplied.filter((r:{existing:unknown[]})=>!r.existing.length)){assert.equal((await request(row.path)).status,404,row.path);checked++;}
  for(const p of ["/qa-private-route","/qa-private-route/","/QA-PRIVATE-ROUTE/","/services/does-not-exist/"])assert.equal((await request(p)).status,404,p);
  assert.equal((await request("/admin/login")).status,200);assert.equal((await request("/api/quote-draft")).status,200);assert.equal((await request("/robots.txt")).status,200);
  const collision=structuredClone(store.pages.homepage);collision.published={...collision.published,id:"qa-collision",path:"/locations/nsw/regions/sydney"};collision.draft=collision.published;store.pages[collision.published.id]=collision;await writeFile(fixture,JSON.stringify(store));
  assert.equal((await request("/locations/nsw/regions/sydney/")).status,404,"ambiguous alias fails closed");delete store.pages[collision.published.id];await writeFile(fixture,JSON.stringify(store));
  for(const sourcePath of ["/locations/nsw/suburbs/sydney/end-of-lease-cleaning","/locations/nsw/regions/sydney/end-of-lease-cleaning/"]){
    const res=await request("/api/quote-draft",{method:"POST",headers:{origin:base,"content-type":"application/json"},body:JSON.stringify({details:{...emptyDetails,serviceId:"end-of-lease-cleaning",location:"Sydney NSW 2000"},version:0,sourcePath,entryKey:sourcePath+"|end-of-lease-cleaning|Sydney NSW 2000"})});assert.equal(res.status,200);const data=await res.json();assert.equal(data.draft.sourcePath,sourcePath);assert.equal(data.draft.localityId,"planning-sydney-nsw");assert.equal(data.deliveryEnabled,false);
    const cookie=res.headers.get("set-cookie")!.split(";")[0];assert.equal((await (await request("/api/quote-draft",{headers:{cookie}})).json()).draft.sourcePath,sourcePath);
  }
  assert.equal((await request("/api/quote-submit",{method:"POST",headers:{origin:base,"content-type":"application/json"},body:"{}"})).status,503);
  assert.equal(JSON.stringify(snapshot.workspace.payload),original);assert.equal(createHash("sha256").update(await readFile(capture.private_snapshot_path)).digest("hex"),capture.private_snapshot_file_sha256);
  const receipt={schema:1,checked_at:new Date().toISOString(),current_paths:33,supplied_paths:261,current_and_missing_http_checks:checked,aliases:4,checks:["canonical 200 and legacy one-hop 301","absolute canonical metadata and noindex","query/repeated/print preservation","HEAD","private and missing 404","alias collision fails closed","admin/API/robots exclusions","legacy and canonical quote save/resume with stable locality ID","CRM delivery disabled","original private snapshot unchanged"],fixture:"disposable local copy of captured state; no database reads/writes",hosted_acceptance:false};
  await writeFile("docs/handoff-routes/verification.json",JSON.stringify(receipt,null,2)+"\n");console.log(`Canonical HTTP checks passed: ${checked} existing/missing paths, four aliases, private collision, metadata, query and quote round trips.`);
} catch(error){console.error(logs.slice(-2500));throw error;} finally {server.kill("SIGTERM");await once(server,"exit");await rm(root,{recursive:true,force:true});}
