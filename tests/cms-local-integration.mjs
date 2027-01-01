import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import worker from '../worker.js';
const cmsRoot=process.env.CMS_ROOT;
assert.ok(cmsRoot,'Set CMS_ROOT to the cardah-cms-phase1 directory');
const {receiveWebsiteEnquiry,manageEnquiryKey,enquiryNotifications,readEnquiryNotification}=await import(pathToFileURL(resolve(cmsRoot,'apps/api/src/website-enquiries.ts')));
const db=new DatabaseSync(':memory:');
for(const f of ['0001_init','0002_crm','0003_quotations','0004_onboarding','0006_communications','0016_website_enquiries'])db.exec(readFileSync(resolve(cmsRoot,'migrations',f+'.sql'),'utf8'));
for(const id of ['a','b']){
 db.prepare('INSERT INTO organizations(id,name,slug) VALUES(?,?,?)').run(id,'Disposable '+id,id);
 db.prepare('INSERT INTO users(id,email,password_hash) VALUES(?,?,?)').run(id,id+'@example.invalid','fake');
 db.prepare("INSERT INTO memberships VALUES(?,?,'owner')").run(id,id);
 db.prepare('INSERT INTO sites(id,organization_id,name,slug) VALUES(?,?,?,?)').run(id,id,'Test Site',id);
}
function prepare(sql){return {bind(...args){const stmt=db.prepare(sql);return {
 async first(){return stmt.get(...args)??null},
 async all(){return {results:stmt.all(...args)}},
 async run(){return {meta:{changes:Number(stmt.run(...args).changes)}}},
 exec(){return /^\s*SELECT/i.test(sql)?{results:stmt.all(...args)}:{meta:{changes:Number(stmt.run(...args).changes)},results:[]}}
}}}}
const D1={prepare,async batch(stmts){db.exec('BEGIN');try{const result=stmts.map(s=>s.exec());db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}}};
const cmsEnv={DB:D1,WEBSITE_ENQUIRY_MASTER_KEY:'d'.repeat(64)};
const respond=(data,status=200,headers)=>Response.json(data,{status,headers});
const issued=await manageEnquiryKey(new Request('https://local.invalid',{method:'POST'}),cmsEnv,{orgId:'a',userId:'a'},'a',respond);
assert.equal(issued.status,201);const key=await issued.json();
const env={ENQUIRY_DESTINATION:'cms-preview',CMS_URL:'https://cardah-cms-dashboard-preview.boluafolabi360.workers.dev',CMS_ENQUIRY_KEY_ID:key.key_id,CMS_ENQUIRY_SECRET:key.secret,CMS_API:{fetch:req=>receiveWebsiteEnquiry(req,cmsEnv,respond)}};
const payload={name:'DISPOSABLE SPRINT TEST',email:'sprint-local@example.invalid',service:'Architectural Design',description:'Local simulated project enquiry.',location:'Lagos'};
const id=randomUUID();
const send=(body=payload,rid=id)=>worker.fetch(new Request('https://review.invalid/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':rid},body:JSON.stringify(body)}),env);
const first=await send();assert.equal(first.status,200);const ref=(await first.json()).reference;
for(const rid of [id,randomUUID()]){const retry=await send(payload,rid);assert.equal(retry.status,200);assert.equal((await retry.json()).reference,ref)}
assert.equal((await send({...payload,description:'Different synthetic project enquiry.'})).status,409);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM crm_leads').get().n,1);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM crm_messages').get().n,1);
assert.equal(db.prepare('SELECT status FROM crm_messages').get().status,'draft');
assert.equal(db.prepare('SELECT organization_id FROM crm_leads').get().organization_id,'a');
const a=await (await enquiryNotifications(cmsEnv,'a','a',respond)).json();
const b=await (await enquiryNotifications(cmsEnv,'b','b',respond)).json();
assert.equal(a.notifications.length,1);assert.equal(b.notifications.length,0);
const lead=a.notifications[0].lead_id;
assert.equal((await readEnquiryNotification(cmsEnv,'b','b',lead,respond)).status,404);
assert.equal((await readEnquiryNotification(cmsEnv,'a','a',lead,respond)).status,200);
assert.equal((await (await enquiryNotifications(cmsEnv,'a','a',respond)).json()).notifications.length,0);
console.log('PASS: actual CMS enquiry handler + corporate worker + isolated SQLite D1 adapter: one lead, one draft, one unread notification, retry and fingerprint deduplication, changed payload conflict, tenant isolation and read scope.');
