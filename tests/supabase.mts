import assert from "node:assert/strict";
import { randomBytes, scryptSync, createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { once } from "node:events";
import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { services } from "../src/data/services";
import { seedCompositions } from "../src/lib/blocks/seeds";
nextEnv.loadEnvConfig(process.cwd());
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, options);
const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, options);
const scope = "qa-" + randomBytes(8).toString("hex") + "-";
const password = randomBytes(24).toString("hex");
const salt = randomBytes(16).toString("hex");
const passwordHash = salt + ":" + scryptSync(password, salt, 64).toString("hex");
const rows = [
  { namespace: "staff", id: scope + "operator", payload: { username: "qa-editor", passwordHash }, revision: 1 },
  { namespace: "workspace", id: scope + "main", payload: seedCompositions(), revision: 1 },
  ...services.map(service => ({ namespace: "services", id: scope + service.id, payload: { draft: service, status: "draft", version: 0, owner: "", source: "QA", history: [] }, revision: 1 })),
];
const base = "http://localhost:3004";
let server: ReturnType<typeof spawn> | undefined;
let serverLogs = "";
const dev = process.env.SUPABASE_TEST_DEV === "1";

const request = (route: string, init?: RequestInit) => fetch(base + route, { redirect: "manual", ...init });
const post = (route: string, values: Record<string,string>, cookie="") => request(route, { method: "POST", headers: { origin: base, cookie, "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(values) });
try {
  const inserted = await db.from("ice_documents").insert(rows);
  assert.equal(inserted.error, null);
  const privateRead = await anon.from("ice_documents").select("id").eq("id", scope + "operator");
  assert.ok(privateRead.error || privateRead.data?.length === 0, "anonymous cannot read credentials");
  const privateWrite = await anon.from("ice_documents").insert({ namespace: "staff", id: scope + "intruder", payload: {}, revision: 1 });
  assert.ok(privateWrite.error, "anonymous cannot write credentials");
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", dev ? "dev" : "start", "--port", "3004"], { env: { ...process.env, ICE_STORAGE: "supabase", ICE_STORAGE_SCOPE: scope, ADMIN_USERNAME: "", ADMIN_PASSWORD_HASH: "" }, stdio: ["ignore", "pipe", "pipe"] });
  server.stdout!.on("data", chunk => { serverLogs += chunk.toString(); });
  server.stderr!.on("data", chunk => { serverLogs += chunk.toString(); });
  let ready = false;
  for (let i=0;i<80;i++) { if(server.exitCode !== null) throw new Error("QA server exited"); try { if ((await request("/admin/login")).ok) { ready=true; break; } } catch {} await new Promise(r=>setTimeout(r,250)); }
  assert.ok(ready, "QA server starts");
  assert.ok((await post("/api/admin/auth",{username:"qa-editor",password:"wrong"})).headers.get("location")?.includes("error=1"));
  const login = await post("/api/admin/auth",{username:"qa-editor",password});
  const cookie = login.headers.get("set-cookie")?.split(";")[0]; assert.ok(cookie);
  assert.ok((await (await request("/admin",{headers:{cookie}})).text()).includes("Ready for your attention"));
  for (const route of ["/admin", "/admin/blocks", "/admin/pages", "/admin/templates", "/admin/services", "/admin/settings"]) {
    const response = await request(route, { headers: { cookie } });
    const html = await response.text();
    assert.equal(response.status, 200, route);
    assert.ok(!/blocking-prerender|Next.js encountered uncached data|Next.js encountered the unstable value/.test(html), `no uncached-data error at ${route}`);
  }
  const values = { action:"save",version:"0",name:"QA service",summary:"Private database fixture",owner:"QA",source:"Synthetic test" };
  const saves = await Promise.all([post("/api/admin/services/house-cleaning",values,cookie),post("/api/admin/services/house-cleaning",values,cookie)]);
  assert.equal(saves.filter(r=>r.headers.get("location")?.includes("saved=1")).length,1,"one concurrent writer succeeds");
  assert.ok(!(await (await request("/services")).text()).includes("Private database fixture"));
  const serviceProjection=await db.from("ice_services").select("version,name").eq("id",scope+"house-cleaning").single();
  assert.equal(serviceProjection.error,null);assert.equal(serviceProjection.data!.version,1);assert.equal(serviceProjection.data!.name,"QA service");
  const newServiceId = "qa-created-service";
  const newService = { action: "create", newId: newServiceId, version: "0", name: "Database-created service", summary: "Dynamic service database fixture", category: "Property and specialist", owner: "QA", source: "Isolated live test" };
  assert.ok((await post("/api/admin/services/new", newService, cookie)).headers.get("location")?.includes("saved=1"));
  assert.equal((await request(`/services/${newServiceId}`)).status, 404);
  for (const [action, version] of [["review", "1"], ["approve", "2"], ["publish", "3"]]) assert.ok((await post(`/api/admin/services/${newServiceId}`, { action, version }, cookie)).headers.get("location")?.includes("saved=1"));
  const servicePage = await request(`/services/${newServiceId}`);
  assert.equal(servicePage.status, 200);
  assert.ok((await servicePage.text()).includes(newService.summary));
  assert.ok((await (await request("/services")).text()).includes(newService.summary));
  assert.ok((await (await request(`/get-a-free-quote?service=${newServiceId}`)).text()).includes(newService.name));
  const createdServiceProjection = await db.from("ice_services").select("record").eq("id", scope + newServiceId).single();
  assert.equal(createdServiceProjection.error, null);
  assert.equal(createdServiceProjection.data!.record.published.summary, newService.summary);
  assert.ok((await post(`/api/admin/services/${newServiceId}`, { ...newService, action: "save", version: "4", summary: "PRIVATE later service draft" }, cookie)).headers.get("location")?.includes("saved=1"));
  assert.ok(!(await (await request(`/services/${newServiceId}`)).text()).includes("PRIVATE later service draft"));
  console.log("Passed database-backed service creation, publication, public URL/catalogue, quote choices and draft isolation.");
  const ws = await db.from("ice_documents").select("payload,revision").eq("namespace","workspace").eq("id",scope+"main").single();
  const block = ws.data!.payload.blocks["lease-faqs"];
  const edit = await post("/api/admin/composition/blocks/lease-faqs",{ action:"save",version:"0",owner:"QA",source:"Synthetic test",content:JSON.stringify({...block.draft,body:"Database composition fixture"}) },cookie);
  assert.ok(edit.headers.get("location")?.includes("saved=1"));
  const persisted = await db.from("ice_documents").select("payload").eq("namespace","workspace").eq("id",scope+"main").single();
  assert.equal(persisted.data!.payload.blocks["lease-faqs"].draft.body,"Database composition fixture");
  const blockProjection=await db.from("ice_blocks").select("draft").eq("workspace_id",scope+"main").eq("id","lease-faqs").single();
  assert.equal(blockProjection.error,null);assert.equal(blockProjection.data!.draft.body,"Database composition fixture");
  // Exercise new-record publication through the same HTTP API as Content Studio.
  const compose = async (kind: string, id: string, values: Record<string, string>) => {
    const response = await post(`/api/admin/composition/${kind}/${id}`, values, cookie);
    assert.ok(response.headers.get("location")?.includes("saved=1"), `${kind}/${id}: ${values.action}: ${response.headers.get("location")}`);
  };
  const create = (kind: string, content: { id: string }) => compose(kind, "new", {
    action: "create", guided: kind === "pages" ? "1" : "0", newId: content.id, owner: "QA", source: "Isolated publication test", content: JSON.stringify(content),
  });
  const advance = async (kind: string, id: string, version: number) => {
    for (const action of ["review", "approve", "publish"]) await compose(kind, id, { action, version: String(version++) });
  };
  const template = { id: "qa-publishing-template", name: "QA publishing", description: "Isolated template", placements: [
    { id: "intro", block: "B01", rule: "R", contract: "Introduction" },
    { id: "body", block: "B21", rule: "R", contract: "Editorial content" },
  ] };
  const intro = { id: "qa-publishing-intro", type: "B01", title: "Database publication verification", eyebrow: "QA", body: "Isolated test introduction", items: [], links: [] };
  const body = { ...intro, id: "qa-publishing-body", type: "B21", title: "Published section", body: "Public database marker " + scope };
  await create("templates", template);
  await advance("templates", template.id, 1);
  for (const content of [intro, body]) {
    await create("blocks", content);
    await advance("blocks", content.id, 1);
  }
  const publicPath = "/guides/" + scope + "publication";
  const page = { id: "qa-publishing-page", template: template.id, path: publicPath, title: "Database published page", description: "Isolated metadata verification", intent: "Verify publication", serviceId: "", localityId: "" };
  await create("pages", page);
  assert.equal((await request(publicPath)).status, 404, "new draft is private");
  const incompleteReview = await post(`/api/admin/composition/pages/${page.id}`, { action: "review", version: "1" }, cookie);
  assert.ok(incompleteReview.headers.get("location")?.includes("error="), "incomplete page cannot enter publication workflow");
  const workspace = await db.from("ice_documents").select("payload").eq("namespace", "workspace").eq("id", scope + "main").single();
  assert.equal(workspace.error, null);
  const draft = workspace.data!.payload.pages[page.id].draft;
  const partial = structuredClone(draft);
  partial.placements[0].ref = intro.id;
  await compose("pages", page.id, { action: "save", version: "1", owner: "QA", source: "Isolated publication test", content: JSON.stringify(partial) });
  const partialStored = await db.from("ice_documents").select("payload").eq("namespace", "workspace").eq("id", scope + "main").single();
  assert.equal(partialStored.error, null);
  assert.equal(partialStored.data!.payload.pages[page.id].draft.placements[0].ref, intro.id);
  assert.equal(partialStored.data!.payload.pages[page.id].draft.placements[1].ref, "");
  assert.equal((await request(publicPath)).status, 404, "partial saved page stays private");
  assert.ok((await post(`/api/admin/composition/pages/${page.id}`, { action:"review", version:"2" }, cookie)).headers.get("location")?.includes("error="));
  draft.placements = draft.placements.map((slot: { type: string }) => ({ ...slot, ref: slot.type === "B01" ? intro.id : body.id }));
  await compose("pages", page.id, { action: "save", version: "2", owner: "QA", source: "Isolated publication test", content: JSON.stringify(draft) });
  await advance("pages", page.id, 3);
  const published = await request(publicPath);
  assert.equal(published.status, 200, "published page is available without rebuild");
  const html = await published.text();
  assert.ok(html.includes(body.body));
  assert.ok(html.includes(page.title) && html.includes(page.description), "published metadata is visible");
  for (const [table, id] of [["ice_templates", template.id], ["ice_blocks", body.id], ["ice_pages", page.id]]) {
    const projection = await db.from(table).select("record").eq("workspace_id", scope + "main").eq("id", id).single();
    assert.equal(projection.error, null, table);
    assert.equal(projection.data!.record.status, "published", table);
    assert.ok(projection.data!.record.publishedRevision > 0, table);
  }
  const changedBody = { ...body, body: "Later shared publication " + scope };
  await compose("blocks", body.id, { action: "save", version: "4", owner: "QA", source: "Isolated publication test", content: JSON.stringify(changedBody) });
  assert.ok(!(await (await request(publicPath)).text()).includes(changedBody.body), "later drafts remain private");
  await advance("blocks", body.id, 5);
  assert.ok((await (await request(publicPath)).text()).includes(changedBody.body), "shared publication updates existing page");
  const homeState = await db.from("ice_documents").select("payload").eq("namespace", "workspace").eq("id", scope + "main").single();
  assert.equal(homeState.error, null);
  const homeHero = homeState.data!.payload.blocks["home-introduction"];
  const homeMarker = "Isolated homepage publication " + scope;
  await compose("blocks", "home-introduction", { action:"save",version:String(homeHero.version),owner:"QA",source:"Isolated homepage verification",content:JSON.stringify({...homeHero.draft,body:homeMarker}) });
  assert.ok(!(await (await request("/")).text()).includes(homeMarker));
  assert.ok((await (await request("/admin/preview/homepage",{headers:{cookie}})).text()).includes(homeMarker));
  await advance("blocks", "home-introduction", homeHero.version + 1);
  assert.ok((await (await request("/")).text()).includes(homeMarker));
  const homePage=homeState.data!.payload.pages.homepage;
  const homeTitle="Homepage metadata "+scope;
  await compose("pages","homepage",{action:"save",version:String(homePage.version),owner:"QA",source:"Isolated homepage verification",content:JSON.stringify({...homePage.draft,title:homeTitle})});
  assert.ok(!(await (await request("/")).text()).includes(homeTitle));
  await advance("pages","homepage",homePage.version+1);
  assert.ok((await (await request("/")).text()).includes(`<title>${homeTitle}</title>`));
  console.log("Passed homepage database saves, private preview, draft isolation, publication and metadata at /.");
  console.log("Passed database-backed block/template/page creation, publication, metadata, projections and draft isolation.");
  const details={serviceId:"end-of-lease-cleaning",location:"Sydney NSW 2000",property:"apartment",bedrooms:"2",bathrooms:"1",furnished:"unfurnished",condition:"standard",preferredDate:"2099-04-20",extras:[],otherDescription:"",requirements:""};
  const quote = (version:number,cookie="")=>request("/api/quote-draft",{method:"POST",headers:{origin:base,cookie,"content-type":"application/json"},body:JSON.stringify({details,version,complete:true,sourcePath:"/get-a-free-quote",entryKey:""})});
  const created=await quote(0); assert.equal(created.status,200); const quoteCookie=created.headers.get("set-cookie")!.split(";")[0];
  const concurrent=await Promise.all([quote(1,quoteCookie),quote(1,quoteCookie)]); assert.deepEqual(concurrent.map(r=>r.status).sort(),[200,409]);
  const token=quoteCookie.slice(quoteCookie.indexOf("=")+1); const id=scope+createHash("sha256").update(token).digest("hex");
  const stored=await db.from("ice_documents").select("payload").eq("namespace","quotes").eq("id",id).single();
  const expired="2000-01-01T00:00:00.000Z";
  const expirationUpdate=await db.from("ice_documents").update({payload:{...stored.data!.payload,expiresAt:expired},expires_at:expired}).eq("namespace","quotes").eq("id",id);assert.equal(expirationUpdate.error,null);
  const resumed=await request("/api/quote-draft",{headers:{cookie:quoteCookie}}); assert.equal((await resumed.json()).draft,null);
  const resetDraft = await quote(0); const resetCookie=resetDraft.headers.get("set-cookie")!.split(";")[0];
  assert.equal((await request("/api/quote-draft",{method:"DELETE",headers:{origin:base,cookie:resetCookie}})).status,200);
  assert.equal((await (await request("/api/quote-draft",{headers:{cookie:resetCookie}})).json()).draft,null);
  const resetId=scope+createHash("sha256").update(resetCookie.slice(resetCookie.indexOf("=")+1)).digest("hex");
  assert.equal((await db.from("ice_documents").select("id").eq("namespace","quotes").eq("id",resetId)).data!.length,0);
  const geographySearch = await request("/api/locations/search?q=2000");
  assert.equal(geographySearch.status,200);
  const geographyMatches = (await geographySearch.json()).matches;
  assert.ok(geographyMatches.some((entry:{id:string})=>entry.id==="planning-sydney-nsw"));
  const locationState = await db.from("ice_documents").select("payload").eq("namespace","workspace").eq("id",scope+"main").single();
  assert.equal(locationState.error,null);
  const finderRecord = locationState.data!.payload.blocks["locations-finder"];
  const finderMarker = "QA locality search " + scope;
  await compose("blocks","locations-finder",{action:"save",version:String(finderRecord.version),owner:"QA",source:"Scoped locality finder test",content:JSON.stringify({...finderRecord.draft,finder:{...finderRecord.draft.finder,button:finderMarker}})});
  assert.ok(!(await (await request("/locations")).text()).includes(finderMarker));
  assert.ok((await (await request("/admin/preview/locations-directory",{headers:{cookie}})).text()).includes(finderMarker));
  await advance("blocks","locations-finder",finderRecord.version+1);
  assert.ok((await (await request("/locations")).text()).includes(finderMarker));
  const listingState=await db.from("ice_documents").select("payload").eq("namespace","workspace").eq("id",scope+"main").single();
  assert.equal(listingState.error,null);
  const listingRecord=listingState.data!.payload.blocks["guides-index-results"];
  const listingMarker="QA guide search "+scope;
  await compose("blocks","guides-index-results",{action:"save",version:String(listingRecord.version),owner:"QA",source:"Scoped listing test",content:JSON.stringify({...listingRecord.draft,listing:{...listingRecord.draft.listing,searchLabel:listingMarker}})});
  assert.ok(!(await (await request("/guides")).text()).includes(listingMarker));
  assert.ok((await (await request("/admin/preview/guides-index",{headers:{cookie}})).text()).includes(listingMarker));
  await advance("blocks","guides-index-results",listingRecord.version+1);
  assert.ok((await (await request("/guides")).text()).includes(listingMarker));
  const directoryState = await db.from("ice_documents").select("payload").eq("namespace","workspace").eq("id",scope+"main").single();
  assert.equal(directoryState.error,null);
  const directoryCards = directoryState.data!.payload.blocks["services-directory-cards"];
  const directoryMarker = "QA catalogue " + scope;
  await compose("blocks","services-directory-cards",{action:"save",version:String(directoryCards.version),owner:"QA",source:"Scoped directory test",content:JSON.stringify({...directoryCards.draft,serviceCards:{...directoryCards.draft.serviceCards,actionLabel:directoryMarker}})});
  assert.ok(!(await (await request("/services")).text()).includes(directoryMarker));
  assert.ok((await (await request("/admin/preview/services-directory",{headers:{cookie}})).text()).includes(directoryMarker));
  await advance("blocks","services-directory-cards",directoryCards.version+1);
  assert.ok((await (await request("/services")).text()).includes(directoryMarker));
  const directoryProjection = await db.from("ice_blocks").select("record").eq("workspace_id",scope+"main").eq("id","services-directory-cards").single();
  assert.equal(directoryProjection.error,null); assert.equal(directoryProjection.data!.record.published.serviceCards.actionLabel,directoryMarker);
  const globalSettings = (await (await request("/api/admin/site-settings",{headers:{cookie}})).json()).record;
  const globalMarker = "QA header " + randomBytes(6).toString("hex");
  const globalContent = { ...globalSettings.draft,utilityText:globalMarker };
  const settingsCommand = (action:string,version:number) => request("/api/admin/site-settings",{method:"POST",headers:{cookie,origin:base,"content-type":"application/json"},body:JSON.stringify({action,version,content:globalContent,owner:"QA",source:"Synthetic scoped settings regression"})});
  assert.equal((await settingsCommand("save",globalSettings.version)).status,200);
  assert.ok(!(await (await request("/")).text()).includes(globalMarker));
  const storedSettings = await db.from("ice_documents").select("payload").eq("namespace","workspace").eq("id",scope+"main").single();
  assert.equal(storedSettings.data!.payload.siteSettings.draft.utilityText,globalMarker);
  for (const [i,action] of ["review","approve","publish"].entries()) assert.equal((await settingsCommand(action,globalSettings.version+i+1)).status,200);
  assert.ok((await (await request("/")).text()).includes(globalMarker));
  await post("/api/admin/auth",{action:"logout"},cookie);
  assert.ok((await request("/admin/services",{headers:{cookie}})).status===307 || (await (await request("/admin/services",{headers:{cookie}})).text()).includes("/admin/login"));
  const login2=await post("/api/admin/auth",{username:"qa-editor",password}); const cookie2=login2.headers.get("set-cookie")!.split(";")[0];
  await db.from("ice_documents").update({payload:{username:"qa-editor",passwordHash:salt+":"+scryptSync(password+"rotated",salt,64).toString("hex")}}).eq("namespace","staff").eq("id",scope+"operator");
  const revoked=await request("/admin/services",{headers:{cookie:cookie2}}); assert.ok(revoked.status===307 || (await revoked.text()).includes("/admin/login"));
  const removeService = await db.from("ice_documents").delete().eq("namespace", "services").eq("id", scope + newServiceId);
  assert.equal(removeService.error, null);
  const foundation = spawn(process.execPath, ["scripts/check-foundation.mjs", base], { stdio: "inherit" });
  const [foundationCode] = await once(foundation, "exit"); assert.equal(foundationCode, 0);
  if (/blocking-prerender|Next.js encountered uncached data|Next.js encountered the unstable value/.test(serverLogs)) console.log(serverLogs.split("\n").filter(line => /Route |blocking-prerender|uncached data|at Page|at Layout|at Workspace|at Login/.test(line)).join("\n"));
  assert.ok(!/blocking-prerender|Next.js encountered uncached data|Next.js encountered the unstable value/.test(serverLogs), "admin routes pass development instant-navigation validation");
  console.log("Passed live Supabase: anonymous isolation, database-only login, logout/rotation revocation, private CMS save, concurrent service/quote writes, quote expiry.");
} finally {
  if(server && server.exitCode===null) { server.kill(); await once(server,"exit"); }
  const cleanup=await db.from("ice_documents").delete().like("id",scope+"%");
  assert.equal(cleanup.error,null,"remove only owned QA rows");
  const throttleCleanup=await db.from("ice_login_throttles").delete().like("id",scope+"%");assert.equal(throttleCleanup.error,null);
  const remaining=await db.from("ice_blocks").select("id").eq("workspace_id",scope+"main");assert.equal(remaining.data!.length,0,"projection cleanup cascades");
}
