/** Loopback production app and RPC transport stub: never accesses hosted storage. */
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,mkdtemp,rm} from 'node:fs/promises';
import {createServer as httpServer} from 'node:http';
import {createServer} from 'node:net';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {createHash,randomBytes,randomUUID,scryptSync} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {tmpdir} from 'node:os';
import path from 'node:path';
import type {AnalyticsPayload} from '../src/lib/content-analytics/model';

const sha=(value:Uint8Array|string)=>createHash('sha256').update(value).digest('hex');
const capture=JSON.parse(await readFile('docs/handoff-inventory/capture.json','utf8'));
const raw=await readFile(capture.private_snapshot_path);assert.equal(sha(raw),capture.private_snapshot_file_sha256);
const source=JSON.parse(raw.toString()),root=await mkdtemp(path.join(tmpdir(),'ice-h02-recovery-analytics-'));
const scope=`qa-recovery-analytics-${randomUUID().slice(0,8)}-`,secret=randomBytes(32).toString('hex');
const stored:Record<string,string>[]=[],calls:Record<string,unknown>[]=[];
const rpc=httpServer(async(req,res)=>{
  try{
    assert.equal(req.method,'POST');let body='';for await(const chunk of req)body+=chunk;
    const input=JSON.parse(body);calls.push({path:req.url,...input});res.setHeader('Content-Type','application/json');
    if(req.url==='/rest/v1/rpc/ice_analytics_ingest'){
      const event=input.p_event;assert.equal(event.scope,scope);assert.equal(event.environment,'qa');assert.equal(event.eventName,'content_view');assert.ok(['not-found','utility'].includes(event.family));assert.match(input.p_identity,/^[a-f0-9]{64}$/);
      const duplicate=stored.some(row=>row.eventId===event.eventId||row.navigationId===event.navigationId);if(!duplicate)stored.push(event);res.end(JSON.stringify(!duplicate));
    }else if(req.url==='/rest/v1/rpc/ice_analytics_report'){
      const events=stored.filter(row=>row.scope===input.p_scope&&row.environment===input.p_environment&&(!input.p_filter?.family||row.family===input.p_filter.family));
      const rows=[...new Set(events.map(row=>row.contentId))].map(id=>{const entries=events.filter(row=>row.contentId===id),entry=entries[0];return {content_id:id,path:entry.path,service_id:'',family:'not-found',views:entries.length,visitors:new Set(entries.map(row=>row.visitorId)).size,sessions:new Set(entries.map(row=>row.sessionId)).size,quote_clicks:0,phone_clicks:0,quote_starts:0,quote_reviews:0,internal_clicks:0,cta_views:0,last_event:new Date().toISOString()};});
      res.end(JSON.stringify({views:events.length,visitors:events.length,sessions:events.length,rows,lastEvent:new Date().toISOString(),versions:[],targets:[]}));
    }else throw new Error('Unexpected local RPC request');
  }catch{res.statusCode=500;res.end('{"message":"Local RPC fixture failure"}');}
});
const children:ReturnType<typeof spawn>[]=[];
async function freePort(){const listener=createServer();listener.listen(0,'127.0.0.1');await once(listener,'listening');const address=listener.address();assert.ok(address&&typeof address==='object');const port=address.port;await new Promise<void>(resolve=>listener.close(()=>resolve()));return port;}
let passed=false;
try{
  rpc.listen(0,'127.0.0.1');await once(rpc,'listening');const rpcAddress=rpc.address();assert.ok(rpcAddress&&typeof rpcAddress==='object');const rpcBase=`http://127.0.0.1:${rpcAddress.port}`;
  const admin=path.join(root,'admin');await mkdir(path.join(admin,'composition'),{recursive:true,mode:0o700});await mkdir(path.join(admin,'content'),{mode:0o700});await writeFile(path.join(admin,'composition/workspace.json'),JSON.stringify(source.workspace.payload),{mode:0o600});for(const service of source.services)await writeFile(path.join(admin,'content',service.id+'.json'),JSON.stringify(service.payload),{mode:0o600});
  const hook=path.join(root,'network-guard.cjs');
  // NEXT_PUBLIC URLs may be inlined by the build. Deny all external fetches and
  // reroute only these existing RPC names to loopback before any network access.
  await writeFile(hook,`const native=global.fetch;global.fetch=(input,init)=>{const url=new URL(typeof input==='string'||input instanceof URL?String(input):input.url);if(['/rest/v1/rpc/ice_analytics_ingest','/rest/v1/rpc/ice_analytics_report'].includes(url.pathname)){const target=new URL(url.pathname,${JSON.stringify(rpcBase)});return native(typeof input==='string'||input instanceof URL?target:new Request(target,input),init);}if(!['localhost','127.0.0.1','[::1]'].includes(url.hostname))throw new Error('External fetch disabled in recovery analytics fixture');return native(input,init);};`,{mode:0o600});
  const password=randomBytes(24).toString('hex'),salt=randomBytes(16).toString('hex');
  async function start(enabled:boolean){
    const port=await freePort(),base=`http://localhost:${port}`;
    const server=spawn(process.execPath,['--require',hook,'node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port',String(port)],{env:{...process.env,ICE_STORAGE:'local',ICE_STORAGE_SCOPE:scope,ADMIN_DATA_DIR:admin,QUOTE_DRAFT_DIR:path.join(root,'quotes'),ADMIN_USERNAME:'qa-recovery-analytics',ADMIN_PASSWORD_HASH:salt+':'+scryptSync(password,salt,64).toString('hex'),ICE_ANALYTICS_ENABLED:enabled?'true':'false',ICE_DEPLOYMENT_ENV:'qa',CONTEXT:'production',ICE_ANALYTICS_RATE_SECRET:secret,NEXT_PUBLIC_SUPABASE_URL:rpcBase,SUPABASE_SECRET_KEY:'synthetic-loopback-only-key',ICE_CONTENT_AUTOMATION_ENABLED:'false',OPENAI_API_KEY:''},stdio:'ignore'});children.push(server);
    for(let i=0;i<100;i++){if(server.exitCode!==null)throw new Error('Disposable analytics server exited');try{if((await fetch(base+'/admin/login')).ok)return base;}catch{}await new Promise(resolve=>setTimeout(resolve,150));}throw new Error('Disposable analytics server not ready');
  }
  const base=await start(true),headers={cookie:'ice_analytics_consent=1','user-agent':'Synthetic QA Browser'};
  const request=(url:string,init?:RequestInit)=>fetch(base+url,{redirect:'manual',...init});
  const post=(value:unknown,cookie=headers.cookie,origin=base,agent=headers['user-agent'])=>request('/api/content-analytics',{method:'POST',headers:{cookie,origin,'user-agent':agent,'content-type':'application/json'},body:JSON.stringify(value)});
  const missing='/Old-Advice.html/';
  const noConsent=await request(missing);assert.equal(noConsent.status,404);assert.ok(!(await noConsent.text()).includes('data-recovery-path'));
  for(const cookie of ['ice_staff=synthetic; ice_analytics_consent=1','ice_analytics_consent=0'])assert.ok(!(await(await request(missing,{headers:{...headers,cookie}})).text()).includes('data-recovery-path'));
  assert.ok(!(await(await request(missing,{headers:{...headers,'user-agent':'Synthetic crawler'}})).text()).includes('data-recovery-path'));
  const response=await request(missing+'?email=private@example.org#ignored',{headers});assert.equal(response.status,404);const html=await response.text();assert.ok(!html.includes('private@example.org'));const stamp=html.match(/data-content-stamp="([^"]+)"/)?.[1];assert.ok(stamp);assert.ok(html.includes(`data-recovery-path="${missing}"`));
  assert.ok(!(await(await request('/search/?q=private-search',{headers})).text()).includes('data-recovery-path'));
  assert.ok(!(await(await request('/.env',{headers})).text()).includes('data-recovery-path'));
  const scriptResponse=await request('/api/content-analytics/recovery');assert.match(scriptResponse.headers.get('content-type')!,/text\/javascript/);assert.match(scriptResponse.headers.get('cache-control')!,/no-store/);const script=await scriptResponse.text();assert.ok(script.includes('ice-analytics-choice-v1'));
  const pending:Promise<unknown>[]=[],sent:AnalyticsPayload[]=[],cookies=new Map([['ice_analytics_consent','1']]);
  const document={currentScript:{dataset:{recoveryPath:missing,contentStamp:stamp}},get cookie(){return [...cookies].map(pair=>pair.join('=')).join('; ');},set cookie(value:string){const [key,entry]=value.split(';')[0].split('=');cookies.set(key,entry);}};
  const context={document,localStorage:{getItem:()=>JSON.stringify({value:'yes',expires:Date.now()+60000})},location:{protocol:'http:',search:'?email=private@example.org',hash:'#ignored'},crypto:{randomUUID},fetch:(_url:string,init:RequestInit)=>{const body=JSON.parse(init.body as string);sent.push(body);const promise=post(body,document.cookie).then(async r=>{assert.equal(r.status,200);assert.equal((await r.json()).recorded,true);});pending.push(promise);return promise;}};
  runInNewContext(script,context);runInNewContext(script,context);await Promise.all(pending);assert.equal(sent.length,1);assert.equal(stored.length,1);assert.equal(stored[0].path,missing);assert.ok(!JSON.stringify(calls).includes('private@example.org'));
  const payload=sent[0],before=calls.length;
  assert.equal((await(await post(payload,'')).json()).recorded,false);assert.equal((await(await post(payload,'ice_staff=synthetic; ice_analytics_consent=1')).json()).recorded,false);assert.equal((await(await post(payload,headers.cookie,base,'Synthetic headless')).json()).recorded,false);
  assert.equal((await post(payload,headers.cookie,'https://unrelated.example')).status,403);assert.equal((await post({...payload,email:'private@example.org'})).status,400);
  for(const value of [{...payload,contentStamp:stamp+'0'},{...payload,path:'/other-missing.html/'},{...payload,contentStamp:undefined,path:'/unsigned-missing'},{...payload,eventName:'quote_started',path:'/get-a-free-quote'}])assert.equal((await(await post(value)).json()).recorded,false);
  assert.equal(calls.length,before,'invalid/unconsented events never reach the RPC boundary');
  assert.equal((await(await post(payload)).json()).recorded,false,'existing RPC event/navigation deduplication contract is retained');
  const normal={...payload,eventId:randomUUID(),navigationId:randomUUID(),path:'/get-a-free-quote',contentStamp:undefined};
  assert.equal((await(await post(normal)).json()).recorded,true,'ordinary published-route views retain the existing identity path');
  assert.equal(stored.at(-1)!.family,'utility');assert.equal(stored.at(-1)!.contentId,'route:quote');
  const login=await request('/api/admin/auth',{method:'POST',headers:{origin:base,'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({username:'qa-recovery-analytics',password})});assert.equal(login.status,303);const staff=login.headers.get('set-cookie')!.split(';')[0];
  const report=await request('/admin/analytics?environment=qa&family=not-found',{headers:{cookie:staff}});assert.equal(report.status,200);const reportHtml=await report.text();assert.ok(reportHtml.includes('Not found (404)'));assert.ok(reportHtml.includes(missing));assert.ok(calls.some(call=>call.path==='/rest/v1/rpc/ice_analytics_report'));
  const disabled=await start(false),callCount=calls.length;
  assert.ok(!(await(await fetch(disabled+missing,{headers})).text()).includes('data-recovery-path'));assert.equal(await(await fetch(disabled+'/api/content-analytics/recovery')).text(),'');assert.equal((await(await fetch(disabled+'/api/content-analytics',{method:'POST',headers:{...headers,origin:disabled,'content-type':'application/json'},body:JSON.stringify(payload)})).json()).recorded,false);assert.equal(calls.length,callCount);
  if(process.argv.includes('--browser')){const {verifyRecoveryAnalyticsBrowser}=await import('./recovery-analytics-browser.mjs');await verifyRecoveryAnalyticsBrowser({base,stored,calls,disabled});}
  assert.equal(sha(await readFile(capture.private_snapshot_path)),capture.private_snapshot_file_sha256);
  await mkdir('docs/h02-recovery',{recursive:true});await writeFile('docs/h02-recovery/analytics-http.json',JSON.stringify({schema:1,checks:['true 404 retained with optional signed receipt','no script without consent, for staff/bots or unsafe paths','queries/fragments/search terms excluded','served standalone JS executes successfully','one consented view reaches existing RPC contract','unsigned/tampered/cross-path/wrong-purpose events rejected','no-consent/staff/bot/cross-origin/extra-field requests excluded','RPC replay contract retained','ordinary published-route views remain compatible','existing analytics report filters by not-found family and requested path','disabled collection emits no script and makes no RPC calls','original capture unchanged'],transport:'Loopback RPC stub with external fetches denied; no hosted writes or SQL/schema changes',databaseDeduplicationAndRateLimits:'existing unchanged RPC implementation; transport contract tested here, no new database acceptance claimed',browser:process.argv.includes('--browser')?'Real Chromium + mobile touch consent/privacy/disabled-mode checks passed; analytics-browser.json':'VM script execution and production HTTP; real browser acceptance remains separate',activeApply:false,productionCollectionActivated:false},null,2)+'\n');passed=true;
}finally{
  for(const server of children)if(server.exitCode===null){server.kill('SIGTERM');await once(server,'exit');}
  await new Promise<void>(resolve=>rpc.close(()=>resolve()));assert.ok(path.resolve(root).startsWith(path.resolve(tmpdir())+path.sep+'ice-h02-recovery-analytics-'));await rm(root,{recursive:true,force:true});if(passed)console.log('Recovery analytics production HTTP/VM checks passed; loopback fixtures removed.');
}
