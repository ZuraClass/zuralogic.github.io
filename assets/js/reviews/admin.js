import {options,serviceName} from './shared.js';
import {protect,reviewRequest,denied,authorized} from './session.js';
const $=id=>document.getElementById(id);
const labels={pending:'Menunggu',published:'Terbit',rejected:'Ditolak',archived:'Arsip'};
let page=0,busy=false;
const say=s=>$('notice').textContent=s;
function clear(){
  page=0;
  $('items').replaceChildren();
  $('pending').textContent='0';
  $('queue').hidden=$('out').hidden=true;
  say('');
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
      const changed=await reviewRequest('review_moderate',{entry_id:r.id,version_at:r.updated_at,action});
      await load();
      say(changed===true?'Status diperbarui.':'Status belum berubah. Periksa izin dan versi terbaru.');
    });
    commands.append(button);
  }
  return d;
}
async function load() {
  const result=await reviewRequest('review_queue',{stars:Number($('rating').value)||null,
    service:$('service').value||null,page_no:page});
  if (!authorized()) return;
  $('pending').textContent=result.pending;
  $('items').replaceChildren(...result.items.slice(0,20).map(row));
  if(!result.items.length) $('items').textContent='Tidak ada ulasan.';
  $('prev').disabled=page===0;
  $('next').disabled=result.items.length<=20;
  $('queue').hidden=$('out').hidden=false;
}
async function run(fn) {
  if(busy) return;
  busy=true;
  $('queue').inert=true;
  say('Memuat…');
  try {await fn();if($('notice').textContent==='Memuat…')say('');}
  catch {denied();}
  finally {busy=false;$('queue').inert=false;}
}
protect(()=>{
  options($('service'));
  for(let i=1;i<=5;i++) $('rating').add(new Option(i+' / 5',i));
  for(const id of ['rating','service']) $(id).onchange=()=>run(()=>{page=0;return load();});
  $('prev').onclick=()=>run(()=>{page--;return load();});
  $('next').onclick=()=>run(()=>{page++;return load();});
  $('reload').onclick=()=>run(load);
  $('out').hidden=false;
  run(load);
},clear);
