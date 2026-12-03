import {createHash} from 'node:crypto';
import {VERSION,flow,validAnswer,cleanAnswers,reportText,makePdf,isNew} from '../../../../ai-fluency-model.mjs';
const ORIGINS=['https://www.mrxplorer.com','https://mrxplorer.com'];
const OWNER='zjohnson@mrxplorer.com';
export function createHandler({getStore,mailer,from}){
 return async req=>{
 const origin=req.headers.get('origin');
 const headers={'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin',...(ORIGINS.includes(origin)?{'Access-Control-Allow-Origin':origin}:{}),'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
 const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers});
 if(!ORIGINS.includes(origin))return reply({error:'Origin not allowed'},403);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 if(!req.headers.get('content-type')?.includes('application/json'))return reply({error:'JSON required'},415);
 try{
 const text=await req.text();if(text.length>40000)return reply({error:'Request too large'},413);
 let payload;try{payload=JSON.parse(text);}catch{return reply({error:'Invalid JSON'},400);}
 const {id,version,answers:raw,contact={},website}=payload||{};
 if(website)return reply({error:'Submission rejected'},400);
 if(version!==VERSION||! /^[a-f0-9-]{36}$/i.test(id||'')||!raw||typeof raw!=='object'||Array.isArray(raw)||!contact||typeof contact!=='object')return reply({error:'Invalid assessment'},400);
 let questions;try{questions=flow(raw);}catch{return reply({error:'Invalid answers'},400);}
 if(!raw.frequency||questions.some(q=>!validAnswer(q,raw[q.id])))return reply({error:'Incomplete assessment'},400);
 const answers=cleanAnswers(raw);
 if(Object.values(answers).some(v=>typeof v==='string'&&v.length>1500))return reply({error:'Answer too long'},400);
 const consent=contact.consent===true,sendCopy=contact.sendCopy===true;
 const email=typeof contact.email==='string'?contact.email.trim():'';
 const name=typeof contact.name==='string'?contact.name.trim():'';
 if(name.length>200||email.length>320||((consent||sendCopy)&&! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))||(!consent&&name)||(!consent&&!sendCopy&&email))return reply({error:'Invalid contact permission'},400);
 if(isNew(answers)&&answers.basics==='Yes, send me information'&&!consent)return reply({error:'Class information requires contact permission'},400);
 const fingerprint=createHash('sha256').update(JSON.stringify({answers,name,email,consent,sendCopy})).digest('hex');
 const store=getStore();let record=await store.get(id,{type:'json'});
 if(record&&record.fingerprint!==fingerprint)return reply({error:'Submission ID already used'},409);
 if(!record){record={id,version,createdAt:new Date().toISOString(),answers,contact:consent?{name,email,consent:true,consentText:'Contact me about training and coaching opportunities.'}:null,sendCopy,fingerprint,notificationSent:false,copySent:false};await store.setJSON(id,record);}
 const report=reportText(answers);
 const attachment={filename:'mrxplorer-ai-fluency-profile.pdf',content:Buffer.from(makePdf(report),'ascii').toString('base64')};
 if(mailer){
 if(!record.notificationSent){const result=await mailer.emails.send({from,to:OWNER,...(consent?{replyTo:email}:{}),subject:`AI fluency assessment completed${consent?' — contact requested':''}`,text:`Submission: ${id}\n${consent?`Contact permission granted. Name: ${name||'Not provided'}\nEmail: ${email}`:'No contact permission. No contact details included.'}\n\n${report}`,attachments:[attachment]}, {idempotencyKey:`${id}-owner`});if(!result.error){record.notificationSent=true;await store.setJSON(id,record);}}
 if(sendCopy&&!record.copySent){const result=await mailer.emails.send({from,to:email,subject:'Your MRXplorer AI fluency profile',text:`Your assessment answers and coaching profile are attached as a PDF.\n\n${consent?'You agreed that Z may contact you about training and coaching.':'You requested this copy only; you have not opted into training or coaching contact.'}\n\nQuestions? Email ${OWNER}.`,attachments:[attachment]}, {idempotencyKey:`${id}-copy`});if(!result.error){record.copySent=true;await store.setJSON(id,record);}}
 }
 return reply({received:true,notificationSent:record.notificationSent,copySent:record.copySent});
 }catch{return reply({error:'Unable to complete delivery; please retry'},503);}
 };
}
