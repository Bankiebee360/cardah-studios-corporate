export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/api/enquiry'){
   if(request.method!=='POST')return json({ok:false,error:'Method not allowed'},405);
   const len=Number(request.headers.get('content-length')||0);if(len>12000)return json({ok:false,error:'Submission too large'},413);
   let body;try{body=await request.json()}catch{return json({ok:false,error:'Invalid request'},400)}
   const s=k=>String(body[k]||'').trim();
   if(s('website'))return json({ok:true,reference:'RECEIVED'});
   if(!s('name')||s('name').length>80||!/^\S+@\S+\.\S+$/.test(s('email'))||s('email').length>130||s('description').length<15||s('description').length>2500||!s('service'))return json({ok:false,error:'Please complete the required fields.'},400);
   if(!env.GAS_WEBAPP_URL||!env.CARDAH_SHARED_SECRET)return json({ok:false,error:'Enquiry service has not been activated yet.'},503);
   const payload={...body,secret:env.CARDAH_SHARED_SECRET};
   try{
    const response=await fetch(env.GAS_WEBAPP_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),redirect:'follow',signal:AbortSignal.timeout(20000)});
    const result=await response.json();
    if(!response.ok||!result.ok)return json({ok:false,error:'Unable to record the enquiry. Please try again.'},502);
    return json({ok:true,reference:result.reference});
   }catch{return json({ok:false,error:'The enquiry service is temporarily unavailable. Please try again.'},502)}
  }
  return env.ASSETS.fetch(request);
 }
};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}})}
