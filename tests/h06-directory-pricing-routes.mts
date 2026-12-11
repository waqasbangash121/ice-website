/** Run after h06-first-wave and a production build; all writes stay on disposable local storage. */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ComposedServicePage } from "../src/components/content/block-renderer";
import { services } from "../src/data/services";
import { applyCompositionCommand, type RecordKind } from "../src/lib/blocks/commands";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { ensureServicesDirectory } from "../src/lib/blocks/services-directory-seed";
import { templatePublicationIssues, validateBlock, type BlockContent, type ManagedTemplate, type PageComposition } from "../src/lib/blocks/schema";

interface PageInput {
  privateLayoutCandidate: {page: PageComposition; template: ManagedTemplate};
  operations: {content: BlockContent}[];
}
const ids = ["013","014","015","016","017"];
const navigation = JSON.parse(await readFile(".data/h06/navigation.json","utf8")) as {pages:Record<string,{path:string}>};
const sourcePaths = Object.values(navigation.pages).map(p => p.path);
const store = ensureServicesDirectory(seedCompositions());
const catalogue = services.map(s => ({draft:s,published:s}));
const servicePaths = services.map(s=>"/services/"+s.slug);
function command(kind:RecordKind, id:string, action:string, content?:unknown, layout?:string) {
  const form = new FormData();
  for (const [key,val] of Object.entries({
    action, newId:id, version:String(store[kind][id]?.version || 0),
    owner:"Route QA", source:"Isolated route capabilities test"
  })) form.set(key,val);
  if (content) form.set("content",JSON.stringify(content));
  if (layout) form.set("template",layout);
  return applyCompositionCommand(store,kind,action==="create"?"new":id,form,"Route QA",catalogue,servicePaths);
}
function release(kind:RecordKind,id:string) {
  for (const action of ["review","approve","publish"]) command(kind,id,action);
}
const requests: {path:string; token:string; table:string}[] = [];
for (const number of ids) {
  const data: PageInput = JSON.parse(await readFile(`.data/h06/first-wave/pages/page-${number}.json`,"utf8"));
  const {page,template} = data.privateLayoutCandidate;
  const blocks = page.placements.filter(p=>p.enabled).map(p=>{
    const operation = data.operations.find(o=>o.content.id===p.ref);
    assert.ok(operation, p.ref); return operation.content;
  });
  const sourceTable = blocks.find(b=>b.type==="B22")!;
  assert.equal(sourceTable.body, "");
  assert.deepEqual(validateBlock(sourceTable,sourceTable,sourcePaths),sourceTable);
  assert.throws(()=>validateBlock({...sourceTable,comparison:{columns:[],rows:[]}},sourceTable,sourcePaths));
  // Render the genuine source inputs using the public component, without turning a source inventory into a release.
  const html = renderToStaticMarkup(createElement(ComposedServicePage,{page,family:template.referenceId,blocks,publicPaths:sourcePaths,services:[...services]}));
  const texts = blocks.flatMap(block => [
    block.title, block.eyebrow, block.body, block.note,
    ...block.items.flatMap(item => [item.title,item.text]),
    ...(block.authored?.groups || []).flatMap(group => [group.title,group.introduction,
      ...group.items.flatMap(item => [item.title,item.text,item.helper,...item.links.flatMap(link => [link.label,link.summary])])]),
    ...(block.comparison?.columns || []), ...(block.comparison?.rows || []).flatMap(row => [row.label,...row.cells]),
  ]).filter((text):text is string => Boolean(text));
  const visibleText = html.replace(/<[^>]+>/g,"");
  for (const value of texts) {
    const escaped = renderToStaticMarkup(createElement("span",{},value)).slice(6,-7);
    assert.ok(visibleText.includes(escaped), number+": source value missing: "+value);
  }
  assert.ok(html.includes('class="comparison-table"'));
  assert.deepEqual(templatePublicationIssues(template),[]);
  if (["014","016","017"].includes(number)) {
    const pricingCopy = blocks.find(b=>b.type==="B08")!;
    assert.throws(()=>validateBlock(pricingCopy,pricingCopy,sourcePaths),/Prices remain disabled/);
  }
  if (!store.templates[template.id]) {
    command("templates",template.id,"create",template);
    release("templates",template.id);
  }
  // Use clearly marked QA records to isolate the route's normal workflow from unapproved external links/claims.
  // Every required slot is populated and actually reviewed. The table verifies the B22 body-optional contract.
  const token = "Disposable route test "+number;
  const table = token+" comparison criterion";
  const placements = page.placements.map((p,i)=>{
    const enabled = template.placements[i].rule==="R" || p.type==="B22";
    if (!enabled) return {...p,enabled:false,ref:""};
    const id = "qa-route-"+number+"-"+p.type.toLowerCase();
    const block:BlockContent = {id,type:p.type as BlockContent["type"],title:token+" "+p.type,
      eyebrow:"",body:"Disposable route fixture.",items:[],links:[]};
    if (["B07","B10","B15"].includes(p.type)) block.items=[{title:"Fixture item",text:"Fixture text"}];
    if (p.type==="B16") block.links=[{label:"Services",href:"/services"}];
    if (p.type==="B22") {
      block.body="";
      block.comparison={columns:["One","Two"],rows:[{label:table,cells:["First","Second"]}]};
    }
    command("blocks",id,"create",block);
    release("blocks",id);
    return {...p,enabled:true,ref:id};
  });
  const fixture={...page,title:token,description:token,placements,breadcrumbLabel:token,breadcrumbParents:[]};
  if (store.pages[page.id]) command("pages",page.id,"change-template",undefined,template.id);
  else command("pages",page.id,"create",fixture);
  command("pages",page.id,"save",fixture);
  release("pages",page.id);
  requests.push({path:page.path+"/",token,table});
}
const temp = await mkdtemp(path.join(tmpdir(),"ice-h06-directory-prices-"));
let child:ReturnType<typeof spawn>|undefined;
let logs = "";
try {
  const records = path.join(temp,"admin","composition");
  await mkdir(records,{recursive:true,mode:0o700});
  await writeFile(path.join(records,"workspace.json"), JSON.stringify(store),{mode:0o600});
  const listener=createServer();listener.listen(0,"127.0.0.1");await once(listener,"listening");
  const address=listener.address();assert.ok(address && typeof address==="object");const port=address.port;
  await new Promise<void>(resolve=>listener.close(()=>resolve()));
  child = spawn(process.execPath,["node_modules/next/dist/bin/next","start","--hostname","localhost","--port",String(port)],{
    cwd: process.env.ICE_QA_BUILD_DIR || process.cwd(),
    stdio:["ignore","pipe","pipe"],env:{...process.env,ICE_STORAGE:"local",ICE_STORAGE_SCOPE:"",ADMIN_DATA_DIR:path.join(temp,"admin"),
      QUOTE_DRAFT_DIR:path.join(temp,"quotes"),ICE_ANALYTICS_ENABLED:"false",ICE_CONTENT_AUTOMATION_ENABLED:"false"}});
  for(const stream of [child.stdout,child.stderr]) stream?.on("data",data=>{logs=(logs+data).slice(-2400);});
  const base = "http://localhost:"+port;
  let ready=false;
  for(let attempt=0;attempt<30 && !ready;attempt++){
    assert.equal(child.exitCode,null,"Local app exited. "+logs);
    try{ready=(await fetch(base+"/robots.txt",{signal:AbortSignal.timeout(2000)})).ok;}catch{}
    if(!ready)await delay(200);
  }
  assert.ok(ready,"Expected local app to start. "+logs);
  for(const request of requests){
    const response=await fetch(base+request.path,{redirect:"manual",signal:AbortSignal.timeout(45000)});
    assert.equal(response.status,200,request.path+" "+logs);
    assert.match(response.headers.get("x-robots-tag") || "",/noindex/);
    const html=await response.text();
    assert.ok(html.includes("<h1>"+request.token+" B01</h1>"),request.path+" introduction");
    assert.ok(html.includes('<th scope="row">'+request.table+"</th>"),request.path+" rendered comparison row");
  }
  console.log("Five source compositions rendered offline. All five public route URLs returned 200/noindex with normally reviewed disposable QA records.");
} catch(error) {
  console.error(logs);
  throw error;
} finally {
  if(child && child.exitCode===null){const exited=once(child,"exit");child.kill("SIGTERM");await exited;}
  await rm(temp,{recursive:true,force:true});
}
