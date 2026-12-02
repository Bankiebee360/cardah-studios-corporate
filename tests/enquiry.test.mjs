import assert from 'node:assert/strict';
import {createHmac,randomUUID} from 'node:crypto';
import test from 'node:test';
import {appsScriptFixture} from './apps-script-fixture.mjs';
import worker from '../worker.js';
import {forwardProjectEnquiry} from '../cms-enquiry.mjs';

const payload={
 name:'Synthetic client',email:'enquiry@example.invalid',service:'Architecture',
 description:'We need plans for a home renovation.',location:'Lagos',
 'consult-date':'2099-12-03','consult-time':'14:30'
};

test('legacy Apps Script submission and approval still work',()=>{
 const app=appsScriptFixture();
 const result=app.submit({...payload,secret:app.sharedSecret});
 assert.match(result.reference,/^CS-\d{8}-[0-9A-F]{8}$/);
 assert.equal(app.rows.length,2);
 assert.equal(app.emails.length,2);
 assert.match(app.emails[0].body,/Requested time \(WAT\): 14:30/);
 app.processAppointments();
 assert.equal(app.calendar.length,0);
 app.rows[1][11]='APPROVED';
 app.processAppointments();
 app.processAppointments();
 assert.equal(app.calendar.length,1);
 assert.equal(app.calendar[0].starts.toISOString(),'2099-12-03T13:30:00.000Z');
 assert.equal(app.calendar[0].details.guests,payload.email);
 assert.equal(app.emails.length,4);
});

test('CRM retries reuse the sheet row and resume pending acknowledgement',()=>{
 const app=appsScriptFixture();
 app.rows[0][16]='Custom customer column';
 const crm_reference=randomUUID();
 const fields={...payload,crm_reference,secret:app.sharedSecret};
 app.failNextAcknowledgement();
 assert.equal(app.submit(fields).ok,false);
 assert.equal(app.emails.length,1);
 const firstRetry=app.submit({...fields,name:'SYNTHETIC CLIENT'});
 const secondRetry=app.submit(fields);
 assert.deepEqual(firstRetry,{ok:true,reference:`CS-${crm_reference.toUpperCase()}`});
 assert.deepEqual(secondRetry,firstRetry);
 assert.equal(app.rows.length,2);
 assert.equal(app.rows[0][16],'Custom customer column');
 assert.equal(app.rows[1][11],'REQUESTED');
 assert.equal(app.emails.length,2);
 assert.match(app.emails[1].body,/Hello Synthetic client,/);
 assert.equal(app.calendar.length,0);
 assert.equal(app.flushes,3);
});

test('invalid or unauthenticated CRM references cannot be inserted into Sheets',()=>{
 const app=appsScriptFixture();
 assert.equal(app.submit({...payload,crm_reference:randomUUID(),secret:'incorrect'}).ok,false);
 assert.equal(app.submit({...payload,crm_reference:'fake',secret:app.sharedSecret}).ok,false);
 assert.equal(app.rows.length,1);
 assert.equal(app.emails.length,0);
});

test('website Worker rejects cross-origin requests, streams only a bounded body and ignores the honeypot',async()=>{
 const send=(body,headers={})=>worker.fetch(new Request('https://review.example.invalid/api/enquiry',{
  method:'POST',body,headers,...(body instanceof ReadableStream?{duplex:'half'}:{})
 }),{});
 assert.equal((await send(JSON.stringify(payload),{Origin:'https://elsewhere.example.invalid'})).status,403);
 const large=new ReadableStream({start(controller){controller.enqueue(new Uint8Array(12001));controller.close();}});
 assert.equal((await send(large)).status,413);
 assert.equal((await send('null')).status,400);
 assert.deepEqual(await (await send(JSON.stringify({...payload,website:'synthetic spam'}))).json(),{ok:true,reference:'RECEIVED'});
});

