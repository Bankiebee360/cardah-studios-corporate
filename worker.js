import {forwardProjectEnquiry} from './cms-enquiry.mjs';

const maxBody = 12000;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname!=='/api/enquiry')return env.ASSETS.fetch(request);
  if(request.method!=='POST')return error('Method not allowed',405,{Allow:'POST'});
  if((request.headers.get('Origin')&&request.headers.get('Origin')!==url.origin)||request.headers.get('Sec-Fetch-Site')==='cross-site')return error('Origin not allowed',403);

  if(request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json'||(request.headers.has('Content-Encoding')&&request.headers.get('Content-Encoding')!=='identity'))return error('Use uncompressed application/json',415);
  const {status,fields}=await readEnquiry(request);
  if(status===413)return error('Submission too large',413);
  if(!fields)return error('Invalid request',400);
  if(fields.website)return json({ok:true,reference:'RECEIVED'});
  if(!fields.name||fields.name.length>80||!/^\S+@\S+\.\S+$/.test(fields.email)||fields.email.length>130||
     fields.description.length<15||fields.description.length>2500||!fields.service)return error('Please complete the required fields.',400);

  if((fields.description.match(/(?:https?:\/\/|www\.)/gi)?.length??0)>2)return error('Please remove excess links.',400);
  const mode=env.ENQUIRY_DESTINATION??'legacy';
  if(mode==='cms-preview'){
   // Hosted review must use the isolated API and only accept disposable records.
   if(!env.CMS_API||env.CMS_URL!=='https://cardah-cms-dashboard-preview.boluafolabi360.workers.dev')return error('Preview configuration unavailable.',503);
   if(!/^sprint-[a-z0-9-]+@example\.invalid$/.test(fields.email)||!fields.name.startsWith('DISPOSABLE SPRINT TEST'))return error('Preview accepts disposable test records only.',400);
   const submissionId=request.headers.get('Idempotency-Key')??'';
   if(!uuid.test(submissionId))return error('Refresh the form before submitting your enquiry.',400);
   try{
    const cms=await forwardProjectEnquiry(fields,env,submissionId);
    if(cms.status===400||cms.status===202)return error('Please check your contact details and project description.',400);
    if(cms.status===409)return error('This submission reference is already in use. Refresh the form before trying again.',409);
    if(cms.status===429){
     const retry=cms.headers.get('Retry-After')??'';
     return error('Too many enquiries. Please wait and try again.',429,/^\d+$/.test(retry)?{'Retry-After':retry}:{});
    }
    if(cms.status!==200&&cms.status!==201)return error('The enquiry service is temporarily unavailable. Please try again.',503);
    const result=await cms.json();
    if(result.ok!==true||typeof result.reference!=='string'||!uuid.test(result.reference))return error('The enquiry service is temporarily unavailable. Please try again.',503);
    return json({ok:true,reference:'CS-'+result.reference.toUpperCase(),acknowledgement:'manual'});
   }catch{
    return error('The enquiry service is temporarily unavailable. Please try again.',503);
   }
  }

  if(mode!=='legacy'||env.ENQUIRY_REVIEW_MODE==='true')return error('Enquiry service unavailable.',503);
  if(!env.GAS_WEBAPP_URL||!env.CARDAH_SHARED_SECRET)return error('Enquiry service has not been activated yet.',503);
  const payload={...fields,secret:env.CARDAH_SHARED_SECRET};
  try{
   const {response,result}=await postToAppsScript(env,payload);
   if(!response.ok||result.ok!==true||typeof result.reference!=='string'){
    return error('Unable to record the enquiry. Please try again.',502);
   }
   return json({ok:true,reference:result.reference});
  }catch{
   return error('The enquiry service is temporarily unavailable. Please try again.',502);
  }
 }
};

async function postToAppsScript(env,payload){
 const response=await fetch(env.GAS_WEBAPP_URL,{
  method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),
  redirect:'follow',signal:AbortSignal.timeout(20000)
 });
 return {response,result:await response.json()};
}

async function readEnquiry(request){
 if(Number(request.headers.get('Content-Length'))>maxBody)return {status:413};
 const reader=request.body?.getReader();
 if(!reader)return {status:400};
 const bytes=new Uint8Array(maxBody);
 let length=0;
 try{
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   if(length+value.byteLength>maxBody){
    await reader.cancel();
    return {status:413};
   }
   bytes.set(value,length);
   length+=value.byteLength;
  }
  const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,length)));
  if(!data||typeof data!=='object'||Array.isArray(data))return {status:400};
  const limits={name:80,email:130,phone:80,service:100,description:2500,location:100,timeline:80,budget:80,'consult-date':10,'consult-time':5,website:200};
  const fields=Object.fromEntries(Object.keys(limits).map(k=>[k,'']));
  for(const [k,v] of Object.entries(data)){
   if(!Object.hasOwn(limits,k))continue;
   if(typeof v!=='string')return {status:400};
   const clean=v.trim().normalize('NFC');
   if(clean.length>limits[k]||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(clean)||(k!=='description'&&/[\r\n\t]/.test(clean)))return {status:400};
   fields[k]=clean;
  }
  const d=fields['consult-date'],t=fields['consult-time'];
  if(d){const date=new Date(d+'T12:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||Number.isNaN(date.getTime())||date.toISOString().slice(0,10)!==d)return {status:400};}
  if(t&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))return {status:400};
  return {status:200,fields};
 }catch{
  return {status:400};
 }finally{
  reader.releaseLock();
 }
}

function error(message,status,headers){return json({ok:false,error:message},status,headers)}
function json(data,status=200,headers={}){
 return new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...headers}});
}
