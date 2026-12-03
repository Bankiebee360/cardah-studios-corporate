import {forwardProjectEnquiry} from './cms-enquiry.mjs';

const maxBody = 12000;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname!=='/api/enquiry')return env.ASSETS.fetch(request);
  if(request.method!=='POST')return error('Method not allowed',405,{Allow:'POST'});
  if(request.headers.get('Origin')&&request.headers.get('Origin')!==url.origin)return error('Origin not allowed',403);

  const {status,fields}=await readEnquiry(request);
  if(status===413)return error('Submission too large',413);
  if(!fields)return error('Invalid request',400);
  if(fields.website)return json({ok:true,reference:'RECEIVED'});
  if(!fields.name||fields.name.length>80||!/^\S+@\S+\.\S+$/.test(fields.email)||fields.email.length>130||
     fields.description.length<15||fields.description.length>2500||!fields.service)return error('Please complete the required fields.',400);

  if(!env.GAS_WEBAPP_URL||!env.CARDAH_SHARED_SECRET)return error('Enquiry service has not been activated yet.',503);
  const payload={...fields,secret:env.CARDAH_SHARED_SECRET};
  if(env.ENQUIRY_REVIEW_MODE==='true'){
   const recipient=(env.ENQUIRY_REVIEW_RECIPIENT??'').trim().toLowerCase();
   if(!recipient||env.CMS_ENQUIRY_ENABLED!=='true')return error('The enquiry review is unavailable.',503);
   if(fields.email.toLowerCase()!==recipient)return error('Use the configured review email address.',400);
   // Check the deployment without sending enquiry data. Legacy deployments reject this probe.
   try{
    const {response,result}=await postToAppsScript(env,{
     secret:env.CARDAH_SHARED_SECRET,review_probe:true,review_recipient:recipient
    });
    if(!response.ok||result.review_mode!==true||result.ok!==true)return error('The enquiry review is unavailable.',503);
   }catch{
    return error('The enquiry review is unavailable.',503);
   }
   payload.review_enquiry=true;
  }
  let expectedReference;
  if(env.CMS_ENQUIRY_ENABLED==='true'){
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
    payload.crm_reference=result.reference;
    expectedReference='CS-'+result.reference.toUpperCase();
   }catch{
    return error('The enquiry service is temporarily unavailable. Please try again.',503);
   }
  }

  try{
   const {response,result}=await postToAppsScript(env,payload);
   if(!response.ok||result.ok!==true||typeof result.reference!=='string'||(expectedReference&&result.reference!==expectedReference)){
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
  const keys=['name','email','phone','service','description','location','timeline','budget','consult-date','consult-time','website'];
  return {status:200,fields:Object.fromEntries(keys.map(key=>[key,typeof data[key]==='string'?data[key].trim():'']))};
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
