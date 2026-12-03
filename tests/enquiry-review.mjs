import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {randomBytes, randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {mkdtemp, rm, writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright';
import {appsScriptFixture} from './apps-script-fixture.mjs';

const website=fileURLToPath(new URL('..',import.meta.url));
const cms=process.env.CARDAH_CMS_DIR;
if(!cms)throw Error('Set CARDAH_CMS_DIR to the cardah-cms-phase1 directory with dependencies installed.');
const cmsDir=resolve(cms);
const wrangler=join(website,'node_modules/wrangler/bin/wrangler.js');
const vite=join(cmsDir,'node_modules/vite/bin/vite.js');
const temp=await mkdtemp(join(tmpdir(),'cardah-enquiry-review-'));
const running=[];
const host='127.0.0.1';
const url=port=>'http://'+host+':'+port;
const apiPort=8793, dashboardPort=5181, websitePort=5182;
const dashboardUrl=url(dashboardPort);
const siteUrl=url(websitePort);
const enquiryUrl=siteUrl+'/api/enquiry';
const cmsUrl=url(apiPort);
const apiUrl=cmsUrl+'/api/v1';
const env={
 ...process.env,
 XDG_CONFIG_HOME:join(temp,'config'),
 XDG_CACHE_HOME:join(temp,'cache'),
 WRANGLER_SEND_METRICS:'false',
 VITE_API_URL:cmsUrl
};

function start(script,args,cwd=temp){
 const child=spawn(process.execPath,[script,...args],{cwd,env});
 const task={child,output:'',done:once(child,'exit')};
 running.push(task);
 for (const stream of [child.stdout,child.stderr]) {
  stream.on('data',chunk=>{task.output=(task.output+chunk.toString()).slice(-15000)});
 }
 return task;
}
async function ready(address,task){
 for(let t=0;t<80;t++){
  if(task.child.exitCode!==null)throw Error('Local service exited\n'+task.output);
  try{if((await fetch(address,{signal:AbortSignal.timeout(1000)})).ok)return;}
  catch{}
  await delay(500);
 }
 throw Error('Timed out waiting for '+address+'\n'+task.output);
}
async function call(path,{method='GET',data,status=200,cookie,organization}={}){
 const response=await fetch(apiUrl+path,{method,
  headers:{Origin:dashboardUrl,...(data?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{}),...(organization?{'X-Organization-Id':organization}:{})},
  body:data?JSON.stringify(data):undefined
 });
 const body=await response.json();
 assert.equal(response.status,status,method+' '+path+' '+JSON.stringify(body));
 return {body,cookie:response.headers.get('set-cookie')?.split(';')[0]};
}

const reviewRecipient='website@example.invalid';
const apps=appsScriptFixture({
 ENQUIRY_REVIEW_MODE:'true',ENQUIRY_REVIEW_RECIPIENT:reviewRecipient,
 REVIEW_CALENDAR_ID:'review-calendar',REVIEW_SPREADSHEET_ID:'review-sheet'
});
const fakeGoogle=createServer(async(req,res)=>{
 try{
  assert.equal(req.method,'POST');
  assert.equal(req.url,'/exec');
  let data='';
  for await(const chunk of req)data+=chunk;
  res.writeHead(200,{'Content-Type':'application/json'});
  res.end(JSON.stringify(apps.submit(JSON.parse(data))));
 }catch{
  res.destroy();
 }
});

let browser;
try {
 fakeGoogle.listen(0,host);
 await once(fakeGoogle,'listening');
 const scriptURL=url(fakeGoogle.address().port)+'/exec';
 const cmsConfig=join(temp,'cms.jsonc');
 await writeFile(cmsConfig,JSON.stringify({
  name:'cardah-cms-enquiry-review',
  main:join(cmsDir,'apps/api/src/index.ts'),
  compatibility_date:'2025-03-01',
  vars:{APP_ORIGIN:dashboardUrl,ALLOW_REGISTRATION:'true',COOKIE_SECURE:'false',GMAIL_ENABLED:'false',CALENDAR_ENABLED:'false'},
  d1_databases:[{
   binding:'DB',database_name:'enquiry-review',database_id:randomUUID(),
   migrations_dir:join(cmsDir,'migrations')
  }]
 }));
 const persist=join(temp,'d1');
 const migration=start(wrangler,['d1','migrations','apply','enquiry-review','--local','--config',cmsConfig,'--persist-to',persist]);
 assert.equal((await migration.done)[0],0,migration.output);
 const api=start(wrangler,['dev','--local','--config',cmsConfig,'--persist-to',persist,'--ip',host,'--port',String(apiPort),'--inspector-port','9241',
  '--var','AUTH_PASSWORD_PEPPER:'+randomBytes(32).toString('hex'),
  '--var','WEBSITE_ENQUIRY_MASTER_KEY:'+randomBytes(32).toString('hex')]);
 await ready(apiUrl+'/health',api);
 const userEmail='owner@example.invalid';
 const password=randomBytes(24).toString('hex');
 const {body:{organizationId}}=await call('/auth/register',{method:'POST',status:201,
  data:{email:userEmail,password,organizationName:'Synthetic review',organizationSlug:'synthetic-review'}});
 const {cookie}=await call('/auth/login',{method:'POST',data:{email:userEmail,password}});
 const session={cookie,organization:organizationId};
 const {body:site}=await call('/sites',{...session,method:'POST',status:201,data:{name:'Corporate website review',slug:'corporate-review'}});
 const {body:key}=await call('/sites/'+site.id+'/enquiry-key',{...session,method:'POST',status:201,data:{}});

 const siteConfig=join(temp,'website.jsonc');
 await writeFile(siteConfig,JSON.stringify({
  name:'cardah-website-enquiry-review',
  main:join(website,'worker.js'),
  compatibility_date:'2026-11-01',
  assets:{directory:join(website,'public'),binding:'ASSETS',run_worker_first:['/api/*']},
  vars:{GAS_WEBAPP_URL:scriptURL,CMS_ENQUIRY_ENABLED:'true',CMS_URL:cmsUrl,ENQUIRY_REVIEW_MODE:'true',ENQUIRY_REVIEW_RECIPIENT:reviewRecipient}
 }));
 const siteServer=start(wrangler,['dev','--local','--config',siteConfig,'--ip',host,'--port',String(websitePort),'--inspector-port','9242',
  '--var','CARDAH_SHARED_SECRET:'+apps.sharedSecret,'--var','CMS_ENQUIRY_KEY_ID:'+key.key_id,'--var','CMS_ENQUIRY_SECRET:'+key.secret]);
 const dashboard=start(vite,['--host',host,'--port',String(dashboardPort),'--strictPort'],join(cmsDir,'apps/dashboard'));
 await Promise.all([ready(siteUrl+'/start-project.html',siteServer),ready(dashboardUrl,dashboard)]);

 browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
 const context=await browser.newContext();
 await context.route('**/*',route=>new URL(route.request().url()).hostname===host?route.continue():route.abort());
 const page=await context.newPage();
 const requests=[];
 page.on('request',request=>{
  if(request.url()===enquiryUrl)requests.push({
   body:request.postData(),
   id:request.headers()['idempotency-key']
  });
 });
 await page.goto(siteUrl+'/start-project.html');
 const name='Synthetic Website Review';
 const email=reviewRecipient;
 const description='Planning a renovation and a review of the existing drawings.';
 const service='Architectural Design';
 await page.locator(`input[name="service"][value="${service}"]`).check();
 await page.locator('#name').fill(name);
 await page.locator('#email').fill(email);
 await page.locator('#description').fill(description);
 await page.locator('#location').fill('Lagos');
 await page.locator('#consult-date').fill('2099-12-03');
 await page.locator('#consult-time').fill('14:30');

 // Simulate an interruption after the CRM and sheet have saved, before the acknowledgement completes.
 apps.failNextAcknowledgement();
 const submit=page.locator('#start-form button[type=submit]');
 const submitResponse=()=>Promise.all([page.waitForResponse(r=>r.url()===enquiryUrl),submit.click()]).then(([response])=>response);
 assert.equal((await submitResponse()).status(),502);
 await page.locator('#submission-status').getByText(/Unable to record the enquiry/).waitFor();
 assert.equal(apps.rows.length,2);
 assert.equal(apps.emails.length,1);
 const successful=await submitResponse();
 assert.equal(successful.status(),200);
 const {reference}=await successful.json();
 await page.locator('#submission-status').getByText(/Enquiry received/).waitFor();
 assert.equal(requests.length,2);
 assert.equal(requests[0].id,requests[1].id);
 assert.equal(requests[0].body,requests[1].body);
 assert.ok(!requests[0].body.includes(key.secret));

 // A second ID with matching contents must still refer to the same CRM and Sheets records.
 const replay=await fetch(enquiryUrl,{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':randomUUID()},body:requests[1].body});
 assert.equal(replay.status,200);
 assert.deepEqual(await replay.json(),{ok:true,reference});
 assert.equal(apps.rows.length,2);
 assert.deepEqual(apps.emails.map(mail=>mail.subject),['New project enquiry | '+reference,'We received your enquiry | '+reference]);
 assert.equal(apps.calendar.length,0);
 assert.equal(apps.rows[1][11],'REQUESTED');
 assert.ok(apps.openedSheets.length>0);
 assert.ok(apps.openedSheets.every(id=>id==='review-sheet'));
 assert.ok(apps.emails.every(mail=>mail.to===reviewRecipient));
 assert.ok(apps.requestBodies.filter(request=>request.review_probe).every(probe=>!probe.name&&!probe.email&&!probe.description));

 const [leadResponse,messageResponse,notificationResponse]=await Promise.all([
  call('/leads',session),call('/messages',session),call('/website-enquiry-notifications',session)
 ]);
 const [lead]=leadResponse.body.leads;
 const [message]=messageResponse.body.messages;
 const [notification]=notificationResponse.body.notifications;
 assert.equal(leadResponse.body.leads.length,1);
 assert.equal(messageResponse.body.messages.length,1);
 assert.equal(notificationResponse.body.notifications.length,1);
 assert.equal(lead.name,name);
 assert.equal(lead.service,service);
 assert.match(lead.notes,/Requested consultation time \(WAT\): 14:30/);
 const nextWeekday=new Date(notification.received_at+3_600_000);
 do{nextWeekday.setUTCDate(nextWeekday.getUTCDate()+1);}while([0,6].includes(nextWeekday.getUTCDay()));
 assert.equal(lead.follow_up,nextWeekday.toISOString().slice(0,10));
 assert.equal(notification.lead_id,lead.id);
 assert.equal(notification.message_id,message.id);
 assert.equal(reference,'CS-'+lead.id.toUpperCase());
 assert.equal(message.lead_id,lead.id);
 assert.equal(message.recipient,email);
 assert.equal(message.status,'draft');
 assert.equal(message.approved_by,null);
 assert.equal(message.gmail_status,null);

 await context.addCookies([{name:'cms_session',value:cookie.split('=')[1],url:dashboardUrl}]);
 await page.goto(dashboardUrl);
 const notices=page.getByRole('region',{name:'New website enquiries'});
 await notices.getByRole('button',{name:'New website enquiries (1)',exact:true}).click();
 await notices.getByText(name,{exact:true}).waitFor();
 await notices.getByRole('button',{name:'View lead'}).click();
 await page.locator('.crm article').getByText('Follow-up: '+lead.follow_up,{exact:true}).waitFor();
 await notices.getByRole('button',{name:'New website enquiries (1)',exact:true}).click();
 await notices.getByRole('button',{name:'View draft'}).click();
 const draft=page.locator('.communication-record').filter({hasText:'Your website enquiry'});
 await draft.getByText(email+' · email · draft',{exact:true}).waitFor();
 await draft.getByRole('button',{name:'Approve draft',exact:true}).waitFor();

 console.log('Review passed: corporate form retry, a single Sheets row, acknowledgement recovery, one CRM lead, Lagos follow-up, notification, and draft awaiting approval.');
} catch(e) {
 for(const task of running){
  if(task.child.exitCode!==0)process.stderr.write(task.output+'\n');
 }
 throw e;
} finally {
 if(browser)await browser.close();
 await new Promise(resolve=>fakeGoogle.close(resolve));
 await Promise.all(running.map(task=>{if(task.child.exitCode===null)task.child.kill();return task.done;}));
 await rm(temp,{recursive:true,force:true});
}
