/** CARDAH STUDIOS — Gmail, Sheets & Calendar. Timezone: Africa/Lagos. */
const BUSINESS_EMAIL='cardahstudios.office@gmail.com';
const SHEET_NAME='Enquiries';
const COL=['Reference','Received','Name','Email','Service','Location','Timeline','Budget','Description','Requested date','Requested time','Status','Calendar event ID','Confirmation sent','24h reminder sent','1h reminder sent'];
function setup(){
 const props=PropertiesService.getScriptProperties();
 if(!props.getProperty('SPREADSHEET_ID')){
  const ss=SpreadsheetApp.create('CARDAH STUDIOS — Project Enquiries');
  props.setProperty('SPREADSHEET_ID',ss.getId());
  const sh=ss.getSheets()[0];sh.setName(SHEET_NAME);sh.appendRow(COL);sh.setFrozenRows(1);
 }
 ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='processAppointments').forEach(t=>ScriptApp.deleteTrigger(t));
 ScriptApp.newTrigger('processAppointments').timeBased().everyMinutes(15).create();
 Logger.log('Enquiries sheet: https://docs.google.com/spreadsheets/d/'+props.getProperty('SPREADSHEET_ID')+'/edit');
}
function doPost(e){
 const lock=LockService.getScriptLock();
 if(!lock.tryLock(10000))return response({ok:false,error:'Busy'});
 try{
  const d=JSON.parse(e.postData.contents||'{}'),secret=PropertiesService.getScriptProperties().getProperty('SHARED_SECRET');
  if(!secret||String(d.secret)!==secret)return response({ok:false,error:'Unauthorized'});
  const clean=(k,max=500)=>String(d[k]||'').trim().slice(0,max);
  if(clean('website'))return response({ok:true,reference:'RECEIVED'});
  const name=clean('name',80),email=clean('email',130),service=clean('service',100),desc=clean('description',2500);
  if(!name||!/^\S+@\S+\.\S+$/.test(email)||!service||desc.length<15)return response({ok:false,error:'Invalid fields'});
  const ref='CS-'+Utilities.formatDate(new Date(),'Africa/Lagos','yyyyMMdd')+'-'+Utilities.getUuid().slice(0,8).toUpperCase();
  const fields=[ref,new Date(),name,email,service,clean('location',100),clean('timeline',80),clean('budget',80),desc,clean('consult-date',10),clean('consult-time',5),'REQUESTED','','','',''];
  const sheet=getSheet();sheet.appendRow(fields.map((v,i)=>typeof v==='string'&&v.startsWith('=')?"'"+v:v));
  const msg='Reference: '+ref+'\nName: '+name+'\nEmail: '+email+'\nService: '+service+'\nLocation: '+clean('location')+'\nTimeline: '+clean('timeline')+'\nBudget: '+clean('budget')+'\nRequested date: '+clean('consult-date')+'\nRequested time (WAT): '+clean('consult-time')+'\n\nProject description:\n'+desc;
  MailApp.sendEmail({to:BUSINESS_EMAIL,replyTo:email,subject:'New project enquiry | '+ref,body:msg});
  MailApp.sendEmail({to:email,subject:'We received your enquiry | '+ref,body:'Hello '+name+',\n\nCARDAH STUDIOS has received your project enquiry ('+ref+').\n\nIf you requested a consultation, the date and time are NOT yet confirmed. We will contact you to confirm availability.\n\nThank you,\nCARDAH STUDIOS\n'+BUSINESS_EMAIL});
  return response({ok:true,reference:ref});
 }catch(err){console.error(err);return response({ok:false,error:'Processing failed'});}finally{lock.releaseLock();}
}
function response(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);}
function getSheet(){const id=PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');if(!id)throw Error('Run setup() first');return SpreadsheetApp.openById(id).getSheetByName(SHEET_NAME);}
/** In the sheet set Status=APPROVED only after checking availability. Dates YYYY-MM-DD, times HH:mm in Africa/Lagos. */
function processAppointments(){
 const lock=LockService.getScriptLock();if(!lock.tryLock(1000))return;
 try{
  const sh=getSheet(),values=sh.getDataRange().getValues();
  for(let i=1;i<values.length;i++){
   const r=values[i],row=i+1,status=String(r[11]||'').toUpperCase(),date=formatDate(r[9]),time=formatTime(r[10]);
   if(status!=='APPROVED'||!date||!time)continue;
   const start=parseLagos(date,time);if(!start)continue;
   const end=new Date(start.getTime()+30*60000),email=String(r[3]),ref=String(r[0]),name=String(r[2]);
   let eventId=String(r[12]||'');
   if(!eventId){
    const ev=CalendarApp.getDefaultCalendar().createEvent('CARDAH STUDIOS Consultation — '+name,start,end,{description:'Enquiry '+ref+' | '+String(r[4])+' | '+email,guests:email,sendInvites:true});
    eventId=ev.getId();sh.getRange(row,13).setValue(eventId);
   }
   if(!r[13]){
    MailApp.sendEmail({to:email,subject:'Consultation confirmed | '+ref,body:'Hello '+name+',\n\nYour CARDAH STUDIOS consultation is confirmed for '+date+' at '+time+' (West Africa Time, UTC+1). Duration: 30 minutes.\n\nPlease see your calendar invitation.\n\nReference: '+ref});
    MailApp.sendEmail({to:BUSINESS_EMAIL,subject:'Consultation confirmed | '+ref,body:name+' | '+email+' | '+date+' '+time+' WAT'});
    sh.getRange(row,14).setValue(new Date());
   }
   const mins=(start.getTime()-Date.now())/60000;
   if(mins>60&&mins<=1440&&!r[14]){sendReminder(email,name,ref,date,time,'24 hours');sh.getRange(row,15).setValue(new Date());}
   if(mins>0&&mins<=60&&!r[15]){sendReminder(email,name,ref,date,time,'1 hour');sh.getRange(row,16).setValue(new Date());}
  }
 }finally{lock.releaseLock();}
}
function sendReminder(email,name,ref,date,time,lead){const subject='Consultation reminder ('+lead+') | '+ref,body='Hello '+name+',\n\nReminder: your CARDAH STUDIOS consultation is scheduled for '+date+' at '+time+' WAT (UTC+1).\nReference: '+ref;MailApp.sendEmail({to:email,subject,body});MailApp.sendEmail({to:BUSINESS_EMAIL,subject,body:body+'\nClient: '+email});}
function formatDate(v){if(v instanceof Date)return Utilities.formatDate(v,'Africa/Lagos','yyyy-MM-dd');return /^\d{4}-\d{2}-\d{2}$/.test(String(v))?String(v):'';}
function formatTime(v){if(v instanceof Date)return Utilities.formatDate(v,'Africa/Lagos','HH:mm');return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v))?String(v):'';}
function parseLagos(d,t){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d);if(!m)return null;const dt=new Date(d+'T'+t+':00+01:00');return isNaN(dt.getTime())?null:dt;}
