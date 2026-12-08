/** B39 status/search/editor checks: disposable local captured-state copies only. */
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,mkdtemp,rm,access} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createHash,randomBytes,scryptSync} from 'node:crypto';
import type {BlockContent,CompositionStore,PageComposition} from '../src/lib/blocks/schema';
import {defaultRecovery} from '../src/lib/blocks/recovery';

const sha=(value:Uint8Array|string)=>createHash('sha256').update(value).digest('hex');
const capture=JSON.parse(await readFile('docs/handoff-inventory/capture.json','utf8'));
const raw=await readFile(capture.private_snapshot_path);assert.equal(sha(raw),capture.private_snapshot_file_sha256);
const source=JSON.parse(raw.toString());const store:CompositionStore=structuredClone(source.workspace.payload);
const revision=<T,>(value:T,publishedRevision=4)=>({draft:structuredClone(value),published:structuredClone(value),version:4,publishedRevision,status:'draft' as const,owner:'Synthetic QA',source:'Synthetic fixture only',history:[]});
const block:BlockContent={id:'qa-recovery',type:'B39',title:'Synthetic recovery',body:'',eyebrow:'',items:[],links:[],recovery:{...structuredClone(defaultRecovery),heading:'Published recovery heading'}};
store.blocks[block.id]=revision(block);store.blocks[block.id].draft.recovery!.heading='Private recovery heading';
const system:PageComposition={id:'qa-recovery-system',path:'/404',template:'A18',serviceId:'',title:'System recovery',description:'Synthetic system fixture',intent:'Synthetic fixture only',placements:[{type:'B39',ref:block.id,enabled:true}]};
store.pages[system.id]=revision(system);
const article:PageComposition={...system,id:'qa-oven-advice',path:'/blog/qa-oven-advice',title:'Published oven advice',description:'Published oven maintenance metadata',placements:[]};
store.pages[article.id]=revision(article);store.pages[article.id].draft.title='PRIVATE RECOVERY PHRASE';
store.pages['qa-private-advice']=revision({...article,id:'qa-private-advice',path:'/blog/qa-private-advice',title:'PRIVATE RECOVERY PHRASE'},0);
const root=await mkdtemp(path.join(tmpdir(),'ice-h02-recovery-'));let server:ReturnType<typeof spawn>|undefined;let passed=false;
try{
  const admin=path.join(root,'admin');await mkdir(path.join(admin,'composition'),{recursive:true,mode:0o700});await mkdir(path.join(admin,'content'),{mode:0o700});const file=path.join(admin,'composition/workspace.json');await writeFile(file,JSON.stringify(store),{mode:0o600});
  for(const service of source.services)await writeFile(path.join(admin,'content',service.id+'.json'),JSON.stringify(service.payload),{mode:0o600});
  const listener=createServer();listener.listen(0,'127.0.0.1');await once(listener,'listening');const address=listener.address();assert.ok(address&&typeof address==='object');const port=address.port;await new Promise<void>(resolve=>listener.close(()=>resolve()));const base=`http://localhost:${port}`;
  const password=randomBytes(24).toString('hex'),salt=randomBytes(16).toString('hex');
  server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port',String(port)],{env:{...process.env,ICE_STORAGE:'local',ICE_STORAGE_SCOPE:'',ADMIN_DATA_DIR:admin,QUOTE_DRAFT_DIR:path.join(root,'quotes'),ADMIN_USERNAME:'qa-recovery-reviewer',ADMIN_PASSWORD_HASH:salt+':'+scryptSync(password,salt,64).toString('hex'),ICE_ANALYTICS_ENABLED:'false',ICE_CONTENT_AUTOMATION_ENABLED:'false',OPENAI_API_KEY:''},stdio:'ignore'});
  const request=(p:string,init?:RequestInit)=>fetch(base+p,{redirect:'manual',...init});
  const form=(p:string,body:Record<string,string>,cookie='')=>request(p,{method:'POST',headers:{origin:base,cookie,'content-type':'application/x-www-form-urlencoded',accept:'application/json'},body:new URLSearchParams(body)});
  let ready=false;for(let i=0;i<100;i++){if(server.exitCode!==null)throw new Error('Isolated recovery server exited');try{if((await request('/admin/login')).status===200){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,150));}assert.ok(ready);
  for(const missing of ['/qa-missing','/qa-missing/','/blog/qa-not-published/','/missing.html','/missing.pdf','/404/']){
    const response=await request(missing);assert.equal(response.status,404,missing);assert.equal(response.headers.get('location'),null);assert.match(response.headers.get('x-robots-tag')!,/noindex, follow/);const html=await response.text();assert.ok(html.includes('Published recovery heading'));assert.ok(!html.includes('Private recovery heading'));assert.ok(html.includes('action="/search/"'));
  }
  const head=await request('/qa-missing/',{method:'HEAD'});assert.equal(head.status,404);assert.equal(await head.text(),'');
  const searchRedirect=await request('/search?q=oven');assert.equal(searchRedirect.status,301);assert.equal(new URL(searchRedirect.headers.get('location')!,base).pathname,'/search/');
  const search=await request('/search/?q=oven');assert.equal(search.status,200);assert.match(search.headers.get('x-robots-tag')!,/noindex, follow/);let html=await search.text();assert.ok(html.includes('Published oven advice'));assert.ok(html.includes('/blog/qa-oven-advice/'));assert.ok(!html.includes('PRIVATE RECOVERY PHRASE'));
  html=await(await request('/search/?q=PRIVATE%20RECOVERY%20PHRASE')).text();assert.ok(!html.includes('href="/blog/qa-private-advice/"'));assert.ok(html.includes('Nothing matched'));
  html=await(await request('/search/?q='+encodeURIComponent('"><script>unsafe</script>'))).text();assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;script&gt;'));
  assert.equal((await request('/search/',{method:'POST'})).status,405);
  assert.equal((await request('/brand/ice-logo.png')).status,200);
  const login=await form('/api/admin/auth',{username:'qa-recovery-reviewer',password});assert.equal(login.status,303);const cookie=login.headers.get('set-cookie')!.split(';')[0];
  html=await(await request('/admin/blocks/'+block.id,{headers:{cookie}})).text();assert.ok(html.includes('Not-found recovery copy'));assert.ok(html.includes('Private not-found recovery preview'));
  const edited=structuredClone(store.blocks[block.id].draft);edited.recovery!.introduction='  Exact private recovery introduction.\nSecond line.  ';
  const save=async(version:number)=>form('/api/admin/composition/blocks/'+block.id,{action:'save',version:String(version),owner:'Synthetic QA',source:'Synthetic fixture',content:JSON.stringify(edited)},cookie);
  assert.equal((await save(4)).status,200);assert.equal((await save(4)).status,400);const current=JSON.parse(await readFile(file,'utf8')) as CompositionStore;assert.deepEqual(current.blocks[block.id].draft.recovery,edited.recovery);assert.deepEqual(current.blocks[block.id].published.recovery,block.recovery);
  assert.equal((await form('/api/admin/composition/blocks/'+block.id,{action:'review',version:'5'},cookie)).status,200);assert.equal((await form('/api/admin/composition/blocks/'+block.id,{action:'approve',version:'6'},cookie)).status,400);
  assert.equal((await request('/api/quote-submit',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:'{}'})).status,503);
  if(process.argv.includes('--browser')){
    const marker=path.join(root,'browser-done');await mkdir('.data/h02-recovery',{recursive:true,mode:0o700});await writeFile('.data/h02-recovery/browser.json',JSON.stringify({base,username:'qa-recovery-reviewer',password,blockId:block.id,root,marker})+'\n',{mode:0o600});console.log('Recovery browser fixture ready.');
    for(;;){try{await access(marker);break;}catch{}await new Promise(r=>setTimeout(r,500));}
  }
  assert.equal(sha(await readFile(capture.private_snapshot_path)),capture.private_snapshot_file_sha256);
  await mkdir('docs/h02-recovery',{recursive:true});await writeFile('docs/h02-recovery/http-verification.json',JSON.stringify({schema:1,missingStatuses:6,checks:['GET and HEAD true 404, no homepage redirect','dotted missing URLs recover','published B39 snapshot only','working GET search and canonical redirect','published article metadata and draft exclusion','query HTML escaping','noindex follow for 404 and search','existing static image access retained','private B39 editor/preview','exact private copy save and stale CAS rejection','premature approval rejected','CRM disabled','original capture unchanged'],analytics404Tracking:'separate guarded loopback verification: analytics-http.json; production collection not activated',activeApply:false,storage:'Disposable local captured-state copies'},null,2)+'\n');passed=true;
}finally{
  if(server&&server.exitCode===null){server.kill('SIGTERM');await once(server,'exit');}
  assert.ok(path.resolve(root).startsWith(path.resolve(tmpdir())+path.sep+'ice-h02-recovery-'));await rm(root,{recursive:true,force:true});if(passed)console.log('B39 production HTTP checks passed; disposable fixtures removed.');
}
