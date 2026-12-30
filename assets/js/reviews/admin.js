import {ready,api,options,serviceName} from './shared.js';
const $=id=>document.getElementById(id);
const login=$('login').querySelector('form'), labels={pending:'Menunggu',published:'Terbit',rejected:'Ditolak',archived:'Arsip'};
let token='',page=0,busy=false,timer;
options($('service'));
for(let i=1;i<=5;i++) $('rating').add(new Option(i+' / 5',i));
const say=s=>$('notice').textContent=s;
function clear() {
  clearTimeout(timer);
  token='';
  page=0;
  $('items').replaceChildren();
  $('pending').textContent='0';
  $('queue').hidden=$('out').hidden=true;
  $('login').hidden=false;
  login.reset();
}
function row(r) {
  const d=document.createElement('details');
  d.className='rv-card';
  const add=(tag,text)=>{
    const el=document.createElement(tag);
    el.textContent=text;
    d.append(el);
    return el;
  };
  add('summary',[r.rating+' / 5',r.customer_name,r.company_name,serviceName(r.service_type),labels[r.moderation_status]].filter(Boolean).join('  ·  '));
  add('p',[r.publication_consent?'Izin publikasi diberikan':'Pribadi · tanpa izin publikasi',r.language.toUpperCase(),new Date(r.created_at).toLocaleString('id-ID')].join('  ·  '));
  add('blockquote',r.review_text);
  const commands=add('div','');
  commands.className='commands';
  for(const [action,name] of Object.entries({published:'Terbitkan',pending:'Tarik publikasi',rejected:'Tolak',archived:'Arsipkan'})) {
    if(action===r.moderation_status || (action==='pending' && r.moderation_status!=='published')) continue;
    const button=document.createElement('button');
    button.textContent=name;
    button.disabled=action==='published' && !r.publication_consent;
    button.onclick=()=>run(async()=>{
      if(!confirm(name+' — '+r.customer_name+'?')) return;
      const changed=await api('/rest/v1/rpc/review_moderate',{entry_id:r.id,version_at:r.updated_at,action},token);
      await load();
      say(changed===true?'Status diperbarui.':'Status belum berubah. Periksa izin dan versi terbaru.');
    });
    commands.append(button);
  }
  return d;
}
async function load() {
  const result=await api('/rest/v1/rpc/review_queue',{stars:Number($('rating').value)||null,
    service:$('service').value||null,page_no:page},token);
  if (!token) return;
  $('pending').textContent=result.pending;
  $('items').replaceChildren(...result.items.slice(0,20).map(row));
  if(!result.items.length) $('items').textContent='Tidak ada ulasan.';
  $('prev').disabled=page===0;
  $('next').disabled=result.items.length<=20;
  $('login').hidden=true;
  $('queue').hidden=$('out').hidden=false;
}
async function run(fn) {
  if(busy) return;
  busy=true;
  $('queue').inert=login.inert=true;
  say('Memuat…');
  try {await fn();if($('notice').textContent==='Memuat…')say('');}
  catch (error) {
    const session=token;
    clear();
    if(session) api('/auth/v1/logout?scope=local',{},session).catch(()=>{});
    if(session && error.message==='403') say('Login berhasil, tetapi pemeriksaan izin moderator gagal. Periksa izin akun dengan pengelola.');
    else if(session) say('Pemeriksaan akses atau operasi gagal. Masuk lagi dan periksa status terbaru.');
    else if(error.message==='429') say('Terlalu banyak percobaan. Tunggu sebelum mencoba lagi.');
    else if(['400','401','403'].includes(error.message)) say('Masuk gagal. Periksa email dan kata sandi moderator atau gunakan tautan pemulihan.');
    else say('Koneksi atau layanan masuk bermasalah. Coba lagi nanti.');
  }
  finally {busy=false;$('queue').inert=login.inert=false;}
}
login.onsubmit=e=>{
  e.preventDefault();
  run(async()=>{
    const {access_token,expires_in}=await api('/auth/v1/token?grant_type=password',{
      email:login.elements[0].value,password:login.elements[1].value});
    login.reset();
    if(!access_token) throw Error();
    token=access_token;
    timer=setTimeout(clear,Math.min(expires_in,3600)*1000);
    await load();
  });
};
$('out').onclick=()=>{
  const session=token;
  clear();say('');
  api('/auth/v1/logout?scope=local',{},session).catch(()=>{});
};
for(const id of ['rating','service']) $(id).onchange=()=>run(()=>{page=0;return load();});
$('prev').onclick=()=>run(()=>{page--;return load();});
$('next').onclick=()=>run(()=>{page++;return load();});
$('reload').onclick=()=>run(load);
addEventListener('pagehide',clear);
if (ready && self===top) login.querySelector('button').disabled=false;
else say('Moderasi belum tersedia di halaman ini.');
