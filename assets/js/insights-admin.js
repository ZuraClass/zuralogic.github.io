/* Editorial admin: no backend, no credential persistence, no force pushes. */
import {protect,authorized,requireSession} from './reviews/session.js';
protect(()=>{
'use strict';
const $=id=>document.getElementById(id),I=window.ZLInsights,L=window.ZLLocale,G=window.ZLProductPages;
const repo='ZuraClass/zuralogic.github.io',api='https://api.github.com/repos/'+repo;
const clone=x=>JSON.parse(JSON.stringify(x)),blank=()=>['',''];
const initialCovers=['hub','website-brief-checklist','website-redesign-checklist','choose-business-app-platform','business-automation-first-workflow','pos-vs-store-management'].map(x=>'/assets/insights/'+x+'.svg');
let token='',branch='',snapshot=null,draft=null,editing=null,upload=null,dirty=false,busy=false;
function status(id,msg,error=false){const el=$(id);el.textContent=msg;el.className=error?'cms-error':'cms-ok';}
async function request(path,{method='GET',body,raw=false}={}){
 if(!token)throw Error('Hubungkan GitHub dahulu.');
 if(!path.startsWith('/'))throw Error('Invalid API path.');
 const res=await fetch(api+path,{method,signal:requireSession(),cache:'no-store',headers:{Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 if(!res.ok)throw Error('GitHub HTTP '+res.status+' — '+(res.status===401?'Token tidak valid.':res.status===403?'Periksa izin Contents dan pembatasan branch.':res.status===409||res.status===422?'Perubahan bersamaan atau branch dilindungi. Muat ulang sebelum mencoba.':'Periksa branch, izin dan file repository.'));
 return raw?res.text():res.json();
}
const ref=()=>'/git/ref/heads/'+encodeURIComponent(branch);
const read=(p,sha)=>request('/contents/'+p.split('/').map(encodeURIComponent).join('/')+'?ref='+encodeURIComponent(sha),{raw:true});
function setBusy(on){busy=on;$('editorFields').disabled=on;$('newArticle').disabled=on;$('connect').disabled=on||!!token;$('disconnect').disabled=on;$('articleList').querySelectorAll('button').forEach(b=>b.disabled=on);}
async function load(){
 const head=(await request(ref())).object.sha;
 const [raw,home,xml,prod]=await Promise.all(['data/insights.json','index.html','sitemap.xml','data/products.json'].map(p=>read(p,head)));
 const data=JSON.parse(raw),products=JSON.parse(prod).products,productRoutes=products.filter(p=>G.published(p)&&L.complete(p)).map(G.href);
 const paths=[...xml.matchAll(/<loc>https:\/\/zuralogic\.com([^<]*)<\/loc>/g)].map(m=>m[1]);
 I.validate(data,paths);
 snapshot={head,data,home,xml,productRoutes,paths};
}
function make(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function field(parent,label,value,onChange,rows=1,max=500){const l=make('label',label),el=make(rows===1?'input':'textarea');if(rows!==1)el.rows=rows;el.maxLength=max;el.value=value||'';el.addEventListener('input',()=>{onChange(el.value);mark();});l.append(el);parent.append(l);return el;}
function pairFields(parent,label,pair,rows,max){const box=make('div',undefined,'cms-two');field(box,label+' — ID',pair[0],v=>pair[0]=v,rows,max);field(box,label+' — EN',pair[1],v=>pair[1]=v,rows,max);parent.append(box);}
function mark(){dirty=true;$('editingState').textContent='Draft belum terbit';$('previewPanel').hidden=true;}
function keep(){return !dirty||confirm('Draft belum terbit. Buang perubahan pada tab ini?');}
function list(){
 $('articleList').replaceChildren();
 snapshot.data.articles.forEach(a=>{const btn=make('button',a.title[0],'cms-item');btn.type='button';btn.setAttribute('aria-pressed',String(a.slug===editing));btn.disabled=busy;btn.addEventListener('click',()=>{if(!busy&&keep())select(a);});$('articleList').append(btn);});
}
function fresh(){return {slug:'',title:blank(),category:blank(),summary:blank(),sections:[['','','','']],links:[],sources:[],visual:{cover:initialCovers[0],alt:blank(),caption:blank(),steps:[blank(),blank(),blank()]}};}
function select(a){
 editing=a?.slug||null;draft=a?clone(a):fresh();upload=null;dirty=false;$('previewPanel').hidden=true;$('imageFile').value='';$('slug').value=draft.slug;$('slug').readOnly=!!editing;$('editorTitle').textContent=editing?'Edit artikel':'Artikel baru';$('editingState').textContent=editing?'Versi terbit':'Draft baru';status('editorStatus','');renderFields();list();
}
function group(parent,title,remove){const box=make('div',undefined,'cms-group'),row=make('div',undefined,'cms-row');row.append(make('strong',title));if(remove){const button=make('button','Hapus','secondary');button.type='button';button.addEventListener('click',remove);row.append(button);}box.append(row);parent.append(box);return box;}
function renderCover(){
 const choices=[...new Set([...initialCovers,...snapshot.data.articles.map(a=>a.visual.cover),draft.visual.cover,...(upload?[upload.path]:[])])];
 const el=$('cover');el.replaceChildren();choices.forEach(p=>{const o=make('option',p.split('/').pop());o.value=p;el.append(o);});el.value=draft.visual.cover;$('coverPreview').src=upload&&draft.visual.cover===upload.path?upload.dataURL:draft.visual.cover;
}
function renderSections(){
 const root=$('sections');root.replaceChildren();
 draft.sections.forEach((s,i)=>{const box=group(root,'Bagian '+(i+1),draft.sections.length>1?()=>{draft.sections.splice(i,1);renderSections();mark();}:null);const grid=make('div',undefined,'cms-two');field(grid,'Judul ID',s[0],v=>s[0]=v,1,200);field(grid,'Judul EN',s[1],v=>s[1]=v,1,200);field(grid,'Isi ID',s[2],v=>s[2]=v,7,10000);field(grid,'Isi EN',s[3],v=>s[3]=v,7,10000);box.append(grid);});
}
function renderLinks(){
 const root=$('links');root.replaceChildren();draft.links.forEach((s,i)=>{const box=group(root,'Link '+(i+1),()=>{draft.links.splice(i,1);renderLinks();mark();});field(box,'URL internal (mis. /services/)',s[0],v=>s[0]=v,1,600);const grid=make('div',undefined,'cms-two');field(grid,'Label ID',s[1],v=>s[1]=v,1,180);field(grid,'Label EN',s[2],v=>s[2]=v,1,180);box.append(grid);});
 const source=$('sources');source.replaceChildren();draft.sources.forEach((s,i)=>{const box=group(source,'Referensi '+(i+1),()=>{draft.sources.splice(i,1);renderLinks();mark();});field(box,'URL HTTPS',s[0],v=>s[0]=v,1,1000);field(box,'Nama sumber',s[1],v=>s[1]=v,1,200);});
}
function renderFields(){
 $('basicFields').replaceChildren();pairFields($('basicFields'),'Judul',draft.title,1,200);pairFields($('basicFields'),'Kategori',draft.category,1,100);pairFields($('basicFields'),'Ringkasan',draft.summary,3,500);
 $('visualFields').replaceChildren();pairFields($('visualFields'),'Alt text',draft.visual.alt,2,250);pairFields($('visualFields'),'Caption diagram',draft.visual.caption,2,300);draft.visual.steps.forEach((p,i)=>pairFields($('visualFields'),'Langkah '+(i+1),p,1,120));
 renderCover();renderSections();renderLinks();
}
function candidate(){const next=clone(snapshot.data),a=clone(draft);a.slug=$('slug').value.trim();if(editing&&a.slug!==editing)throw Error('Slug terbit tidak dapat diubah.');const idx=next.articles.findIndex(x=>x.slug===editing);if(editing&&idx<0)throw Error('Artikel tidak ditemukan.');if(!editing&&next.articles.some(x=>x.slug===a.slug))throw Error('Slug sudah digunakan.');if(idx<0)next.articles.push(a);else next.articles[idx]=a;I.validate(next,snapshot.paths);return {next,a};}
function showPreview(lang){
 try{const {next,a}=candidate();let html=I.build(next,I.shellFrom(snapshot.home),lang,a,snapshot.productRoutes).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');if(upload&&a.visual.cover===upload.path)html=html.split(upload.path).join(upload.dataURL);
 $('preview').srcdoc=html;$('previewPanel').hidden=false;$('previewPanel').scrollIntoView({behavior:'smooth',block:'start'});status('editorStatus','Preview '+lang.toUpperCase()+' siap.');}catch(e){status('editorStatus',e.message,true);}
}
async function prepareImage(file){
 if(!file)return;
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8*1024*1024)throw Error('Gunakan JPG, PNG atau WebP maksimal 8 MB.');
 const bitmap=await createImageBitmap(file);try{
  if(bitmap.width<160||bitmap.height<90||bitmap.width*bitmap.height>40000000)throw Error('Resolusi gambar tidak sesuai.');
  const c=document.createElement('canvas');c.width=960;c.height=540;const ctx=c.getContext('2d');ctx.fillStyle='#09152a';ctx.fillRect(0,0,960,540);
  const scale=Math.max(960/bitmap.width,540/bitmap.height),w=bitmap.width*scale,h=bitmap.height*scale;ctx.drawImage(bitmap,(960-w)/2,(540-h)/2,w,h);
  const blob=await new Promise(ok=>c.toBlob(ok,'image/webp',.86));if(!blob||blob.type!=='image/webp')throw Error('Browser tidak mendukung ekspor WebP.');
  const bytes=await blob.arrayBuffer(),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,24);
  const dataURL=await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=no;fr.readAsDataURL(blob);});
  upload={path:'/assets/insights/cover-'+hash+'.webp',base64:dataURL.split(',')[1],dataURL};draft.visual.cover=upload.path;renderCover();mark();
 }finally{bitmap.close();}
}
async function publish(){
 if(busy)return;let next,a,files;
 try{({next,a}=candidate());files=I.publication(next,snapshot.home,snapshot.xml,snapshot.productRoutes);}catch(e){status('editorStatus',e.message,true);return;}
 if(!confirm('Publikasikan "'+a.title[0]+'" dalam ID dan EN ke branch '+branch+'? Perubahan ini membuat satu commit GitHub.'))return;
 setBusy(true);status('editorStatus','Memeriksa branch dan menyiapkan publikasi…');
 try{
  const head=(await request(ref())).object.sha;if(head!==snapshot.head)throw Error('Branch berubah sejak editor dibuka. Ekspor draft jika perlu, lalu hubungkan ulang untuk menghindari menimpa perubahan.');
  const c=await request('/git/commits/'+head);
  const entries=files.map(f=>({path:f.path,mode:'100644',type:'blob',content:f.text}));
  if(upload&&a.visual.cover===upload.path){const blob=await request('/git/blobs',{method:'POST',body:{content:upload.base64,encoding:'base64'}});entries.push({path:upload.path.slice(1),mode:'100644',type:'blob',sha:blob.sha});}
  const tree=await request('/git/trees',{method:'POST',body:{base_tree:c.tree.sha,tree:entries}});
  const commit=await request('/git/commits',{method:'POST',body:{message:'content(insights): publish '+a.slug+' (ID/EN)',tree:tree.sha,parents:[head]}});
  if((await request(ref())).object.sha!==head)throw Error('Branch berubah selama publikasi. Tidak ada perubahan ref; muat ulang editor.');
  await request('/git/refs/heads/'+encodeURIComponent(branch),{method:'PATCH',body:{sha:commit.sha,force:false}});
  dirty=false;upload=null;snapshot={...snapshot,head:commit.sha,data:next,xml:files.find(f=>f.path==='sitemap.xml').text};snapshot.paths=[...snapshot.xml.matchAll(/<loc>https:\/\/zuralogic\.com([^<]*)<\/loc>/g)].map(m=>m[1]);select(a);status('editorStatus','Commit berhasil: '+commit.sha.slice(0,8)+'. Deployment dan indexing belum diverifikasi.');
 }catch(e){status('editorStatus',e.message,true);}finally{setBusy(false);}
}
$('connectForm').addEventListener('submit',async e=>{
 e.preventDefault();if(busy||token||!keep())return;branch=$('branch').value.trim();token=$('token').value.trim();$('token').value='';
 if(!branch||!token){status('status','Branch dan token wajib diisi.',true);return;}
 setBusy(true);$('workspace').hidden=true;status('status','Memuat repository…');
 try{await load();$('workspace').hidden=false;$('disconnect').hidden=false;$('branch').disabled=true;$('token').disabled=true;select(snapshot.data.articles[0]);status('status','Terhubung: '+branch+' @ '+snapshot.head.slice(0,8));}
 catch(e){token='';snapshot=null;status('status',e.message,true);}finally{setBusy(false);if(token)$('connect').disabled=true;}
});
$('disconnect').addEventListener('click',()=>{if(busy||!keep())return;token='';snapshot=null;draft=null;upload=null;dirty=false;$('workspace').hidden=true;$('previewPanel').hidden=true;$('preview').srcdoc='';$('disconnect').hidden=true;$('branch').disabled=false;$('token').disabled=false;$('connect').disabled=false;status('status','Koneksi ditutup.');});
$('newArticle').addEventListener('click',()=>{if(!busy&&keep())select(null);});
$('slug').addEventListener('input',()=>{draft.slug=$('slug').value;mark();});
$('cover').addEventListener('change',()=>{draft.visual.cover=$('cover').value;renderCover();mark();});
$('imageFile').addEventListener('change',async()=>{if(busy)return;const file=$('imageFile').files[0];if(!file)return;setBusy(true);try{await prepareImage(file);status('editorStatus','Cover disiapkan. File baru akan masuk commit saat publikasi.');}catch(e){status('editorStatus',e.message,true);}finally{$('imageFile').value='';setBusy(false);$('connect').disabled=!!token;}});
$('addSection').addEventListener('click',()=>{if(draft.sections.length<24){draft.sections.push(['','','','']);renderSections();mark();}});
$('addLink').addEventListener('click',()=>{if(draft.links.length<20){draft.links.push(['','','']);renderLinks();mark();}});
$('addSource').addEventListener('click',()=>{if(draft.sources.length<20){draft.sources.push(['','']);renderLinks();mark();}});
$('previewID').addEventListener('click',()=>showPreview('id'));$('previewEN').addEventListener('click',()=>showPreview('en'));$('closePreview').addEventListener('click',()=>{$('previewPanel').hidden=true;$('preview').srcdoc='';});
$('exportDraft').addEventListener('click',()=>{const a=clone(draft);a.slug=$('slug').value.trim();const payload={article:a,...(upload&&a.visual.cover===upload.path?{pendingImage:upload}:{} )};const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const link=make('a');link.href=url;link.download='insights-draft.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
$('importDraft').addEventListener('change',async()=>{
 const file=$('importDraft').files[0];if(!file||busy)return;if(!keep()){$('importDraft').value='';return;}
 setBusy(true);const old={draft,editing,upload,dirty};
 try{
  if(file.size>3*1024*1024)throw Error('Draft JSON terlalu besar.');
  const payload=JSON.parse(await file.text()),a=payload.article;
  const tuple=(x,n,max)=>Array.isArray(x)&&x.length===n&&x.every(v=>typeof v==='string'&&v.length<=max);
  const rows=(x,n,max,count)=>Array.isArray(x)&&x.length<=count&&x.every(v=>tuple(v,n,max));
  if(!a||typeof a.slug!=='string'||a.slug.length>100||!tuple(a.title,2,200)||!tuple(a.category,2,100)||!tuple(a.summary,2,500)||!rows(a.sections,4,10000,24)||!a.sections.length||!rows(a.links,3,1000,20)||!rows(a.sources,2,1000,20)||!a.visual||typeof a.visual.cover!=='string'||!tuple(a.visual.alt,2,250)||!tuple(a.visual.caption,2,300)||!rows(a.visual.steps,2,120,3)||a.visual.steps.length!==3)throw Error('Format draft tidak valid.');
  const existing=snapshot.data.articles.find(x=>x.slug===a.slug);
  const approved=[...initialCovers,...snapshot.data.articles.map(x=>x.visual.cover)];
  if(!approved.includes(a.visual.cover)&&!payload.pendingImage)throw Error('Cover draft tidak tersedia di repository.');
  select(existing||null);draft=clone(a);$('slug').value=a.slug;
  if(payload.pendingImage&&a.visual.cover===payload.pendingImage.path&&!approved.includes(a.visual.cover)){
    const encoded=payload.pendingImage.base64;if(typeof encoded!=='string'||encoded.length>2*1024*1024||!/^[A-Za-z0-9+/=]+$/.test(encoded))throw Error('File cover draft tidak valid.');
    const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
    await prepareImage(new File([bytes],'draft.webp',{type:'image/webp'}));
  }else if(!approved.includes(a.visual.cover))throw Error('Cover draft tidak valid.');
  renderFields();mark();status('editorStatus','Draft diimpor, belum dipublikasikan.');
 }catch(e){draft=old.draft;editing=old.editing;upload=old.upload;dirty=old.dirty;$('slug').value=draft.slug;$('slug').readOnly=!!editing;renderFields();list();$('editingState').textContent=dirty?'Draft belum terbit':'Versi terbit';status('editorStatus',e.message,true);}finally{$('importDraft').value='';setBusy(false);}
});
$('publish').addEventListener('click',publish);
window.addEventListener('beforeunload',e=>{if(authorized()&&dirty){e.preventDefault();e.returnValue='';}});
});
