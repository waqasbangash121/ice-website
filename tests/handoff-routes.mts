/** H01.6: production HTTP regression on disposable 0700/0600 captured-state copies. */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, mkdir, readFile, writeFile, rename, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash, randomUUID, randomBytes, scryptSync } from "node:crypto";
import { createServer } from "node:net";
import sharp from "sharp";
import { canonicalOrigin, canonicalDestination, canonicalPath, publicHref, routeAliases } from "../src/lib/canonical-url";
import { emptyDetails } from "../src/lib/quote/schema";
import { settingsRecord, defaultSiteSettings } from "../src/lib/site-settings/schema";
import { applyCompositionCommand } from "../src/lib/blocks/commands";
import { addHandoffRouteFixtures } from "./handoff-route-fixtures";
import type { CompositionStore } from "../src/lib/blocks/schema";

const capture=JSON.parse(await readFile('docs/handoff-inventory/capture.json','utf8'));
const originalBytes=await readFile(capture.private_snapshot_path);
const sha=(v:Uint8Array|string)=>createHash('sha256').update(v).digest('hex');
assert.equal(sha(originalBytes),capture.private_snapshot_file_sha256);
const freshness=JSON.parse(await readFile(process.argv.includes('--h02-evidence')?'docs/h02-evidence/freshness.json':process.argv.includes('--h02-rich')?'docs/h02-rich/freshness.json':process.argv.includes('--h02-scope')?'docs/h02-scope/freshness.json':'docs/handoff-validation/freshness.json','utf8'));
assert.ok(freshness.matches_capture);assert.equal(freshness.workspace_revision,9);
const snapshot=JSON.parse(originalBytes.toString());
const store:CompositionStore=structuredClone(snapshot.workspace.payload);
const services=snapshot.services.map((s:{payload:{draft:{id:string;slug:string};published?:{id:string;slug:string}}})=>s.payload);
const root=await mkdtemp(path.join(tmpdir(),'ice-h01-validation-'));
try {
const admin=path.join(root,'admin');await mkdir(path.join(admin,'composition'),{recursive:true,mode:0o700});await mkdir(path.join(admin,'content'),{mode:0o700});await mkdir(path.join(admin,'media'),{mode:0o700});
const fixture=path.join(admin,'composition/workspace.json');
const media=Object.fromEntries(['public','draft','privateBlock','privatePage','disabled','logo','unreferenced'].map(k=>[k,`/api/media/${randomUUID()}.webp`]));
const image=await sharp({create:{width:2,height:2,channels:3,background:'white'}}).webp().toBuffer();
for(const src of Object.values(media))await writeFile(path.join(admin,'media',src.split('/').at(-1)!),image,{mode:0o600});
const f=addHandoffRouteFixtures(store,services,media);
const flush=async()=>{await writeFile(fixture+'.tmp',JSON.stringify(store),{mode:0o600});await rename(fixture+'.tmp',fixture);};
await flush();for(const service of snapshot.services)await writeFile(path.join(admin,'content',service.id+'.json'),JSON.stringify(service.payload),{mode:0o600});
assert.equal((await stat(root)).mode&0o777,0o700);assert.equal((await stat(fixture)).mode&0o777,0o600);
const listener=createServer();listener.listen(0,'127.0.0.1');await once(listener,'listening');const address=listener.address();assert.ok(address&&typeof address==='object');const port=address.port;await new Promise<void>(resolve=>listener.close(()=>resolve()));
const base=`http://localhost:${port}`;
const password=randomBytes(24).toString('hex'),salt=randomBytes(16).toString('hex');
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--port',String(port)],{env:{...process.env,ICE_STORAGE:'local',ICE_STORAGE_SCOPE:'',ADMIN_DATA_DIR:admin,QUOTE_DRAFT_DIR:path.join(root,'quotes'),ADMIN_USERNAME:'qa-h01-reviewer',ADMIN_PASSWORD_HASH:salt+':'+scryptSync(password,salt,64).toString('hex'),ICE_ANALYTICS_ENABLED:'false',ICE_CONTENT_AUTOMATION_ENABLED:'false',OPENAI_API_KEY:''},stdio:['ignore','pipe','pipe']});
let logs='',requests=0;for(const stream of [server.stdout,server.stderr])stream!.on('data',c=>{logs=(logs+c).slice(-10000);});
const request=(p:string,init?:RequestInit)=>{requests++;return fetch(base+p,{redirect:'manual',...init});};
const json=(body:unknown,cookie='')=>request('/api/quote-draft',{method:'POST',headers:{origin:base,'content-type':'application/json',cookie},body:JSON.stringify(body)});
const htmlByPath=new Map<string,string>();let canonicalChecks=0,missingChecks=0,redirectChecks=0,anchorChecks=0,quoteChecks=0,mediaChecks=0;
const groups:string[]=[];
try{
 let ready=false;for(let i=0;i<100;i++){if(server.exitCode!==null)throw new Error('Isolated HTTP server exited');try{if((await request('/admin/login')).status===200){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,150));}assert.ok(ready);
 const manifest=JSON.parse(await readFile('docs/handoff-routes/manifest.json','utf8'));
 for(const row of [...manifest.existing,{before:f.anchorPath,canonical:f.anchorPath+'/'},{before:f.guidePath,canonical:f.guidePath+'/'}]){
  if(row.before!==row.canonical){const r=await request(row.before);assert.equal(r.status,301,'legacy path '+row.before);const destination=new URL(r.headers.get('location')!,base);assert.equal(destination.origin,base);assert.equal(destination.pathname,row.canonical);redirectChecks++;}
  const r=await request(row.canonical);assert.equal(r.status,200,'canonical '+row.canonical);const html=await r.text();htmlByPath.set(row.canonical,html);
  assert.ok(html.includes(`rel="canonical" href="${canonicalOrigin}${row.canonical}"`),'canonical metadata '+row.canonical);assert.match(html,/noindex/);assert.match(r.headers.get('x-robots-tag')||'',/noindex/);
  for(const match of html.matchAll(/href="(\/[^"<>]*)"/g))assert.equal(publicHref(match[1]),match[1],'public href spelling '+row.canonical);
  canonicalChecks++;
 }
 groups.push('33-current-routes-and-two-synthetic-contexts-canonical-metadata-noindex');
 for(const [old,target]of routeAliases)for(const variant of [old,old+'/',old.toUpperCase()+'/',target]){
  const query='?campaign=handoff&tag=one&tag=two&empty=&print=1';const first=await request(variant+query);assert.equal(first.status,301);const location=new URL(first.headers.get('location')!,base);assert.equal(location.origin,base);assert.equal(location.pathname,target+'/');assert.equal(location.search,query);
  const final=await request(location.pathname+location.search);assert.equal(final.status,200);assert.equal(final.headers.get('location'),null);assert.ok((await final.text()).includes(`rel="canonical" href="${canonicalOrigin}${target}/"`));redirectChecks++;
  assert.equal(publicHref(variant+query+'#scope'),target+'/'+query+'#scope');
 }
 for(const origin of ['http://instantcleaningexperts.com.au','https://instantcleaningexperts.com.au','http://www.instantcleaningexperts.com.au',canonicalOrigin])assert.equal(canonicalDestination(origin+'/SERVICES/tile-grout-cleaning?x=1&x=2')!.href,canonicalOrigin+'/services/tile-and-grout-cleaning/?x=1&x=2');
 assert.equal(canonicalDestination('https://staging.example/services')!.origin,'https://staging.example');
 for(const [p,status]of [['/services',301],['/services/',200],['/synthetic-a/',404]] as const){const r=await request(p,{method:'HEAD'});assert.equal(r.status,status);assert.equal(await r.text(),'');}
 groups.push('all-four-aliases-single-hop-no-loop-repeated-empty-print-queries-HEAD-host-origin-fragments');
 for(const row of manifest.supplied.filter((r:{existing:unknown[]})=>!r.existing.length)){assert.equal((await request(row.path)).status,404,'unpublished source '+row.path);missingChecks++;}
 for(const p of [...f.privatePaths,'/SYNTHETIC-A/','/services/does-not-exist/','/guides/tile-and-grout-cleaning/qa-h01-public-guide/','/locations/nsw/regions/sydney/unassigned-region/'])assert.equal((await request(p)).status,404,'private/missing context '+p);
 for(const p of ['/guides/','/guides/tile-grout-cleaning/','/blog/']){const html=await(await request(p)).text();for(const marker of f.privateMarkers)assert.ok(!html.includes(marker),'private collection exclusion');}
 groups.push('240-missing-source-routes-private-imported-cycles-and-guide-blog-discovery-excluded');
 // Every rendered fragment must resolve to exactly one real id, including cross-page scope links.
 const decode=(v:string)=>v.replace(/&amp;/g,'&').replace(/&#x27;|&#39;/g,"'").replace(/&quot;/g,'"');
 for(const [page,html]of [...htmlByPath]){
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'unique DOM ids '+page);
  for(const match of html.matchAll(/<a\b[^>]*\bhref="([^"]*#[^"]+)"/g)){
   const href=decode(match[1]);if(!href.startsWith('/')&&!href.startsWith('#'))continue;const url=new URL(href,base+page);if(url.origin!==base||!url.hash)continue;
   let target=htmlByPath.get(url.pathname);if(!target){const r=await request(url.pathname+url.search);assert.equal(r.status,200,'fragment target '+url.pathname);target=await r.text();htmlByPath.set(url.pathname,target);}
   const id=decodeURIComponent(url.hash.slice(1));const targetIds=[...target.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);assert.equal(targetIds.filter(v=>v===id).length,1,'fragment '+page+' -> '+href);anchorChecks++;
  }
 }
 const anchorHTML=htmlByPath.get(f.anchorPath+'/')!;for(const id of ['scope','scope-3']){assert.ok(anchorHTML.includes(`id="${id}"`));assert.ok(anchorHTML.includes(`href="#${id}"`));}
 groups.push('rendered-local-and-cross-page-fragments-and-repeated-B06-generated-contents-resolve-uniquely');
 // Ambiguous canonical page ownership fails closed and restoration takes effect next request.
 const collision=structuredClone(store.pages.homepage);collision.published={...collision.published,id:'qa-h01-collision',path:'/locations/nsw/regions/sydney'};collision.draft=collision.published;store.pages[collision.published.id]=collision;await flush();
 for(const p of ['/locations/nsw/regions/sydney/','/locations/nsw/suburbs/sydney'])assert.equal((await request(p)).status,404,'canonical collision');
 delete store.pages[collision.published.id];await flush();assert.equal((await request('/locations/nsw/regions/sydney/')).status,200);
 const privatePage=store.pages['cycle-page-a'];const command=new FormData();command.set('action','review');command.set('version',String(privatePage.version));applyCompositionCommand(store,'pages','cycle-page-a',command,'Synthetic reviewer',services);command.set('action','approve');command.set('version',String(privatePage.version));assert.throws(()=>applyCompositionCommand(store,'pages','cycle-page-a',command,'Synthetic reviewer',services),/publish.*first/i);
 groups.push('canonical-collision-fails-closed-and-private-dependency-approval-rejected');
 const contexts=[...routeAliases.flatMap(([old,target])=>[old,target+'/']),f.guidePath,f.guidePath+'/','/guides/tile-grout-cleaning/'];
 for(const sourcePath of contexts){
  const serviceId=sourcePath.includes('tile')?'tile-grout-cleaning':sourcePath.includes('disinfection')?'disinfection-sanitisation':'end-of-lease-cleaning';const entryKey=sourcePath+'|'+serviceId+'|Sydney NSW 2000';
  const r=await json({details:{...emptyDetails,serviceId,location:'Sydney NSW 2000'},version:0,sourcePath,entryKey});assert.equal(r.status,200,'quote source '+sourcePath);const data=await r.json();assert.equal(data.draft.sourcePath,sourcePath);assert.equal(data.draft.entryKey,entryKey);assert.equal(data.draft.localityId,'planning-sydney-nsw');assert.equal(data.draft.details.serviceId,serviceId);assert.equal(data.deliveryEnabled,false);
  const cookie=r.headers.get('set-cookie')!.split(';')[0];const resumed=await request('/api/quote-draft',{headers:{cookie}});assert.match(resumed.headers.get('cache-control')||'',/no-store/);assert.deepEqual((await resumed.json()).draft,data.draft);assert.equal((await(await request('/api/quote-draft')).json()).draft,null);
  const edited=await json({details:{...data.draft.details,requirements:'Synthetic edit after canonical navigation'},version:1,sourcePath:canonicalPath(sourcePath),entryKey:''},cookie);assert.equal(edited.status,200);const changed=await edited.json();assert.equal(changed.draft.sourcePath,sourcePath);assert.equal(changed.draft.entryKey,entryKey);assert.equal(changed.draft.localityId,'planning-sydney-nsw');
  assert.equal((await json({details:data.draft.details,version:1,sourcePath,entryKey},cookie)).status,409);
  assert.equal((await request('/api/quote-draft',{method:'DELETE',headers:{origin:base,cookie}})).status,200);quoteChecks++;
 }
 assert.equal((await json({details:emptyDetails,version:0,sourcePath:'/synthetic-a/',entryKey:'/synthetic-a/||'})).status,400);
 const fallback=await json({details:emptyDetails,version:0,sourcePath:'/synthetic-a/',entryKey:''});assert.equal(fallback.status,200);assert.equal((await fallback.json()).draft.sourcePath,'/get-a-free-quote');
 assert.equal((await request('/api/quote-submit',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:'{}'})).status,503);
 groups.push('11-legacy-canonical-guide-contexts-quote-save-resume-edit-CAS-stable-locality-and-entry-keys');
 const mediaResponse=async(src:string,status:number,cookie='')=>{const r=await request(src,{headers:{cookie}});if(r.status!==status)console.error(JSON.stringify({mediaCase:Object.keys(media).find(k=>media[k]===src),expected:status,actual:r.status}));assert.equal(r.status,status,'media '+Object.keys(media).find(k=>media[k]===src));assert.match(r.headers.get('cache-control')||'',/private.*no-store/);assert.equal(r.headers.get('x-content-type-options'),'nosniff');if(status===200){assert.equal(r.headers.get('content-type'),'image/webp');assert.equal(sha(new Uint8Array(await r.arrayBuffer())),sha(image));}else assert.equal(await r.text(),'');mediaChecks++;};
 await mediaResponse(media.public,200);for(const key of ['draft','privateBlock','privatePage','disabled','unreferenced'])await mediaResponse(media[key],404);
 // An unpublished settings placeholder must not expose logo bytes or replace the public shell.
 const oldSettings=store.siteSettings;store.siteSettings={draft:{...defaultSiteSettings,logo:media.logo,name:'QA_H01_PRIVATE_SHELL_MARKER'},published:{...defaultSiteSettings,logo:media.logo,name:'QA_H01_PRIVATE_SHELL_MARKER'},publishedRevision:0,status:'draft',version:1,owner:'Synthetic reviewer',source:'Synthetic private settings',history:[]};await flush();
 await mediaResponse(media.logo,404);assert.ok(!(await(await request('/')).text()).includes('QA_H01_PRIVATE_SHELL_MARKER'),'unpublished shell exclusion');
 store.siteSettings={...settingsRecord({}),status:'draft',published:{...defaultSiteSettings,logo:media.logo},draft:{...defaultSiteSettings,logo:media.draft}};await flush();await mediaResponse(media.logo,200);await mediaResponse(media.draft,404);
 const login=await request('/api/admin/auth',{method:'POST',headers:{origin:base,'content-type':'application/x-www-form-urlencoded',accept:'application/json'},body:new URLSearchParams({username:'qa-h01-reviewer',password})});assert.equal(login.status,303);assert.equal(new URL(login.headers.get('location')!,base).pathname,'/admin');const staffCookie=login.headers.get('set-cookie')!.split(';')[0];for(const key of ['draft','privateBlock','privatePage','disabled','unreferenced'])await mediaResponse(media[key],200,staffCookie);
 store.siteSettings=oldSettings;await flush();
 groups.push('private-page-block-disabled-draft-logo-unreferenced-media-exclusion-published-media-and-authenticated-preview');
 for(const p of ['/admin/login','/api/quote-draft','/robots.txt'])assert.equal((await request(p)).status,200,'private endpoint contract '+p);assert.match(await(await request('/robots.txt')).text(),/Disallow:\s*\//);
 assert.equal(sha(await readFile(capture.private_snapshot_path)),capture.private_snapshot_file_sha256);
 const receiptDirectory=process.argv.includes('--h02-recovery')?'docs/h02-recovery':process.argv.includes('--h02-evidence')?'docs/h02-evidence':process.argv.includes('--h02-rich')?'docs/h02-rich':process.argv.includes('--h02-scope')?'docs/h02-scope':'docs/handoff-validation';await mkdir(receiptDirectory,{recursive:true});await writeFile(receiptDirectory+(process.argv.includes('--h02-recovery')||process.argv.includes('--h02-evidence')||process.argv.includes('--h02-scope')||process.argv.includes('--h02-rich')?'/route-regression.json':'/verification.json'),JSON.stringify({schema:1,checkedAt:new Date().toISOString(),canonicalChecks,missingChecks,redirectChecks,anchorChecks,quoteChecks,mediaChecks,requests,groups,mainRevision:9,storage:'Disposable local captured-state copies only',fixturePermissions:'0700 directories / 0600 files',activeApply:false,geographyApply:false,hostedAcceptance:false,originalPrivateSnapshotUnchanged:true},null,2)+'\n');
 console.log(`H01.6 HTTP acceptance passed: ${canonicalChecks} public contexts, ${missingChecks} missing targets, ${anchorChecks} anchors, ${quoteChecks} quote contexts, ${mediaChecks} media checks.`);
}catch(error){
 const frame=error instanceof Error?error.stack?.split('\n').find(line=>line.includes('handoff-routes.mts:'))?.trim():undefined;
 console.error(JSON.stringify({failure:'H01.6 HTTP assertion failed; private response bodies suppressed',operator:error instanceof assert.AssertionError?error.operator:undefined,frame,serverLogHash:sha(logs)}));process.exitCode=1;
}finally{
 if(server.exitCode===null){server.kill('SIGTERM');await once(server,'exit');}
}
}catch(error){
 const frame=error instanceof Error?error.stack?.split('\n').find(line=>line.includes('handoff-route'))?.trim():undefined;
 console.error(JSON.stringify({failure:'H01.6 fixture setup failed; private values suppressed',frame}));process.exitCode=1;
}finally{
 assert.ok(path.resolve(root).startsWith(path.resolve(tmpdir())+path.sep+'ice-h01-validation-'));await rm(root,{recursive:true,force:true});
}
