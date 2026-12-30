import {generatePKCEVerifier,generatePKCEChallenge} from '@supabase/auth-js/dist/module/lib/helpers.js';
import {project,publishableKey} from '../assets/js/reviews/config.js';

const callback='https://zuralogic.com/admin/recovery/';
const key='zl.review.recovery.pkce';
const invalid='Tautan tidak valid, sudah digunakan, atau kedaluwarsa. Minta tautan baru di browser ini.';
const unavailable='Pemulihan tidak tersedia. Periksa koneksi dan izin penyimpanan browser, lalu coba lagi.';
const $=id=>document.getElementById(id);

// Synchronous head script. Discard fragments, duplicate keys and all redirect hints.
function readCode(){
  const params=new URLSearchParams(location.search);
  const code=params.get('code');
  const clean=!location.hash && [...params].length===1;
  const returning=!!(location.search || location.hash);
  history.replaceState(null,'',location.pathname);
  if(!returning) return null;
  return clean && /^[a-zA-Z0-9_-]{16,256}$/.test(code||'') ? code : false;
}
let code=readCode(),access='',deadline=0,timer,closed=false;
addEventListener('hashchange',()=>{
  if(!location.hash) return;
  history.replaceState(null,'',location.pathname);
  location.reload();
});
const lifetime=new AbortController();
function call(path,data,token='',logout=false){
  const headers={apikey:publishableKey,'Content-Type':'application/json'};
  if(token) headers.Authorization='Bearer '+token;
  return fetch(project+path,{headers,method:path==='/auth/v1/user'?'PUT':'POST',
    body:JSON.stringify(data),cache:'no-store',credentials:'omit',redirect:'error',
    referrerPolicy:'no-referrer',keepalive:logout,
    signal:logout?AbortSignal.timeout(10000):AbortSignal.any([lifetime.signal,AbortSignal.timeout(15000)])});
}
function release(){
  clearTimeout(timer);
  const token=access;
  access='';
  $('update')?.reset();
  if(token) return call('/auth/v1/logout?scope=local',{},token,true).then(r=>r.ok,()=>false);
  return Promise.resolve(true);
}
function display(text,form){
  if(closed) return;
  if(form==='request') document.querySelector('h1').textContent='Pulihkan kata sandi';
  $('request').hidden=form!=='request';
  $('update').hidden=form!=='update';
  $('restart').hidden=form==='request'||form==='done';
  $('notice').textContent=text;
  if(!text) $('notice').blur();
  else if(text!=='Memeriksa…') $('notice').focus();
}
function pending(){
  const state=JSON.parse(localStorage.getItem(key)||'null');
  const left=state?.until-Date.now();
  if(left>0 && left<=900000 && /^[\w.~_-]{43,128}$/.test(state.verifier||'')) return state;
  localStorage.removeItem(key);
}
function expire(state){
  setTimeout(()=>{
    if(closed) return;
    const raw=localStorage.getItem(key);
    if(raw && JSON.parse(raw).verifier===state.verifier){
      localStorage.removeItem(key);
      display(invalid,'request');
    }
  },Math.max(0,state.until-Date.now()));
}
async function request(email){
  const verifier=generatePKCEVerifier();
  const challenge=await generatePKCEChallenge(verifier);
  if(challenge===verifier || closed) throw Error();
  const state={verifier,until:Date.now()+900000};
  localStorage.setItem(key,JSON.stringify(state));
  expire(state);
  let r;
  try{
    r=await call('/auth/v1/recover?redirect_to='+encodeURIComponent(callback),
      {email,code_challenge:challenge,code_challenge_method:'s256'});
  } finally {
    if(!r?.ok && pending()?.verifier===verifier) localStorage.removeItem(key);
  }
  if(r.status===429) return display('Terlalu banyak permintaan. Tunggu sebelum mencoba lagi.','request');
  if(!r.ok && ![400,404,422].includes(r.status)) return display(unavailable,'request');
  display('Jika akun memenuhi syarat, periksa kotak masuk dan spam. Buka tautan terbaru di browser dan profil yang sama dalam 15 menit. Jika email belum tiba, periksa alamat dengan pengelola.');
}
async function moderator(){
  if(!access || closed || Date.now()>=deadline) return false;
  // Ratings are 1–5. The RPC checks moderator membership before filtering.
  const r=await call('/rest/v1/rpc/review_queue',{stars:0,service:null,page_no:0},access);
  if(r.status===403) return false;
  if(!r.ok) throw Error();
  const {items}=await r.json();
  return Array.isArray(items) && !items.length && !!access && !closed && Date.now()<deadline;
}
function denied(){
  release();
  display('Akses moderator tidak dapat dikonfirmasi. Periksa izin dengan pengelola.','request');
}
async function exchange(auth_code,code_verifier){
  const r=await call('/auth/v1/token?grant_type=pkce',{auth_code,code_verifier});
  if(!r.ok) return display(r.status>=500?unavailable:invalid,'request');
  const {access_token,expires_in}=await r.json();
  if(!access_token || typeof access_token!=='string') return display(invalid,'request');
  access=access_token;
  if(closed || !Number.isFinite(expires_in) || expires_in<=0) return denied();
  const ms=Math.min(600,expires_in)*1000;
  deadline=Date.now()+ms;
  timer=setTimeout(()=>{release();display(invalid,'request');},ms);
  if(!await moderator()) return denied();
  document.querySelector('h1').textContent='Buat kata sandi baru';
  display('Akses moderator terverifikasi.','update');
}
async function save(password){
  if(!await moderator()) return denied();
  const r=await call('/auth/v1/user',{password},access);
  if([400,422].includes(r.status) && access){
    return display('Kata sandi ditolak. Gunakan kata sandi baru yang lebih kuat sesuai kebijakan akun.','update');
  }
  const signedOut=await release();
  display(r.ok ? 'Kata sandi disimpan. '+(signedOut?'Silakan masuk kembali.':'Keluar dari server belum terkonfirmasi. Tutup tab ini dan hubungi pengelola.')
    :'Perubahan belum terkonfirmasi. Periksa login sebelum meminta tautan baru.','done');
}
async function run(task){
  display('Memeriksa…','done');
  try{await task();}
  catch{
    release();
    display(unavailable+' Jika baru menyimpan kata sandi, periksa login terlebih dahulu.','request');
  }
}
addEventListener('pagehide',()=>{
  closed=true;
  lifetime.abort();
  release();
  code=null;
  $('request')?.reset();
  if($('update')) $('update').hidden=true;
});
addEventListener('pageshow',e=>{if(e.persisted) location.reload();});
addEventListener('DOMContentLoaded',()=>{
  if(self!==top || location.href!==callback || project!=='https://unrcmdqzchicznoktbjl.supabase.co'
    || !crypto.subtle || !crypto.getRandomValues || !AbortSignal.any){
    return display(unavailable,'done');
  }
  $('restart').onclick=()=>{
    localStorage.removeItem(key);
    location.replace(callback);
  };
  $('request').onsubmit=e=>{
    e.preventDefault();
    const email=e.target.elements[0].value.trim();
    e.target.reset();
    run(()=>request(email));
  };
  $('update').onsubmit=e=>{
    e.preventDefault();
    const [a,b]=e.target.elements;
    const password=a.value,match=password===b.value;
    e.target.reset();
    if(!match) return display('Kedua kata sandi harus sama.','update');
    run(()=>save(password));
  };
  run(()=>{
    const state=pending(),value=code;
    code=null;
    if(value===null){
      if(state) expire(state);
      return display(state?'Permintaan baru menggantikan tautan sebelumnya.':'','request');
    }
    localStorage.removeItem(key);
    if(!value || !state) return display(invalid,'request');
    return exchange(value,state.verifier);
  });
});
