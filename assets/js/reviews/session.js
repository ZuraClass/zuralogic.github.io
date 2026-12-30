// Moderator navigation only. GitHub credentials remain private to each editor.
import {project,publishableKey} from './config.js';
import {ready} from './shared.js';

const key='zl.moderator.v1';
const routes=new Map([['reviews','/review-admin/'],['catalog','/catalog/'],['guides','/insights-admin/']]);
const tool=[...routes].find(([,path])=>path===location.pathname.replace(/index\.html$/,''))?.[0];
const hub=location.pathname==='/admin/' || location.pathname==='/admin/index.html';
const panel=document.getElementById('protected');
const form=document.getElementById('moderator');
const message=document.getElementById('gateMessage');
const lifetime=3600000;
const controller=new AbortController();
let active=null, timer, cleanup=()=>{};

function read(){
  const s=JSON.parse(sessionStorage.getItem(key));
  const remaining=s?.until-Date.now();
  return typeof s?.token==='string' && s.token && Number.isSafeInteger(s.until)
    && remaining>0 && remaining<=lifetime ? s : null;
}
function lock(){
  active=null;
  clearTimeout(timer);
  panel.hidden=true;
  controller.abort();
  cleanup();
  form?.reset();
}
function clear(){
  try{sessionStorage.removeItem(key);}catch{}
}
function leave(reason='expired'){
  lock();
  clear();
  location.replace('/admin/?reason='+reason+(tool?'&next='+tool:''));
}
export function authorized(){
  try{
    const s=read();
    return !!active && s?.token===active.token && s.until===active.until;
  }catch{return false;}
}
async function post(path,data,token,signal=controller.signal){
  const headers={'Content-Type':'application/json',apikey:publishableKey};
  if(token)headers.Authorization='Bearer '+token;
  const response=await fetch(project+path,{method:'POST',headers,body:JSON.stringify(data),
    credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',
    signal:AbortSignal.any([signal,AbortSignal.timeout(15000)])});
  if(!response.ok)throw Object.assign(Error('Request denied'),{status:response.status});
  if(response.status!==204)return response.json();
}
async function verify(s){
  // The RPC checks membership first. Ratings are constrained to 1–5.
  const result=await post('/rest/v1/rpc/review_queue',{stars:0,service:null,page_no:0},s.token);
  if(!Array.isArray(result?.items)||result.items.length||!Number.isSafeInteger(result.pending)
    ||result.pending<0||s.until<=Date.now())throw Error('Access denied');
}
async function logout(){
  const token=active?.token;
  lock();
  clear();
  message.textContent='Keluar…';
  try{
    if(token)await post('/auth/v1/logout?scope=local',{},token,AbortSignal.timeout(3000));
  }catch{/* Local credentials have already been removed. */}
  location.replace('/admin/');
}
export function requireSession(){
  if(!authorized())throw Error('Sesi berakhir. Masuk kembali.');
  return controller.signal;
}
export async function reviewRequest(name,body){
  if(!['review_queue','review_moderate'].includes(name))throw Error();
  requireSession();
  const value=await post('/rest/v1/rpc/'+name,body,active.token);
  requireSession();
  return value;
}
export function denied(){
  if(!controller.signal.aborted)leave('denied');
}
function showLogin(text){
  clear();
  panel.hidden=true;
  message.textContent=text;
  form.hidden=false;
  form.querySelector('button').disabled=false;
}
export async function protect(start,stop=()=>{}){
  cleanup=stop;
  const params=new URLSearchParams(location.search);
  if(hub && params.get('login')==='fresh'){
    clear();
    history.replaceState(null,'','/admin/');
  }
  const next=hub && params.get('login')!=='fresh'?routes.get(params.get('next')):null;
  const out=document.getElementById('out');
  if(out)out.onclick=logout;
  addEventListener('pagehide',lock);
  document.addEventListener('visibilitychange',()=>{
    if(active&&!authorized())leave();
  });
  // Never restore an editor, a queue or a previous identity from a cached page.
  addEventListener('pageshow',e=>{if(e.persisted){lock();location.reload();}});
  if(!ready||self!==top||window.opener||(!tool&&!hub)){
    if(self===top)clear();
    message.textContent='Buka Pusat Admin langsung di tab tersendiri.';
    return;
  }
  const activate=async (s,fresh=false)=>{
    await verify(s);
    if(controller.signal.aborted)return;
    if(fresh)sessionStorage.setItem(key,JSON.stringify(s));
    active=s;
    requireSession();
    if(next){location.replace(next);return;}
    timer=setTimeout(()=>leave(),s.until-Date.now());
    message.textContent='';
    if(form)form.hidden=true;
    start();
    panel.hidden=false;
  };
  const failure='Akses gagal. Periksa akun moderator dan koneksi, lalu coba lagi.';
  if(hub){
    form.onsubmit=async event=>{
      event.preventDefault();
      const button=form.querySelector('button');
      if(button.disabled)return;
      button.disabled=true;
      message.textContent='Memeriksa akses…';
      const started=Date.now();
      let granted='';
      try{
        const request=post('/auth/v1/token?grant_type=password',{
          email:form.elements[0].value.trim(),password:form.elements[1].value
        });
        form.reset();
        const {access_token:token,expires_in:seconds}=await request;
        if(typeof token!=='string'||!token.trim()||!Number.isFinite(seconds)||seconds<=0)throw Error();
        granted=token;
        const s={token,until:started+Math.floor(Math.min(seconds,3600)*1000)};
        if(controller.signal.aborted)return;
        await activate(s,true);
        if(authorized())out.focus();
      }catch(error){
        if(granted)post('/auth/v1/logout?scope=local',{},granted,AbortSignal.timeout(3000)).catch(()=>{});
        if(controller.signal.aborted)return;
        const reason=granted && error.status===403?'Login berhasil, tetapi pemeriksaan izin moderator gagal. Hubungi pengelola.':
          error.status===429?'Terlalu banyak percobaan. Tunggu sebelum mencoba lagi.':
          !granted && [400,401,403].includes(error.status)?'Masuk gagal. Periksa email dan kata sandi moderator atau gunakan tautan pemulihan.':
          'Akses gagal. Koneksi atau layanan masuk bermasalah. Coba lagi nanti.';
        showLogin(reason);
        form.elements[0].focus();
      }
    };
  }
  try{
    const s=read();
    if(s){await activate(s);return;}
    if(!hub){leave('login');return;}
    showLogin(params.get('reason')==='denied'?failure:params.get('reason')==='expired'?'Sesi berakhir. Silakan masuk kembali.':'');
  }catch{
    if(controller.signal.aborted)return;
    if(hub)showLogin(failure);else denied();
  }
}

// Browser preference only, never a role check. Use the subject of the token
// already verified by the RPC. No email or raw user ID in editor preferences.
export async function catalogProfile(){
  if(tool!=='catalog'||!authorized())return '';
  try{
    const payload=active.token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
    const {sub}=JSON.parse(atob(payload));
    if(typeof sub!=='string'||!sub)return '';
    const bytes=new TextEncoder().encode('zl.catalog:'+project+':'+sub);
    return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))));
  }catch{return '';}
}
