import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac,randomUUID} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {parseAnalyticsPayload,safeRecoveryPath,refreshRecommendation,type AnalyticsPayload,type AnalyticsRow} from '../src/lib/content-analytics/model';
import {signContentStamp,readContentStamp} from '../src/lib/content-analytics/stamp';
import {recoveryAnalyticsIdentity} from '../src/lib/content-analytics/recovery-identity';
import {recoveryAnalyticsScript} from '../src/lib/content-analytics/recovery-client';
import {recoveryDocument} from '../src/lib/recovery-html';
import {defaultRecovery} from '../src/lib/blocks/recovery';

const revision='a'.repeat(64),secret='synthetic-unit-recovery-secret';
function environment(t:{after:(fn:()=>void)=>void}){
  const before={ICE_ANALYTICS_RATE_SECRET:process.env.ICE_ANALYTICS_RATE_SECRET,ICE_STORAGE_SCOPE:process.env.ICE_STORAGE_SCOPE,ICE_DEPLOYMENT_ENV:process.env.ICE_DEPLOYMENT_ENV};
  Object.assign(process.env,{ICE_ANALYTICS_RATE_SECRET:secret,ICE_STORAGE_SCOPE:'qa-recovery-unit-',ICE_DEPLOYMENT_ENV:'qa'});
  t.after(()=>{for(const [key,value] of Object.entries(before))if(value===undefined)delete process.env[key];else process.env[key]=value;});
}
const event=(path='/old-advice.html/'):AnalyticsPayload=>({eventId:randomUUID(),navigationId:randomUUID(),eventName:'content_view',visitorId:randomUUID(),sessionId:randomUUID(),path,consentVersion:'1'});
test('signed recovery views retain exact bounded requested paths and use existing view/report schema',t=>{
  environment(t);const payload=event('/Old-Advice.html/');payload.contentStamp=signContentStamp(payload.path,revision,'not-found');
  assert.deepEqual(parseAnalyticsPayload(payload),payload);
  const identity=recoveryAnalyticsIdentity(payload);assert.ok(identity);assert.equal(identity.path,payload.path);assert.equal(identity.family,'not-found');assert.equal(identity.revision,revision);assert.match(identity.contentId,/^not-found:[a-f0-9]{64}$/);
  assert.equal(recoveryAnalyticsIdentity({...payload,eventId:randomUUID()})!.contentId,identity.contentId);
  assert.notEqual(recoveryAnalyticsIdentity({...event('/other'),contentStamp:signContentStamp('/other',revision,'not-found')})!.contentId,identity.contentId);
});
test('recovery identity rejects unsigned, tampered, wrong-purpose and cross-path/scope receipts',t=>{
  environment(t);const payload=event();payload.contentStamp=signContentStamp(payload.path,revision,'not-found');
  assert.equal(recoveryAnalyticsIdentity({...payload,contentStamp:undefined}),null);
  assert.equal(recoveryAnalyticsIdentity({...payload,contentStamp:payload.contentStamp+'0'}),null);
  assert.equal(recoveryAnalyticsIdentity({...payload,path:'/other.html/'}),null);
  assert.equal(recoveryAnalyticsIdentity({...payload,contentStamp:signContentStamp(payload.path,revision)}),null);
  for(const extra of [{eventName:'quote_started' as const},{targetPath:'/services'},{sourcePath:'/blog'}])assert.equal(recoveryAnalyticsIdentity({...payload,...extra}),null);
  process.env.ICE_STORAGE_SCOPE='other-scope';assert.equal(recoveryAnalyticsIdentity(payload),null);
});
test('recovery receipts expire and cannot promote unknown purposes; published stamps remain compatible',t=>{
  environment(t);const path='/old-advice';const normal=signContentStamp(path,revision)!;assert.equal(readContentStamp(normal,path)?.kind,undefined);
  const encoded=Buffer.from(JSON.stringify({path,revision,scope:'qa-recovery-unit-',environment:'qa',issued:Date.now()-86400001,kind:'not-found'})).toString('base64url');
  const expired=encoded+'.'+createHmac('sha256',secret).update(encoded).digest('hex');assert.equal(readContentStamp(expired,path),null);
  const unknown=Buffer.from(JSON.stringify({path,revision,scope:'qa-recovery-unit-',environment:'qa',issued:Date.now(),kind:'anything-else'})).toString('base64url');assert.equal(readContentStamp(unknown+'.'+createHmac('sha256',secret).update(unknown).digest('hex'),path),null);
});
test('recovery paths exclude query strings, private paths, encoded IDs, dotfiles and traversal',()=>{
  for(const path of ['/old.html/','/Missing-PDF.pdf','/blog/old_article'])assert.ok(safeRecoveryPath(path));
  for(const path of ['/admin/private','/api/private','/_next/private','/.env','/a/../b','/x?email=private@example.org','/x#contact','/person%40example.org','https://example.org/x','//example.org/x']){
    assert.equal(safeRecoveryPath(path),false,path);
    assert.throws(()=>parseAnalyticsPayload({...event(path),contentStamp:'opaque'}),/Invalid/);
  }
  assert.throws(()=>parseAnalyticsPayload(event('/old.html')),/Invalid/);
  assert.throws(()=>parseAnalyticsPayload({...event('/old-advice'),email:'private@example.org'}),/Unexpected/);
});

