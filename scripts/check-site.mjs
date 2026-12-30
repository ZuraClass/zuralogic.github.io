// From repository root: node scripts/check-site.mjs
// Dependency-free static release gate. It does not replace browser, PSI or live checks.
import fs from 'node:fs';
const origin='https://zuralogic.com';
const read=p=>fs.readFileSync(p,'utf8');
const exists=p=>fs.existsSync(p);
const fileFor=p=>p==='/'?'index.html':p.endsWith('/')?p.slice(1)+'index.html':p.slice(1);
const getAttr=(tag,key)=>tag.match(new RegExp('(?:^|\\s)'+key+'="([^"]*)"','i'))?.[1];
const plain=s=>s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,m=>m.match(/^<script\b[^>]*>/i)[0]).replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<!--[\s\S]*?-->/g,'');
const allURLs=xml=>[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
function auditSite(read,exists,selected){
 const errors=[],xml=read('sitemap.xml'),urls=allURLs(xml),urlSet=new Set(urls),cache=new Map();
 const fail=(file,message)=>errors.push(file+': '+message);
 const load=path=>{if(!cache.has(path)){const html=read(path),body=plain(html),ids=[...body.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);cache.set(path,{html,body,ids});}return cache.get(path);};
 if(!urls.length||urls.length!==urlSet.size)fail('sitemap.xml','Empty or duplicate URLs');
 const targets=selected||urls;
 for(const url of targets){
  if(!url.startsWith(origin+'/')){fail('sitemap.xml','Unexpected URL '+url);continue;}
  const path=fileFor(url.slice(origin.length));
  if(!exists(path)){fail(path,'Missing sitemap destination');continue;}
  const {html,body,ids}=load(path);
  const canonical=[...html.matchAll(/<link\b[^>]*>/gi)].filter(m=>getAttr(m[0],'rel')==='canonical').map(m=>getAttr(m[0],'href'));
  if(canonical.length!==1||canonical[0]!==url)fail(path,'Invalid canonical');
  if((body.match(/<h1\b/gi)||[]).length!==1)fail(path,'Expected one H1');
  if(new Set(ids).size!==ids.length)fail(path,'Duplicate static HTML ID');
  const robots=[...html.matchAll(/<meta\b[^>]*>/gi)].find(m=>getAttr(m[0],'name')==='robots');
  if(robots&&/noindex/i.test(getAttr(robots[0],'content')||''))fail(path,'Noindex URL in sitemap');
  const alternates=[...html.matchAll(/<link\b[^>]*>/gi)].filter(m=>getAttr(m[0],'hreflang')).map(m=>[getAttr(m[0],'hreflang'),getAttr(m[0],'href')]);
  if(alternates.length){
   const base=url.startsWith(origin+'/en/')?origin+url.slice((origin+'/en').length):url;
   const expected={id:base,en:origin+'/en'+base.slice(origin.length),'x-default':base};
   if(alternates.length!==3||new Set(alternates.map(a=>a[0])).size!==3||alternates.some(([lang,href])=>expected[lang]!==href||!urlSet.has(href)))fail(path,'Invalid ID/EN/x-default cluster');
   for(const [,href] of alternates){
    if(!href||!urlSet.has(href))continue;
    const dest=fileFor(href.slice(origin.length));
    if(!exists(dest)){fail(path,'Missing alternate '+href);continue;}
    const links=[...load(dest).html.matchAll(/<link\b[^>]*>/gi)].filter(m=>getAttr(m[0],'hreflang')).map(m=>getAttr(m[0],'href'));
    if(!links.includes(url))fail(path,'Missing reciprocal hreflang '+href);
   }
  }
  for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
   try{
    if(m[1].includes('application/ld+json')){
     const schema=JSON.parse(m[2]);
     if(path==='index.html'||path==='en/index.html'){
      const serviceRoot=origin+(path==='en/index.html'?'/en':'')+'/services/';
      for(const node of schema['@graph']||[schema]){
       if(node['@type']!=='Service')continue;
       if(!urlSet.has(node.url)||!node.url.startsWith(serviceRoot)||node['@id']!==node.url+'#service'){
        fail(path,'Service must reference its localized detail URL and identifier: '+node.url);
       }
      }
     }
    }else if(!/\bsrc=|type=["']module/.test(m[1]))new Function(m[2]);
   }
   catch(e){fail(path,'Script/JSON-LD syntax: '+e.message);}
  }
  for(const m of body.matchAll(/<(?:a|img|script|link|iframe|source)\b[^>]*>/gi)){
   const href=getAttr(m[0],'href')||getAttr(m[0],'src');
   if(!href)continue;
   let local=href.startsWith(origin+'/')?href.slice(origin.length):href;
   if(local.startsWith('#')){
    const id=local.slice(1);if(id&&!ids.includes(id))fail(path,'Missing local anchor '+local);continue;
   }
   if(!local.startsWith('/')||local.startsWith('//'))continue;
   const [pathname,hash='']=local.split('#'),target=fileFor(pathname.split('?')[0]);
   if(!exists(target)){fail(path,'Missing local path '+href);continue;}
   if(hash&&target.endsWith('.html')&&!load(target).ids.includes(hash))fail(path,'Missing destination anchor '+href);
  }
 }
 for(const p of ['admin/index.html','admin/recovery/index.html','auth/index.html','catalog/index.html','insights-admin/index.html','review-admin/index.html']){
  if(!exists(p)||!/<meta\b[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(read(p)))fail(p,'Admin/auth must remain noindex');
 }
 if(exists('admin/index.html')){
  const hub=load('admin/index.html').body;
  if(!/<meta name="robots" content="noindex, nofollow">/.test(hub)||/<iframe\b/i.test(hub)
    ||!hub.includes('id="protected" hidden')||!hub.includes('id="moderator" method="post" hidden')
    ||!hub.includes('src="/assets/js/reviews/hub.js"'))
   fail('admin/index.html','Keep the moderator gate closed by default and excluded from indexing');
  for(const tool of ['catalog','insights-admin','review-admin']){
   const file=tool+'/index.html';
   if(!hub.includes('href="/'+tool+'/"')||!exists(file)||!load(file).body.includes('href="/admin/"')||!load(file).body.includes('id="protected" hidden'))
    fail(file,'Missing admin round trip');
  }
  for(const url of urls){
   const path=fileFor(new URL(url).pathname);
   if(path==='admin/index.html'||(exists(path)&&load(path).body.includes('href="/admin/"')))
    fail(path,'Keep the admin directory out of public navigation and sitemap');
  }
 }
 return {checked:targets.length,total:urls.length,errors};
}
const report=auditSite(read,exists);
if(report.errors.length){console.error(report.errors.join('\n'));console.error('Failed: '+report.errors.length+' issues.');process.exitCode=1;}
else console.log('PASS: '+report.checked+' sitemap pages, canonical, hreflang, static internal links/anchors, inline JS and JSON-LD; admin noindex.');

// These regressions can also be introduced by a CMS regeneration.
const snapshot = JSON.parse(read('data/youtube.json'));
if (!snapshot.channel?.url || !Array.isArray(snapshot.latest) || !Array.isArray(snapshot.popular)) {
  throw Error('Invalid YouTube channel snapshot');
}
for (const url of allURLs(read('sitemap.xml'))) {
  const html = read(fileFor(url.slice(origin.length)));
  if (/cdn\.tailwindcss\.com|fonts\.(?:googleapis|gstatic)\.com|\/assets\/js\/aurora\.js/.test(html)) {
    throw Error('Runtime dependency or removed motion script in ' + url);
  }
  const service = /^\/(en\/)?services\/website-development\/$/.test(url.slice(origin.length));
  const sheet = service ? 'assets/dist/website-development.css' : 'assets/css/fonts.css';
  if (service) {
    const css = read(sheet);
    for (const font of ['inter','sora','jetbrains-mono']) {
      const path = 'assets/dist/' + font + '.woff2';
      if (!exists(path) || !css.split('@font-face').slice(1).some(rule =>
        rule.split('}')[0].includes('url(/' + path + ')'))) {
        throw Error('Missing bundled local font ' + path);
      }
    }
    if (!/<link rel="stylesheet" href="\/assets\/dist\/website-development\.css\?v=[a-f0-9]{12}">/.test(html) ||
        !html.includes('<script defer src="/assets/js/locale.js')) {
      throw Error('Website Development critical resources changed in ' + url);
    }
  }
  if (!html.includes('/' + sheet) || !html.includes('data-zl-aurora=')) {
    throw Error('Missing local fonts or theme in ' + url);
  }
}
const discovery = JSON.parse(read('ai-catalog.json'));
if (!discovery.entries?.some(entry => entry.url === origin + '/sitemap.xml')) {
  throw Error('Missing sitemap in the resource catalog');
}
for (const file of ['index.html','en/index.html']) {
  if (!read(file).includes('rel="ai-catalog" href="/ai-catalog.json"')) {
    throw Error('Missing resource catalog link in ' + file);
  }
}
