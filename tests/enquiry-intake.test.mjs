import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac,randomUUID} from 'node:crypto';
import worker from '../worker.js';
const data={name:'DISPOSABLE SPRINT TEST',email:'sprint-test@example.invalid',service:'Architectural Design',description:'A synthetic renovation enquiry.',location:'Lagos'};
const secret='a'.repeat(64),key=randomUUID(),ref=randomUUID(),id=randomUUID();
const send=(env,fields=data,headers={},raw)=>worker.fetch(new Request('https://review.example.invalid/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:raw??JSON.stringify(fields),...(raw instanceof ReadableStream?{duplex:'half'}:{})}),env);
const config=extra=>({ENQUIRY_DESTINATION:'cms-preview',CMS_URL:'https://cardah-cms-dashboard-preview.boluafolabi360.workers.dev',CMS_ENQUIRY_KEY_ID:key,CMS_ENQUIRY_SECRET:secret,...extra});
test('reject malformed, oversized, cross-site, spam and real recipients before forwarding',async()=>{
 const env=config({CMS_API:{fetch(){assert.fail('unexpected forward')}}});
 for(const [fields,headers,status] of [[null,{},400],[{...data,name:{}},{},400],[{...data,email:'client@example.com'},{},400],[{...data,description:'https://a.invalid https://b.invalid www.c.invalid'},{},400],[{...data,'consult-date':'2099-02-31'},{},400],[data,{Origin:'https://other.invalid'},403],[data,{'Content-Type':'text/plain'},415],[data,{'Sec-Fetch-Site':'cross-site'},403],[data,{},400]])assert.equal((await send(env,fields,headers)).status,status);
 assert.equal((await send(env,data,{},new ReadableStream({start(c){c.enqueue(new Uint8Array(12001));c.close()}}))).status,413);
 assert.equal((await (await send(env,{...data,website:'bot'})).json()).reference,'RECEIVED');
});
test('signed preview requests reuse id and return same reference, no legacy fallback',async t=>{
 const external=t.mock.method(globalThis,'fetch',async()=>assert.fail('external call'));
 const seen=new Map();
 const env=config({GAS_WEBAPP_URL:'https://legacy.invalid',CMS_API:{async fetch(req){
  const raw=await req.text(),ts=req.headers.get('X-Cardah-Timestamp'),rid=req.headers.get('Idempotency-Key');
  assert.equal(req.headers.get('X-Cardah-Key-Id'),key);
  assert.equal(rid,id);
  assert.equal(req.headers.get('X-Cardah-Signature'),createHmac('sha256',Buffer.from(secret,'hex')).update('v1\n'+ts+'\n'+rid+'\n'+raw).digest('hex'));
  const body=JSON.parse(raw);assert.equal(body.email,data.email);assert.equal('organization_id' in body,false);assert.match(body.message,/Location: Lagos/);
  const prior=seen.get(rid);
  if(prior&&prior!==raw)return Response.json({error:'conflict'},{status:409});
  seen.set(rid,raw);return Response.json({ok:true,reference:ref},{status:prior?200:201});
 }}});
 const headers={'Idempotency-Key':id};
 const first=await send(env,{...data,organization_id:'forged'},headers),retry=await send(env,data,headers);
 assert.deepEqual(await first.json(),{ok:true,reference:'CS-'+ref.toUpperCase(),acknowledgement:'manual'});
 assert.deepEqual(await retry.json(),{ok:true,reference:'CS-'+ref.toUpperCase(),acknowledgement:'manual'});
 assert.equal((await send(env,{...data,description:'Changed synthetic enquiry.'},headers)).status,409);
 assert.equal(seen.size,1);assert.equal(external.mock.callCount(),0);
});
test('fail closed on CMS errors, missing preview binding and rate limits',async t=>{
 const external=t.mock.method(globalThis,'fetch',async()=>assert.fail('fallback'));
 for(const [upstream,expected] of [[401,503],[503,503],[400,400],[429,429],[302,503]]){
  const response=await send(config({CMS_API:{fetch:async()=>new Response('{}',{status:upstream,headers:{'Retry-After':'12'}})}}),data,{'Idempotency-Key':id});
  assert.equal(response.status,expected);if(expected===429)assert.equal(response.headers.get('Retry-After'),'12');
 }
 assert.equal((await send(config({}),data,{'Idempotency-Key':id})).status,503);
 assert.equal(external.mock.callCount(),0);
});
test('legacy default preserves original delivery using known fields (stubbed)',async t=>{
 const stub=t.mock.method(globalThis,'fetch',async(url,opts)=>{assert.equal(url,'https://legacy.invalid');const b=JSON.parse(opts.body);assert.equal(b.secret,'test-only');assert.equal(b.email,data.email);assert.equal('organization_id' in b,false);return Response.json({ok:true,reference:'CS-TEST'});});
 assert.equal((await send({GAS_WEBAPP_URL:'https://legacy.invalid',CARDAH_SHARED_SECRET:'test-only'},{...data,organization_id:'forged'})).status,200);
 assert.equal(stub.mock.callCount(),1);
});