function browserFixture(options:{cookie?:string;choice?:unknown;storageThrows?:boolean}={}){
  const jar=new Map((options.cookie??'ice_analytics_consent=1').split(';').filter(Boolean).map(value=>value.trim().split('=') as [string,string]));
  const writes:string[]=[],requests:{url:string;body:AnalyticsPayload}[]=[],keys:string[]=[];
  const script={dataset:{recoveryPath:'/old-advice.html/',contentStamp:'synthetic-receipt'} as Record<string,string>};
  const document={currentScript:script,get cookie(){return [...jar].map(pair=>pair.join('=')).join('; ');},set cookie(value:string){writes.push(value);const [key,entry]=value.split(';')[0].split('=');jar.set(key,entry);}};
  const context={document,localStorage:{getItem:(key:string)=>{keys.push(key);if(options.storageThrows)throw new Error('storage denied');return JSON.stringify(options.choice===undefined?{value:'yes',expires:Date.now()+60000}:options.choice);}},crypto:{randomUUID},location:{protocol:'https:',search:'?email=private@example.org',hash:'#contact'},fetch:(url:string,init:RequestInit)=>{requests.push({url,body:JSON.parse(init.body as string)});return Promise.resolve({});}};
  return {run:()=>runInNewContext(recoveryAnalyticsScript,context),writes,requests,keys};
}
test('standalone client obeys existing consent expiry/staff gates without creating identifiers',()=>{
  for(const options of [{cookie:''},{cookie:'ice_analytics_consent=1; ice_staff=synthetic'},{choice:{value:'no',expires:Date.now()+60000}},{choice:{value:'yes',expires:0}},{choice:null},{storageThrows:true}]){
    const browser=browserFixture(options);browser.run();assert.equal(browser.requests.length,0);assert.equal(browser.writes.length,0);
  }
});
test('consented standalone client reuses browser IDs, sends no query/hash and runs once per document',()=>{
  const visitor=randomUUID(),session=randomUUID();const browser=browserFixture({cookie:`ice_analytics_consent=1; ice_analytics_visitor=${visitor}; ice_analytics_session=${session}`});
  browser.run();browser.run();assert.equal(browser.requests.length,1);const request=browser.requests[0];assert.equal(request.url,'/api/content-analytics');assert.equal(request.body.path,'/old-advice.html/');assert.equal(request.body.visitorId,visitor);assert.equal(request.body.sessionId,session);assert.equal(request.body.eventName,'content_view');assert.equal(request.body.contentStamp,'synthetic-receipt');assert.ok(!JSON.stringify(request).includes('private@example.org'));assert.deepEqual(browser.keys,['ice-analytics-choice-v1']);assert.ok(browser.writes.every(value=>value.includes('; Secure')));
});
test('recovery script is absent by default and from search results/private previews',()=>{
  assert.ok(!recoveryDocument(defaultRecovery,[]).includes('data-content-stamp'));
  const analytics={path:'/old-advice/',stamp:'synthetic-receipt'};
  assert.ok(recoveryDocument(defaultRecovery,[],undefined,analytics).includes('data-recovery-path="/old-advice/"'));
  assert.ok(!recoveryDocument(defaultRecovery,[],'private search',analytics).includes('data-content-stamp'));
});
test('missing-address reporting recommends link recovery rather than rewriting content',()=>{
  const row={family:'not-found',views:100,cta_views:0} as AnalyticsRow;
  assert.match(refreshRecommendation(row),/missing address/);
});