test('the website Worker can still submit directly to Apps Script with CRM disabled',async(t)=>{
 const legacy='https://legacy.example.invalid/exec';
 const request=new Request('https://review.example.invalid/api/enquiry',{method:'POST',body:JSON.stringify({...payload,crm_reference:randomUUID()})});
 const stub=t.mock.method(globalThis,'fetch',async(address,options)=>{
  assert.equal(address,legacy);
  const fields=JSON.parse(options.body);
  assert.equal(fields.secret,'synthetic-secret');
  assert.equal(fields.name,payload.name);
  assert.equal('crm_reference' in fields,false);
  return Response.json({ok:true,reference:'CS-20261201-TESTONLY'});
 });
 const response=await worker.fetch(request,{GAS_WEBAPP_URL:legacy,CARDAH_SHARED_SECRET:'synthetic-secret'});
 assert.equal(response.status,200);
 assert.deepEqual(await response.json(),{ok:true,reference:'CS-20261201-TESTONLY'});
 assert.equal(stub.mock.callCount(),1);
});

test('a temporary CRM failure returns a retryable response before calling Apps Script',async(t)=>{
 const request=new Request('https://review.example.invalid/api/enquiry',{
  method:'POST',headers:{'Idempotency-Key':randomUUID()},body:JSON.stringify(payload)
 });
 const stub=t.mock.method(globalThis,'fetch',async(address)=>{
  assert.equal(address.href,'https://cms.example.invalid/api/v1/website-enquiries');
  return Response.json({error:'Unavailable'},{status:503});
 });
 const response=await worker.fetch(request,{
  GAS_WEBAPP_URL:'https://legacy.example.invalid/exec',CARDAH_SHARED_SECRET:'synthetic-secret',
  CMS_ENQUIRY_ENABLED:'true',CMS_URL:'https://cms.example.invalid',
  CMS_ENQUIRY_KEY_ID:randomUUID(),CMS_ENQUIRY_SECRET:'a'.repeat(64)
 });
 assert.equal(response.status,503);
 assert.equal(stub.mock.callCount(),1);
});

test('the signed CRM request rejects redirects before forwarding to Apps Script',async(t)=>{
 const request=new Request('https://review.example.invalid/api/enquiry',{
  method:'POST',headers:{'Idempotency-Key':randomUUID()},body:JSON.stringify(payload)
 });
 const stub=t.mock.method(globalThis,'fetch',async(_address,options)=>{
  assert.equal(options.redirect,'manual');
  return Response.redirect('https://other.example.invalid/',302);
 });
 const response=await worker.fetch(request,{
  GAS_WEBAPP_URL:'https://legacy.example.invalid/exec',CARDAH_SHARED_SECRET:'synthetic-secret',
  CMS_ENQUIRY_ENABLED:'true',CMS_URL:'https://cms.example.invalid',
  CMS_ENQUIRY_KEY_ID:randomUUID(),CMS_ENQUIRY_SECRET:'a'.repeat(64)
 });
 assert.equal(response.status,503);
 assert.equal(stub.mock.callCount(),1);
});

test('the review service binding receives the signed enquiry without a public fetch',async(t)=>{
 const externalFetch=t.mock.method(globalThis,'fetch',async()=>assert.fail('The review uses the CMS service binding'));
 const submissionId=randomUUID(),keyId=randomUUID(),secret='a'.repeat(64),reference=randomUUID();
 const result=await forwardProjectEnquiry(payload,{
  CMS_URL:'https://cms.example.invalid',CMS_ENQUIRY_KEY_ID:keyId,CMS_ENQUIRY_SECRET:secret,
  CMS_API:{async fetch(request){
   assert.equal(request.url,'https://cms.example.invalid/api/v1/website-enquiries');
   assert.equal(request.method,'POST');
   assert.equal(request.redirect,'manual');
   assert.equal(request.headers.get('X-Cardah-Key-Id'),keyId);
   assert.equal(request.headers.get('Idempotency-Key'),submissionId);
   assert.equal(request.headers.has('Origin'),false);
   const timestamp=request.headers.get('X-Cardah-Timestamp'),body=await request.text();
   assert.equal(JSON.parse(body).email,payload.email);
   assert.equal(request.headers.get('X-Cardah-Signature'),createHmac('sha256',Buffer.from(secret,'hex'))
    .update(`v1\n${timestamp}\n${submissionId}\n${body}`).digest('hex'));
   return Response.json({ok:true,reference},{status:201});
  }}
 },submissionId);
 assert.equal(result.status,201);
 assert.deepEqual(await result.json(),{ok:true,reference});
 assert.equal(externalFetch.mock.callCount(),0);
});

