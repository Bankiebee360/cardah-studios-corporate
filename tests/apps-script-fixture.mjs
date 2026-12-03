import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {createContext, runInContext} from 'node:vm';

const source=readFileSync(new URL('../google-apps-script/Code.gs',import.meta.url),'utf8');

export function appsScriptFixture(properties={}) {
 const rows=[];
 const emails=[];
 const calendar=[];
 const errors=[];
 const requestBodies=[];
 const openedSheets=[];
 const sharedSecret=randomUUID();
 let maxColumns=26;
 let failAcknowledgement=false;
 let locked=false;
 let flushes=0;

 function range(row,column,height=1,width=1) {
  const block=()=>Array.from({length:height},(_,y)=>
   Array.from({length:width},(_,x)=>rows[row+y-1]?.[column+x-1]??''));
  return {
   getValue:()=>block()[0][0],
   getValues:block,
   getDisplayValues:()=>block().map(values=>values.map(String)),
   setValue(value){rows[row-1]??=[];rows[row-1][column-1]=value;},
   createTextFinder(text){
    return {
     matchEntireCell(){return this;},
     findNext(){
      const index=block().findIndex(values=>values.includes(text));
      return index<0?null:{getRow:()=>row+index};
     }
    };
   }
  };
 }

 const sheet={
  appendRow:values=>rows.push([...values]),
  getLastRow:()=>rows.length,
  getLastColumn:()=>Math.max(0,...rows.map(row=>row.length)),
  getMaxColumns:()=>maxColumns,
  insertColumnsAfter:(index,count)=>{maxColumns=index+count;},
  getRange:range,
  getDataRange:()=>range(1,1,rows.length,sheet.getLastColumn())
 };
 function calendarFor(id){
  return {
   getId:()=>id,
   createEvent(title,starts,ends,details){
    calendar.push({title,starts,ends,details,calendarId:id});
    return {getId:()=>String(calendar.length)};
   }
  };
 }
 const ctx=createContext({
  Date,
  console:{error:e=>errors.push(String(e))},
  PropertiesService:{getScriptProperties:()=>({getProperty:key=>key==='SHARED_SECRET'?sharedSecret:(properties[key]??(key==='SPREADSHEET_ID'?'fixture-sheet':null))})},
  LockService:{getScriptLock:()=>({
   tryLock(){if(locked)return false;locked=true;return true;},
   releaseLock(){locked=false;}
  })},
  Utilities:{formatDate:(date,_zone,format)=>{
   const local=new Date(date.getTime()+3_600_000).toISOString();
   if(format==='HH:mm')return local.slice(11,16);
   return format==='yyyyMMdd'?local.slice(0,10).replaceAll('-',''):local.slice(0,10);
  },getUuid:randomUUID},
  SpreadsheetApp:{openById(id){openedSheets.push(id);return {getSheetByName:()=>sheet};},flush:()=>{flushes++;}},
  MailApp:{sendEmail(mail){
   if(failAcknowledgement&&mail.subject.startsWith('We received your enquiry')){
    failAcknowledgement=false;
    throw Error('Synthetic acknowledgement interruption');
   }
   emails.push({...mail});
  }},
  CalendarApp:{
   getDefaultCalendar:()=>calendarFor('primary-calendar'),
   getCalendarById:id=>['primary-calendar','review-calendar'].includes(id)?calendarFor(id):null
  },
  ContentService:{createTextOutput:text=>({setMimeType:()=>text}),MimeType:{JSON:'json'}}
 });
 runInContext(source,ctx);
 rows.push([...runInContext('COL',ctx)]);
 return {
  rows,emails,calendar,errors,requestBodies,openedSheets,sharedSecret,
  get flushes(){return flushes;},
  failNextAcknowledgement(){failAcknowledgement=true;},
  submit(fields){
   requestBodies.push({...fields,secret:undefined});
   return JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(fields)}}));
  },
  processAppointments(){ctx.processAppointments();}
 };
}
