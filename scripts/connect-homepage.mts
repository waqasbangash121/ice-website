import nextEnv from "@next/env";
import postgres from "postgres";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { homepageSeed } from "../src/lib/blocks/homepage-seed";
import type { CompositionStore } from "../src/lib/blocks/schema";
nextEnv.loadEnvConfig(process.cwd());
const apply = process.argv.includes("--apply");
const db = postgres(process.env.SUPABASE_DB_URL!, { ssl:"require", max:1, prepare:false, connect_timeout:15, onnotice:()=>{} });
try {
  await db.begin(async tx=>{
    await tx`set local lock_timeout='10s'`;
    await tx`set local statement_timeout='45s'`;
    const rows = await tx`select namespace,id,revision,payload from public.ice_documents where namespace='workspace' and id='main' for update`;
    assert.equal(rows.length,1,"Expected main workspace");
    const row=rows[0]; const store=structuredClone(row.payload) as CompositionStore;
    assert.equal(store.schemaVersion,2);
    if(store.pages.homepage) {
      assert.equal(store.pages.homepage.draft.path,"/");
      console.log("Homepage already managed; existing content preserved."); return;
    }
    assert.ok(!Object.values(store.pages).some(page=>page.draft.path==='/' || page.published.path==='/'),"Homepage URL already reserved");
    const home=homepageSeed();
    for(const collection of ['blocks','templates','pages'] as const) {
      for(const id of Object.keys(home[collection])) assert.ok(!Object.hasOwn(store[collection],id),"A homepage seed ID is already in use");
    }
    console.log(JSON.stringify({mode:apply?'apply':'dry-run',pages:1,templates:1,blocks:Object.keys(home.blocks).length,existingRecordsPreserved:true}));
    if(!apply)return;
    await mkdir('.data/backups',{recursive:true,mode:0o700});
    await writeFile(`.data/backups/before-homepage-cms-${Date.now()}.json`,JSON.stringify(row),{mode:0o600,flag:'wx'});
    const at=new Date().toISOString();
    for(const records of [home.blocks,home.templates,home.pages])for(const record of Object.values(records))record.history[0].at=at;
    store.blocks={...store.blocks,...home.blocks};store.templates={...store.templates,...home.templates};store.pages={...store.pages,...home.pages};
    const updated=await tx`update public.ice_documents set payload=${tx.json(store as unknown as postgres.JSONValue)},revision=revision+1 where namespace='workspace' and id='main' and revision=${row.revision} returning revision`;
    assert.equal(updated.length,1);
    await tx`set constraints all immediate`;
    const page=await tx`select status,published_revision,path from public.ice_pages where workspace_id='main' and id='homepage'`;
    assert.equal(page[0].status,'published');assert.equal(page[0].path,'/');assert.equal(page[0].published_revision,1);
    const blocks=await tx`select count(*)::integer as count from public.ice_blocks where workspace_id='main' and id in ${tx(Object.keys(home.blocks))} and status='published'`;
    assert.equal(blocks[0].count,5);
    const reread=await tx`select payload from public.ice_documents where namespace='workspace' and id='main'`;
    for(const collection of ['blocks','templates','pages'] as const)for(const [id,value]of Object.entries(row.payload[collection]))assert.deepEqual(reread[0].payload[collection][id],value,'Existing record unchanged');
    console.log('Verified published homepage, layout and five blocks; previous workspace records unchanged.');
  });
}catch(error){console.error('Homepage setup rolled back:',error instanceof assert.AssertionError?error.message:(error as {code?:string}).code||'verification failed');process.exitCode=1;}
finally{await db.end();}
