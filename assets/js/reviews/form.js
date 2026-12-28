import {en,services,options,ready} from './shared.js';
import {reviewEndpoint,siteKey,submissionsEnabled} from './config.js';
const form=document.querySelector('#feedback'), fields=form.elements;
const button=form.querySelector('button'), status=document.querySelector('.rv-status');
const text=(id,english)=>en?english:id;
const service=new URLSearchParams(location.search).get('service');
options(fields.service_type);
if (Object.hasOwn(services,service)) {
  fields.service_type.value=service;
  document.querySelector('#langBtn').search='?service='+service;
}
const ratings=[...fields.rating], hint=document.querySelector('#description'), empty=hint.textContent;
function paint(value) {
  ratings.forEach(r=>r.parentElement.classList.toggle('lit',Number(r.value)<=value));
  hint.textContent=ratings[value-1]?.dataset.label || empty;
}
const refresh=()=>paint(Number(fields.rating.value));
for (const r of ratings) {
  r.parentElement.addEventListener('pointermove',event=>{
    if (event.pointerType==='mouse') paint(Number(r.value));
  });
  r.addEventListener('change',refresh);
}
form.querySelector('.rv-stars').addEventListener('pointerleave',refresh);
const original=button.textContent;
let busy=false, saved=false, token='', widget, lastBody, requestId;
function sync() {
  document.querySelector('.rv-count').textContent=fields.review_text.value.length+' / 1000';
  for (const field of [fields.customer_name,fields.review_text]) {
    field.setCustomValidity(field.value && !field.value.trim()?text('Isi kolom ini.','Enter a value.'):'');
  }
  refresh();
}
sync();
form.addEventListener('input',sync);
const verification=text('Verifikasi gagal. Coba lagi.','Verification failed. Please try again.');
function retry() {
  token='';
  if (widget!==undefined) {
    try { window.turnstile.reset(widget); }
    catch { unavailable(); }
  }
}
function unavailable() {
  token='';
  widget=undefined;
  button.disabled=true;
  status.textContent=verification;
  const again=document.createElement('button');
  again.type='button';
  again.textContent=text('Coba lagi','Retry');
  again.onclick=()=>{again.remove();status.textContent='';setup();};
  document.querySelector('#challenge').replaceChildren(again);
}
function setup() {
  if (!submissionsEnabled || !reviewEndpoint || !ready || !siteKey) {
    status.textContent=text('Pengiriman ulasan belum tersedia.','Review submission is currently unavailable.');
    return;
  }
  const script=document.createElement('script');
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  const timer=setTimeout(()=>script.onerror(),12000);
  script.onerror=()=>{
    clearTimeout(timer);
    script.onload=script.onerror=null;
    script.remove();
    unavailable();
  };
  script.onload=()=>{
    clearTimeout(timer);
    try {
      if (typeof window.turnstile?.reset!=='function') return script.onerror();
      widget=window.turnstile.render('#challenge',{sitekey:siteKey,action:'review',language:en?'en':'id',
      size:form.clientWidth<310?'compact':'flexible',
      callback:value=>{token=value;if(status.textContent===verification) status.textContent='';},
      'expired-callback':retry,'error-callback':()=>{token='';status.textContent=verification;}});
      if (widget==null) return script.onerror();
      button.disabled=false;
    } catch { script.onerror(); }
  };
  document.head.append(script);
}
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if (busy || saved || !submissionsEnabled || !reviewEndpoint || !ready || !siteKey) return;
  if (!token) {status.textContent=verification;retry();return;}
  const payload={customer_name:fields.customer_name.value,company_name:fields.company_name.value,
    service_type:fields.service_type.value,review_text:fields.review_text.value,
    website:fields.website.value,rating:Number(fields.rating.value),
    publication_consent:fields.publication_consent.checked,language:en?'en':'id'};
  const body=JSON.stringify(payload);
  if (body!==lastBody) {requestId=crypto.randomUUID();lastBody=body;}
  busy=true;
  form.inert=true;
  button.disabled=true;
  button.textContent=text('Mengirim…','Submitting…');
  status.textContent=button.textContent;
  try {
    const r=await fetch(reviewEndpoint,{method:'POST',credentials:'omit',redirect:'error',
      headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(22000),
      body:JSON.stringify({...payload,request_id:requestId,token})});
    if (r.status!==201) throw Error(String(r.status));
    const result=await r.json();
    if (result.saved!==true || result.request_id!==requestId) throw Error();
    saved=true;
    form.reset();
    form.hidden=true;
    lastBody=null;
    status.textContent=text('Terima kasih! Ulasan Anda telah disimpan untuk ditinjau.','Thank you! Your review has been saved for moderation.');
  } catch (error) {
    status.textContent=error.message==='429'?text('Terlalu banyak percobaan. Coba lagi dalam 10 menit.','Too many attempts. Retry in 10 minutes.'):
      text('Pengiriman belum terkonfirmasi. Periksa data Anda dan coba lagi.','Submission could not be confirmed. Check your details and try again.');
    busy=false;
    form.inert=false;
    button.disabled=false;
    button.textContent=original;
    retry();
  }
  status.focus();
});
setup();
