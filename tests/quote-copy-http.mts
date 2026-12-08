/** Production quote copy checks against disposable local captured-state copies. */
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,mkdtemp,rm,access} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createHash,randomBytes,scryptSync} from 'node:crypto';
import type {BlockContent,CompositionStore,PageComposition,ManagedTemplate} from '../src/lib/blocks/schema';
import {defaultQuoteForm,defaultQuoteSummary,defaultQuoteRecovery} from '../src/lib/blocks/quote-experience';

const sha=(b:Uint8Array|string)=>createHash('sha256').update(b).digest('hex');
const capture=JSON.parse(await readFile('docs/handoff-inventory/capture.json','utf8'));
const raw=await readFile(capture.private_snapshot_path);assert.equal(sha(raw),capture.private_snapshot_file_sha256);
const source=JSON.parse(raw.toString());const store:CompositionStore=structuredClone(source.workspace.payload);
const blocks:BlockContent[]=[
  {id:'qa-quote-intro',type:'B01',title:'Synthetic quote introduction',body:'Exact introduction stays visible.',eyebrow:'QA',items:[],links:[]},
  {id:'qa-quote-form',type:'B33',title:'Synthetic quote form',body:'',eyebrow:'',items:[],links:[],quoteForm:{...defaultQuoteForm,step1Heading:'Published property step',step1Introduction:'  Published introduction.  ',frequencyHelp:'Published frequency helper',detailsHelp:'Published details helper'}},
  {id:'qa-quote-summary',type:'B34',title:'Synthetic quote summary',body:'',eyebrow:'',items:[],links:[],quoteSummary:{...defaultQuoteSummary,heading:'Published request summary'}},
  {id:'qa-quote-recovery',type:'B35',title:'Synthetic quote recovery',body:'',eyebrow:'',items:[],links:[],quoteRecovery:{...defaultQuoteRecovery,successHeading:'NEVER CLAIM RECEIPT',errorHeading:'NEVER CLAIM SENDING',retryLabel:'NEVER SEND A LEAD'}},
];
const rev=<T,>(value:T)=>({draft:structuredClone(value),published:structuredClone(value),version:4,publishedRevision:4,status:'published' as const,owner:'Synthetic QA',source:'Synthetic fixture only',history:[]});
for(const block of blocks)store.blocks[block.id]=rev(block);
store.blocks['qa-quote-form'].draft.quoteForm!.step1Heading='Private draft property step';
store.blocks['qa-quote-form'].draft.quoteForm!.step1Introduction='  Private draft introduction.\nExact spacing.  ';
store.blocks['qa-quote-summary'].draft.quoteSummary!.heading='Private draft request summary';
const template:ManagedTemplate={id:'qa-quote-layout',name:'Synthetic quote fixture',description:'Disposable quote fixture only',referenceId:'A17',placements:blocks.map(b=>({id:b.type,block:b.type,rule:'R',contract:'Synthetic fixture'}))};
store.templates[template.id]=rev(template);
const page:PageComposition={id:'qa-quote-page',path:'/get-a-free-quote',template:template.id,serviceId:'',title:'Synthetic quote page',description:'Synthetic quote verification',intent:'Synthetic test only',placements:blocks.map(b=>({slot:b.type,type:b.type,ref:b.id,enabled:true}))};
for(const [id,record] of Object.entries(store.pages))if(record.published.path===page.path||record.draft.path===page.path)delete store.pages[id];
store.pages[page.id]=rev(page);
const root=await mkdtemp(path.join(tmpdir(),'ice-h02-quote-'));let server:ReturnType<typeof spawn>|undefined;let passed=false;
try {
  const admin=path.join(root,'admin');await mkdir(path.join(admin,'composition'),{recursive:true,mode:0o700});await mkdir(path.join(admin,'content'),{mode:0o700});
  const file=path.join(admin,'composition/workspace.json');await writeFile(file,JSON.stringify(store),{mode:0o600});
  const requestLog=path.join(root,'quote-requests.jsonl'),hook=path.join(root,'request-hook.cjs');
  await writeFile(requestLog,'',{mode:0o600});
  await writeFile(hook,`const http=require('node:http'),fs=require('node:fs');const original=http.Server.prototype.emit;http.Server.prototype.emit=function(event,...args){if(event==='request'&&args[0].url.split('?')[0]==='/api/quote-draft')fs.appendFileSync(${JSON.stringify(requestLog)},JSON.stringify({method:args[0].method})+'\\n');return original.call(this,event,...args);};`,{mode:0o600});
  for(const service of source.services)await writeFile(path.join(admin,'content',service.id+'.json'),JSON.stringify(service.payload),{mode:0o600});
  const listener=createServer();listener.listen(0,'127.0.0.1');await once(listener,'listening');const address=listener.address();assert.ok(address&&typeof address==='object');const port=address.port;await new Promise<void>(resolve=>listener.close(()=>resolve()));const base=`http://localhost:${port}`;
  const password=randomBytes(24).toString('hex'),salt=randomBytes(16).toString('hex');
  server=spawn(process.execPath,['--require',hook,'node_modules/next/dist/bin/next','start','--port',String(port)],{env:{...process.env,ICE_STORAGE:'local',ICE_STORAGE_SCOPE:'',ADMIN_DATA_DIR:admin,QUOTE_DRAFT_DIR:path.join(root,'quotes'),ADMIN_USERNAME:'qa-quote-reviewer',ADMIN_PASSWORD_HASH:salt+':'+scryptSync(password,salt,64).toString('hex'),ICE_ANALYTICS_ENABLED:'false',ICE_CONTENT_AUTOMATION_ENABLED:'false',OPENAI_API_KEY:''},stdio:'ignore'});
  const request=(p:string,init?:RequestInit)=>fetch(base+p,{redirect:'manual',...init});
  const form=(p:string,body:Record<string,string>,cookie='')=>request(p,{method:'POST',headers:{origin:base,cookie,'content-type':'application/x-www-form-urlencoded',accept:'application/json'},body:new URLSearchParams(body)});
  let ready=false;for(let i=0;i<100;i++){if(server.exitCode!==null)throw new Error('Isolated quote server exited');try{if((await request('/admin/login')).status===200){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,150));}assert.ok(ready);
  const login=await form('/api/admin/auth',{username:'qa-quote-reviewer',password});assert.equal(login.status,303);const cookie=login.headers.get('set-cookie')!.split(';')[0];
  let html=await(await request('/get-a-free-quote/')).text();assert.ok(html.includes('Published property step'));assert.ok(html.includes('Published request summary'));assert.ok(!html.includes('Private draft property step'));assert.ok(!html.includes('NEVER CLAIM RECEIPT'));assert.ok(!html.includes('NEVER CLAIM SENDING'));
  const preview=await request('/admin/preview/'+page.id,{headers:{cookie}});assert.equal(preview.status,200);html=await preview.text();assert.ok(html.includes('Private draft property step'));assert.ok(html.includes('Synthetic quote introduction'));assert.equal((html.match(/class="quote-layout"/g)||[]).length,1);
  const save=async(id:string,content:unknown,version:number)=>form('/api/admin/composition/blocks/'+id,{action:'save',version:String(version),owner:'Synthetic reviewer',source:'Synthetic source',content:JSON.stringify(content)},cookie);
  const edited=structuredClone(store.blocks['qa-quote-form'].draft);edited.quoteForm!.detailsHelp='  Edited exact helper.\nSecond line.  ';
  assert.equal((await save(edited.id,edited,4)).status,200);assert.equal((await save(edited.id,{...edited,title:'Stale'},4)).status,400);
  let current=JSON.parse(await readFile(file,'utf8')) as CompositionStore;assert.equal(current.blocks[edited.id].draft.quoteForm!.detailsHelp,edited.quoteForm!.detailsHelp);assert.deepEqual(current.blocks[edited.id].published.quoteForm,blocks[1].quoteForm);
  assert.equal((await form('/api/admin/composition/pages/'+page.id,{action:'save',version:'4',owner:'Synthetic reviewer',source:'Synthetic fixture',content:JSON.stringify(page),edits:'{}'},cookie)).status,200);
  assert.equal((await form('/api/admin/composition/blocks/'+edited.id,{action:'review',version:'5'},cookie)).status,200);assert.equal((await form('/api/admin/composition/blocks/'+edited.id,{action:'approve',version:'6'},cookie)).status,400);
  current=JSON.parse(await readFile(file,'utf8'));assert.equal(current.blocks[edited.id].publishedRevision,4);
  html=await(await request('/get-a-free-quote/')).text();assert.ok(!html.includes('Edited exact helper.'));assert.ok(html.includes('Published details helper'));
  // Suspense may stream the sign-in redirect with HTTP 200. Assert that no
  // protected copy is present, rather than mistaking streaming for disclosure.
  const denied=await request('/admin/preview/'+page.id);const deniedHtml=await denied.text();
  assert.ok(!deniedHtml.includes('Private draft property step'));assert.ok(!deniedHtml.includes('Edited exact helper.'));assert.ok(denied.status===303||denied.status===307||deniedHtml.includes('/admin/login'));
  assert.equal((await request('/api/quote-submit',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:'{}'})).status,503);
  if(process.argv.includes('--browser')){
    const marker=path.join(root,'browser-done');await mkdir('.data/h02-quote',{recursive:true,mode:0o700});await writeFile('.data/h02-quote/browser.json',JSON.stringify({base,username:'qa-quote-reviewer',password,pageId:page.id,blockId:edited.id,root,marker,requestLog})+'\n',{mode:0o600});console.log('Quote browser fixture ready.');
    for(;;){try{await access(marker);break;}catch{}await new Promise(r=>setTimeout(r,500));}
  }
  if(process.argv.includes('--assert-no-draft-requests'))assert.equal(await readFile(requestLog,'utf8'),'','private previews must not access visitor quote drafts');
  assert.equal(sha(await readFile(capture.private_snapshot_path)),capture.private_snapshot_file_sha256);
  await mkdir('docs/h02-quote',{recursive:true});await writeFile('docs/h02-quote/http-verification.json',JSON.stringify({schema:1,checks:['published quote copy only','private preview retains introduction and one quote state','exact helper API save/reload','stale CAS rejection','private quote page save','premature approval rejected','public/draft and authentication isolation','CRM disabled','original capture unchanged'],activeApply:false,storage:'Disposable local captured-state copies'},null,2)+'\n');passed=true;
} finally {
  if(server&&server.exitCode===null){server.kill('SIGTERM');await once(server,'exit');}
  assert.ok(path.resolve(root).startsWith(path.resolve(tmpdir())+path.sep+'ice-h02-quote-'));await rm(root,{recursive:true,force:true});
  if(passed)console.log('Quote production HTTP checks passed; disposable fixtures removed.');
}
