/** CARDAH STUDIOS — Gmail, Sheets & Calendar. Timezone: Africa/Lagos. */
const BUSINESS_EMAIL='cardahstudios.office@gmail.com';
const SHEET_NAME='Enquiries';
const COL=['Reference','Received','Name','Email','Service','Location','Timeline','Budget','Description','Requested date','Requested time','Status','Calendar event ID','Confirmation sent','24h reminder sent','1h reminder sent'];
function setup(){
 const props=PropertiesService.getScriptProperties();
 const review=reviewSettings(props);
 const sheetProperty=review?'REVIEW_SPREADSHEET_ID':'SPREADSHEET_ID';
 if(!props.getProperty(sheetProperty)){
  const ss=SpreadsheetApp.create(review?'CARDAH STUDIOS — CRM Review Enquiries':'CARDAH STUDIOS — Project Enquiries');
  props.setProperty(sheetProperty,ss.getId());
  const sh=ss.getSheets()[0];sh.setName(SHEET_NAME);sh.appendRow(COL);sh.setFrozenRows(1);
 }
 ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='processAppointments').forEach(t=>ScriptApp.deleteTrigger(t));
 ScriptApp.newTrigger('processAppointments').timeBased().everyMinutes(15).create();
 Logger.log('Enquiries sheet: https://docs.google.com/spreadsheets/d/'+props.getProperty(sheetProperty)+'/edit');
}
function doPost(e){
 const lock=LockService.getScriptLock();
 if(!lock.tryLock(10000))return response({ok:false,error:'Busy'});
 try{
  const d=JSON.parse(e.postData.contents||'{}'),props=PropertiesService.getScriptProperties(),secret=props.getProperty('SHARED_SECRET');
  if(!secret||String(d.secret)!==secret)return response({ok:false,error:'Unauthorized'});
  const review=reviewSettings(props);
  if(d.review_probe===true){
   if(!review||String(d.review_recipient??'').toLowerCase()!==review.recipient)return response({ok:false,error:'Review settings do not match'});
   getSheet(review);
   return response({ok:true,review_mode:true});
  }
  if((d.review_enquiry===true)!==Boolean(review))return response({ok:false,error:'Incorrect enquiry environment'});
  const clean=(k,max=500)=>String(d[k]||'').trim().slice(0,max);
  if(clean('website'))return response({ok:true,reference:'RECEIVED'});
  const name=clean('name',80),email=clean('email',130),service=clean('service',100),desc=clean('description',2500);
  if(!name||!/^\S+@\S+\.\S+$/.test(email)||!service||desc.length<15)return response({ok:false,error:'Invalid fields'});
  if(review&&email.toLowerCase()!==review.recipient)return response({ok:false,error:'Use the configured review address'});
  const staffRecipient=review?review.recipient:BUSINESS_EMAIL;
  const crmRef=d.crm_reference;
  if(crmRef!==undefined&&(typeof crmRef!=='string'||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(crmRef)))return response({ok:false,error:'Invalid CRM reference'});
  const ref=crmRef?'CS-'+crmRef.toUpperCase():'CS-'+Utilities.formatDate(new Date(),'Africa/Lagos','yyyyMMdd')+'-'+Utilities.getUuid().slice(0,8).toUpperCase();
  const fields=[ref,new Date(),name,email,service,clean('location',100),clean('timeline',80),clean('budget',80),desc,clean('consult-date',10),clean('consult-time',5),'REQUESTED','','','',''];
  const sheet=getSheet(review);
  if(crmRef){
   const delivery=enquiryDeliveryColumns(sheet);
   let row=findEnquiry(sheet,ref);
   if(!row){
    appendEnquiry(sheet,fields);
    SpreadsheetApp.flush();
    row=findEnquiry(sheet,ref);
    if(!row)throw Error('Unable to locate saved enquiry');
   }
   sendEnquiryEmails(sheet.getRange(row,1,1,COL.length).getDisplayValues()[0],staffRecipient,sheet.getRange(row,delivery[0]),sheet.getRange(row,delivery[1]));
  }else{
   appendEnquiry(sheet,fields);
   sendEnquiryEmails(fields,staffRecipient);
  }
  return response({ok:true,reference:ref});
 }catch(err){console.error(err);return response({ok:false,error:'Processing failed'});}finally{lock.releaseLock();}
}
function appendEnquiry(sheet,fields){
 sheet.appendRow(fields.map(v=>typeof v==='string'&&v.startsWith('=')?"'"+v:v));
}
function findEnquiry(sheet,ref){
 const rows=sheet.getLastRow()-1;
 if(rows<1)return 0;
 const match=sheet.getRange(2,1,rows,1).createTextFinder(ref).matchEntireCell(true).findNext();
 return match?match.getRow():0;
}
function enquiryDeliveryColumns(sheet){
 const width=Math.max(COL.length,sheet.getLastColumn());
 const headers=sheet.getRange(1,1,1,width).getDisplayValues()[0];
 let last=width;
 return ['Website staff notification sent','Website acknowledgement sent'].map(header=>{
  const existing=headers.indexOf(header,COL.length);
  if(existing!==-1)return existing+1;
  last+=1;
  const max=sheet.getMaxColumns();
  if(last>max)sheet.insertColumnsAfter(max,last-max);
  sheet.getRange(1,last).setValue(header);
  return last;
 });
}
function sendEnquiryEmails(fields,staffRecipient,staffSent,ackSent){
 const [ref,,name,email,service,location,timeline,budget,description,date,time]=fields;
 if(staffRecipient!==BUSINESS_EMAIL&&email.toLowerCase()!==staffRecipient)throw Error('Saved enquiry is outside the review recipient allowlist');
 if(!staffSent||!staffSent.getValue()){
  const msg='Reference: '+ref+'\nName: '+name+'\nEmail: '+email+'\nService: '+service+'\nLocation: '+location+'\nTimeline: '+timeline+'\nBudget: '+budget+'\nRequested date: '+date+'\nRequested time (WAT): '+time+'\n\nProject description:\n'+description;
  MailApp.sendEmail({to:staffRecipient,replyTo:email,subject:'New project enquiry | '+ref,body:msg});
  if(staffSent){staffSent.setValue(new Date());SpreadsheetApp.flush();}
 }
 if(!ackSent||!ackSent.getValue()){
  MailApp.sendEmail({to:email,subject:'We received your enquiry | '+ref,body:'Hello '+name+',\n\nCARDAH STUDIOS has received your project enquiry ('+ref+').\n\nIf you requested a consultation, the date and time are NOT yet confirmed. We will contact you to confirm availability.\n\nThank you,\nCARDAH STUDIOS\n'+staffRecipient});
  if(ackSent){ackSent.setValue(new Date());SpreadsheetApp.flush();}
 }
}
function response(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);}
function reviewSettings(props){
 if(props.getProperty('ENQUIRY_REVIEW_MODE')!=='true')return null;
 const recipient=(props.getProperty('ENQUIRY_REVIEW_RECIPIENT')||'').trim().toLowerCase();
 const calendarId=(props.getProperty('REVIEW_CALENDAR_ID')||'').trim();
 if(!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(recipient)||recipient===BUSINESS_EMAIL||!calendarId)throw Error('Set a separate review recipient and calendar');
 const sheetId=props.getProperty('REVIEW_SPREADSHEET_ID');
 if(sheetId&&sheetId===props.getProperty('SPREADSHEET_ID'))throw Error('Use a separate review spreadsheet');
 const calendar=CalendarApp.getCalendarById(calendarId);
 if(!calendar||calendar.getId()===CalendarApp.getDefaultCalendar().getId())throw Error('Use a separate review calendar');
 return {recipient,sheetId,calendar};
}
function getSheet(review){
 const id=review?review.sheetId:PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
 if(!id)throw Error('Run setup() first');
 const sheet=SpreadsheetApp.openById(id).getSheetByName(SHEET_NAME);
 if(!sheet)throw Error('Enquiries sheet is missing');
 return sheet;
}
/** In the sheet set Status=APPROVED only after checking availability. Dates YYYY-MM-DD, times HH:mm in Africa/Lagos. */
function processAppointments(){
 const lock=LockService.getScriptLock();if(!lock.tryLock(1000))return;
 try{
  const review=reviewSettings(PropertiesService.getScriptProperties());
  const staffRecipient=review?review.recipient:BUSINESS_EMAIL;
  const sh=getSheet(review),values=sh.getDataRange().getValues();
  for(let i=1;i<values.length;i++){
   const r=values[i],row=i+1,status=String(r[11]||'').toUpperCase(),date=formatDate(r[9]),time=formatTime(r[10]);
   if(status!=='APPROVED'||!date||!time)continue;
   const start=parseLagos(date,time);if(!start)continue;
   const end=new Date(start.getTime()+30*60000),email=String(r[3]),ref=String(r[0]),name=String(r[2]);
   if(review&&email.toLowerCase()!==review.recipient)continue;
   let eventId=String(r[12]||'');
   if(!eventId){
    const calendar=review?review.calendar:CalendarApp.getDefaultCalendar();
    const ev=calendar.createEvent('CARDAH STUDIOS Consultation — '+name,start,end,{description:'Enquiry '+ref+' | '+String(r[4])+' | '+email,guests:email,sendInvites:true});
    eventId=ev.getId();sh.getRange(row,13).setValue(eventId);
   }
   if(!r[13]){
    MailApp.sendEmail({to:email,subject:'Consultation confirmed | '+ref,body:'Hello '+name+',\n\nYour CARDAH STUDIOS consultation is confirmed for '+date+' at '+time+' (West Africa Time, UTC+1). Duration: 30 minutes.\n\nPlease see your calendar invitation.\n\nReference: '+ref});
    MailApp.sendEmail({to:staffRecipient,subject:'Consultation confirmed | '+ref,body:name+' | '+email+' | '+date+' '+time+' WAT'});
    sh.getRange(row,14).setValue(new Date());
   }
   const mins=(start.getTime()-Date.now())/60000;
   if(mins>60&&mins<=1440&&!r[14]){sendReminder(email,name,ref,date,time,'24 hours',staffRecipient);sh.getRange(row,15).setValue(new Date());}
   if(mins>0&&mins<=60&&!r[15]){sendReminder(email,name,ref,date,time,'1 hour',staffRecipient);sh.getRange(row,16).setValue(new Date());}
  }
 }finally{lock.releaseLock();}
}
function sendReminder(email,name,ref,date,time,lead,staffRecipient){const subject='Consultation reminder ('+lead+') | '+ref,body='Hello '+name+',\n\nReminder: your CARDAH STUDIOS consultation is scheduled for '+date+' at '+time+' WAT (UTC+1).\nReference: '+ref;MailApp.sendEmail({to:email,subject,body});MailApp.sendEmail({to:staffRecipient,subject,body:body+'\nClient: '+email});}
function formatDate(v){if(v instanceof Date)return Utilities.formatDate(v,'Africa/Lagos','yyyy-MM-dd');return /^\d{4}-\d{2}-\d{2}$/.test(String(v))?String(v):'';}
function formatTime(v){if(v instanceof Date)return Utilities.formatDate(v,'Africa/Lagos','HH:mm');return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v))?String(v):'';}
function parseLagos(d,t){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d);if(!m)return null;const dt=new Date(d+'T'+t+':00+01:00');return isNaN(dt.getTime())?null:dt;}