const reviewProperties={
 ENQUIRY_REVIEW_MODE:'true',ENQUIRY_REVIEW_RECIPIENT:payload.email,
 REVIEW_CALENDAR_ID:'review-calendar',REVIEW_SPREADSHEET_ID:'review-sheet'
};

test('Apps Script review sends only to the review inbox and schedules only on the review calendar',()=>{
 const app=appsScriptFixture(reviewProperties);
 const signed={secret:app.sharedSecret};
 assert.equal(app.submit({...signed,review_probe:true,review_recipient:'wrong@example.invalid'}).ok,false);
 assert.deepEqual(app.submit({...signed,review_probe:true,review_recipient:payload.email}),{ok:true,review_mode:true});
 assert.equal(app.submit({...payload,...signed}).ok,false);
 assert.equal(app.submit({...payload,...signed,email:'wrong@example.invalid',review_enquiry:true}).ok,false);
 assert.equal(app.rows.length,1);
 assert.equal(app.emails.length,0);
 assert.equal(app.submit({...payload,...signed,crm_reference:randomUUID(),review_enquiry:true}).ok,true);
 app.processAppointments();
 assert.equal(app.calendar.length,0);
 app.rows[1][11]='APPROVED';
 app.processAppointments();
 assert.equal(app.calendar.length,1);
 assert.equal(app.calendar[0].calendarId,'review-calendar');
 assert.equal(app.calendar[0].details.guests,payload.email);
 assert.equal(app.emails.length,4);
 assert.ok(app.emails.every(mail=>mail.to===payload.email));
 assert.ok(app.openedSheets.every(id=>id==='review-sheet'));
});

test('Apps Script refuses review mode with a default calendar or the production sheet',()=>{
 const unsafeConfigurations=[
  {...reviewProperties,REVIEW_CALENDAR_ID:'primary-calendar'},
  {...reviewProperties,REVIEW_SPREADSHEET_ID:'fixture-sheet'}
 ];
 for(const properties of unsafeConfigurations){
  const app=appsScriptFixture(properties);
  const probe=app.submit({secret:app.sharedSecret,review_probe:true,review_recipient:payload.email});
  assert.equal(probe.ok,false);
  assert.equal(app.openedSheets.length,0);
  assert.equal(app.emails.length,0);
 }
 const prod=appsScriptFixture();
 assert.equal(prod.submit({...payload,secret:prod.sharedSecret,review_enquiry:true}).ok,false);
 assert.equal(prod.emails.length,0);
});

test('a review Worker rejects other recipients and stops before CMS when Apps Script is in legacy mode',async(t)=>{
 const legacy='https://legacy.example.invalid/exec';
 const env={
  GAS_WEBAPP_URL:legacy,CARDAH_SHARED_SECRET:'synthetic-secret',
  CMS_ENQUIRY_ENABLED:'true',ENQUIRY_REVIEW_MODE:'true',ENQUIRY_REVIEW_RECIPIENT:payload.email
 };
 const send=email=>worker.fetch(new Request('https://review.example.invalid/api/enquiry',{
  method:'POST',headers:{'Idempotency-Key':randomUUID()},body:JSON.stringify({...payload,email})
 }),env);
 const stub=t.mock.method(globalThis,'fetch',async(address,options)=>{
  assert.equal(address,legacy);
  assert.deepEqual(JSON.parse(options.body),{
   secret:'synthetic-secret',review_probe:true,review_recipient:payload.email
  });
  return Response.json({ok:false,error:'Invalid fields'});
 });
 assert.equal((await send('wrong@example.invalid')).status,400);
 assert.equal(stub.mock.callCount(),0);
 assert.equal((await send(payload.email)).status,503);
 assert.equal(stub.mock.callCount(),1);
});
