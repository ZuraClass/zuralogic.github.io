/* Static Insights renderer. Content lives in data/insights.json. */
(function(root){
'use strict';
const origin='https://zuralogic.com',esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bi=(id,en)=>'<span data-en="'+esc(en)+'">'+esc(id)+'</span>';
const pair=a=>bi(a[0],a[1]);
const route=a=>'/insights/'+a.slug+'/';
const hubMeta={title:'Panduan Website, Aplikasi & Otomasi Bisnis | Zuralogic',description:'Panduan praktis untuk memilih website, sistem bisnis, aplikasi kasir dan otomasi sesuai kebutuhan usaha.',en:{title:'Business Website, Apps & Automation Guides | Zuralogic',description:'Practical guides to choosing business websites, operational systems, POS apps and automation.'}};
function shellFrom(home){const h=home.match(/<header\b[\s\S]*?<\/header>/i),f=home.match(/<footer\b[\s\S]*?<\/footer>/i);if(!h||!f)throw Error('Homepage shell missing');return {header:h[0].replace(/href="#([^"]+)"/g,'href="/#$1"').replace(/ data-track="[^"]+"/g,''),footer:f[0]};}
const hubImage='/assets/insights/hub.svg';
const safeImage=x=>typeof x==='string'&&/^\/assets\/insights\/[a-z0-9-]+\.(?:svg|webp|png|jpe?g)$/.test(x);
const cover=a=>safeImage(a?.visual?.cover)?a.visual.cover:hubImage;
const alt=(a,lang)=>a?.visual?.alt?.[lang==='en'?1:0]||(lang==='en'?'Illustration of business technology':'Ilustrasi teknologi bisnis');
function picture(a,lang,priority=false){return '<img class="insights-visual" src="'+esc(cover(a))+'" alt="'+esc(alt(a,lang))+'" width="960" height="540" '+(priority?'fetchpriority="high"':'loading="lazy"')+' decoding="async">';}
function diagram(a){return a.visual?.steps?.length?'<figure class="insights-diagram"><figcaption>'+bi('Ringkasan alur','Workflow at a glance')+'</figcaption><ol>'+a.visual.steps.map((p,n)=>'<li><span class="insights-step-no">'+String(n+1).padStart(2,'0')+'</span><strong>'+pair(p)+'</strong></li>').join('')+'</ol><p>'+pair(a.visual.caption)+'</p></figure>':'';}
function card(a,lang){return '<article class="insights-card"><a class="insights-card-image" href="'+route(a)+'" aria-label="'+esc(a.title[lang==='en'?1:0])+'">'+picture(a,lang)+'</a><span class="insights-kicker">'+pair(a.category)+'</span><h2><a href="'+route(a)+'">'+pair(a.title)+'</a></h2><p>'+pair(a.summary)+'</p><a class="insights-link" href="'+route(a)+'">'+bi('Baca panduan','Read guide')+' ↗</a></article>';}
// Guides that explicitly cite this example provide relevant next reading.
function related(articles,current){
 const others=articles.filter(x=>x.slug!==current.slug);
 const referring=others.filter(x=>x.links.some(([href])=>href.split('#')[0]===route(current)));
 return (referring.length?referring:others).slice(0,3);
}
// Existing section text can contain bilingual spreadsheet rows, one per line:
// cell | label | displayed value | optional formula. Never evaluate expressions.
function sheetRows(section){
 const parse=text=>text.trim().split(/\r?\n/).map(row=>row.split('|').map(cell=>cell.trim()));
 const id=parse(section[2]),en=parse(section[3]);
 const valid=row=>/^[A-Z]{1,3}[1-9]\d*$/.test(row[0])&&
  (row.length===3||row.length===4&&row[3].startsWith('='))&&row.every(Boolean);
 if(id.length<2||id.length!==en.length||!id.every((row,n)=>valid(row)&&valid(en[n])&&
   row[0]===en[n][0]&&row[3]===en[n][3]))return '';
 return '<dl class="sheet-rows">'+id.map(([cell,label,value,formula],n)=>
  '<div><dt><code>'+esc(cell)+'</code> '+bi(label,en[n][1])+'</dt><dd>'+bi(value,en[n][2])+
  (formula?'<code>'+esc(formula)+'</code>':'')+'</dd></div>').join('')+'</dl>';
}
const sheetStyle=`<style>
.insights-body.worked{max-width:820px;padding-top:1rem}
.worked summary{color:#173882;font-weight:700;cursor:pointer;padding:.75rem 0}
.worked a:focus-visible,.worked summary:focus-visible{outline:3px solid currentColor;outline-offset:3px}
.worked nav a{display:block;padding:.4rem;color:#2544aa;text-decoration:underline}
.worked details{margin-bottom:.75rem}
.worked section{scroll-margin-top:95px}
.worked .insights-panel a{font-size:1rem;padding:.3rem 0}
.sheet-rows{margin:0;color:#152c54;line-height:1.45}
.sheet-rows>div{display:flex;align-items:center;justify-content:space-between;gap:.35rem;padding:.55rem .35rem;border-bottom:1px solid #cbd5e1}
.sheet-rows>div:nth-child(even){background:#eff6ff}
.sheet-rows dt,.sheet-rows dd{min-width:0;overflow-wrap:anywhere}
.sheet-rows dd{margin:0;text-align:right;font-weight:700;flex-shrink:0;max-width:50%}
.sheet-rows code{color:#1e4595;font-size:.95rem;font-weight:700}
.sheet-rows dd code{display:block}
@media(max-width:820px){.insights-hero-figure{display:none}}
</style>`;
function articleBody(a,i,tables,worked){
 const contents=a.sections.map((s,n)=>'<a href="#step-'+(n+1)+'">'+bi(s[0],s[1])+'</a>').join('');
 const links=a.links.map(l=>'<a href="'+esc(l[0])+'">'+bi(l[1],l[2])+(worked?'':' ↗')+'</a>').join('');
 const nav='<nav aria-label="'+(i?'Contents':'Daftar isi')+'">';
 const heading=bi('Daftar isi','Contents');
 const steps='<div class="insights-panel"><h2>'+bi('Langkah berikutnya','Next steps')+'</h2>';
 const sections=a.sections.map((s,n)=>'<section id="step-'+(n+1)+'"><h2>'+bi(s[0],s[1])+'</h2>'+
  (tables[n]||'<p>'+bi(s[2],s[3])+'</p>')+'</section>'+
  (n===Math.min(1,a.sections.length-1)?diagram(a):'')).join('');
 const sources=(a.sources.length?'<div class="insights-sources"><h2>'+bi('Referensi resmi','Official references')+'</h2>'+a.sources.map(s=>'<a href="'+esc(s[0])+'">'+esc(s[1])+'</a>').join('')+'</div>':'');
 const article='<article class="insights-article">'+sections;
 if(worked)return '<details><summary>'+heading+'</summary>'+nav+contents+'</nav></details>'+
  article+steps+links+'</div>'+sources+'</article>';
 return '<div class="insights-layout">'+article+sources+'</article><aside class="insights-side">'+nav+
  '<h2>'+heading+'</h2>'+contents+'</nav>'+steps+'<p>'+bi('Gunakan panduan ini untuk mengevaluasi kebutuhan Anda.','Use this guide to evaluate your needs.')+'</p>'+links+'</div></aside></div>';
}
function build(data,shell,lang,a=null,productRoutes=[]){
 const i=lang==='en'?1:0,base=a?route(a):'/insights/',path=(i?'/en':'')+base,url=origin+path;
 const title=a?a.title[i]+' | Zuralogic':i?hubMeta.en.title:hubMeta.title,desc=a?a.summary[i]:i?hubMeta.en.description:hubMeta.description;
 const paths=[...root.ZLLocale.core,'/gethelp/',...data.articles.map(route),...productRoutes,'/insights/'];
 const crumbs=[{'@type':'ListItem',position:1,name:'Zuralogic',item:origin+(i?'/en/':'/')},{'@type':'ListItem',position:2,name:i?'Business Guides':'Panduan Bisnis',item:origin+(i?'/en':'')+'/insights/'}];
 if(a)crumbs.push({'@type':'ListItem',position:3,name:a.title[i],item:url});
 const graph={'@context':'https://schema.org','@graph':[{'@type':a?'WebPage':'CollectionPage','@id':url+'#webpage',url,name:title,description:desc,inLanguage:lang,...(a?{mainEntity:{'@id':url+'#article'}}:{})},{'@type':'BreadcrumbList',itemListElement:crumbs},...(a?[{'@type':'Article','@id':url+'#article',headline:a.title[i],description:desc,inLanguage:lang,mainEntityOfPage:{'@id':url+'#webpage'},author:{'@type':'Organization',name:'Zuralogic',url:origin+'/'},publisher:{'@type':'Organization',name:'Zuralogic',url:origin+'/'},image:origin+cover(a)}]:[])]};
 const tables=a?a.sections.map(sheetRows):[];
 const worked=tables.some(Boolean);
 const body=a?'<section class="insights-hero"><div class="shell insights-hero-grid"><div><div class="crumb"><a href="/">'+bi('Beranda','Home')+'</a> / <a href="/insights/">'+bi('Panduan Bisnis','Business Guides')+'</a></div><div class="eyebrow">'+pair(a.category)+'</div><h1>'+pair(a.title)+'</h1><p>'+pair(a.summary)+'</p><div class="insights-meta">'+bi('Panduan editorial Zuralogic','Zuralogic editorial guide')+'</div></div><figure class="insights-hero-figure">'+picture(a,lang,true)+'</figure></div></section><div class="shell insights-body'+(worked?' worked':'')+'">'+articleBody(a,i,tables,worked)+'<section class="insights-related"><h2>'+bi('Panduan terkait','Related guides')+'</h2><div class="insights-grid">'+related(data.articles,a).map(x=>card(x,lang)).join('')+'</div></section></div>':'<section class="insights-hero"><div class="shell insights-hero-grid"><div><div class="eyebrow">ZURALOGIC / INSIGHTS</div><h1>'+bi('Panduan praktis untuk bisnis yang lebih cerdas.','Practical guides for smarter businesses.')+'</h1><p>'+bi('Pahami kebutuhan, pilih teknologi yang sesuai, dan rencanakan langkah digital Anda dengan lebih terarah.','Understand your needs, choose suitable technology and plan your digital next steps.')+'</p></div><figure class="insights-hero-figure">'+picture(null,lang,true)+'</figure></div></section><div class="shell insights-body"><div class="insights-grid">'+data.articles.map(x=>card(x,lang)).join('')+'</div><section class="insights-panel"><h2>'+bi('Belajar langsung bersama ZuraClass','Learn with ZuraClass')+'</h2><p>'+bi('Lanjutkan dengan tutorial video dan sumber daya praktis.','Continue with video tutorials and practical resources.')+'</p><a href="/#youtube">'+bi('Tutorial ZuraClass','ZuraClass tutorials')+'</a><a href="/resources/formula-library/">Formula Library</a><a href="/resources/svg-iconpack-free/">SVG Icon Library</a></section></div>';
 const html='<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(desc)+'"><meta name="robots" content="index, follow, max-image-preview:large"><link rel="canonical" href="'+origin+base+'"><link rel="icon" href="/contents/favicon.png"><meta property="og:type" content="'+(a?'article':'website')+'"><meta property="og:site_name" content="Zuralogic"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+origin+'/assets/og-image.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(title)+'"><meta name="twitter:description" content="'+esc(desc)+'"><meta name="twitter:image" content="'+origin+'/assets/og-image.png"><link rel="stylesheet" href="/assets/css/zl-services.css?v=2"><link rel="stylesheet" href="/assets/css/zl-header.css?v=2"><link rel="stylesheet" href="/assets/css/zl-footer.css?v=1"><link rel="stylesheet" href="/assets/css/zl-insights.css?v=2"><link rel="preload" href="/assets/dist/inter.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/dist/sora.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/css/fonts.css?v=111"><script defer src="/assets/js/header.js?v=5"></script><script defer src="/assets/js/services.js?v=5"></script><script defer src="/assets/js/footer.js?v=2"></script><script type="application/ld+json">'+JSON.stringify(graph).replace(/</g,'\\u003c')+'</script>'+(worked?sheetStyle:'')+'</head><body><a class="skip" href="#main">'+bi('Langsung ke konten','Skip to content')+'</a>'+shell.header+'<main id="main">'+body+'</main>'+shell.footer+'</body></html>';
 return root.ZLLocale.variant(html,base,lang,{title,description:desc,breadcrumb:a?a.title[i]:i?'Business Guides':'Panduan Bisnis'},paths);
}
function validate(data,allowedPaths){
 const pair=(a,max)=>Array.isArray(a)&&a.length===2&&a.every(x=>typeof x==='string'&&x.trim()&&x.length<=max);
 const slugOK=x=>typeof x==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x)&&x.length<=100;
 const list=data?.articles;if(!Array.isArray(list)||!list.length||list.length>100)throw Error('Expected 1–100 articles.');
 if(list.some(a=>!slugOK(a.slug))||new Set(list.map(a=>a.slug)).size!==list.length)throw Error('Invalid or duplicate article slug.');
 const valid=new Set([...allowedPaths,'/insights/',...list.map(route)]);
 const localLink=h=>typeof h==='string'&&h.startsWith('/')&&!h.startsWith('//')&&!/[\\\s<>"]/g.test(h)&&valid.has(h.split(/[?#]/)[0]);
 for(const a of list){
  if(!pair(a.title,200)||!pair(a.category,100)||!pair(a.summary,500)||!Array.isArray(a.sections)||a.sections.length<1||a.sections.length>24||a.sections.some(x=>!Array.isArray(x)||x.length!==4||!pair(x.slice(0,2),200)||!pair(x.slice(2),10000)))throw Error('Incomplete or oversized bilingual content: '+a.slug);
  if(!Array.isArray(a.links)||a.links.length>20||a.links.some(x=>!Array.isArray(x)||x.length!==3||!localLink(x[0])||!pair(x.slice(1),180)))throw Error('Invalid internal link: '+a.slug);
  if(!Array.isArray(a.sources)||a.sources.length>20||a.sources.some(x=>!Array.isArray(x)||x.length!==2||typeof x[0]!=='string'||!/^https:\/\/[a-z0-9.-]+(?::443)?(?:[/?#][^\s<>"\\]*)?$/i.test(x[0])||typeof x[1]!=='string'||!x[1].trim()||x[1].length>200))throw Error('Invalid HTTPS source: '+a.slug);
  const v=a.visual;if(!v||!safeImage(v.cover)||!pair(v.alt,250)||!pair(v.caption,300)||!Array.isArray(v.steps)||v.steps.length!==3||v.steps.some(x=>!pair(x,120)))throw Error('Incomplete visual metadata: '+a.slug);
 }
 return data;
}
function publication(data,home,xml,productRoutes=[]){
 const origin='https://zuralogic.com',current=[...xml.matchAll(/<loc>(https:\/\/zuralogic\.com[^<]*)<\/loc>/g)].map(m=>m[1]),paths=current.map(u=>u.slice(origin.length));
 if(!xml.includes('</urlset>')||!current.length||new Set(current).size!==current.length)throw Error('Invalid sitemap.');
 validate(data,paths);
 const routes=['/insights/',...data.articles.map(route)],urls=routes.flatMap(p=>[origin+p,origin+'/en'+p]);
 if(current.some(u=>/^https:\/\/zuralogic\.com\/(?:en\/)?insights\//.test(u)&&!urls.includes(u)))throw Error('Existing article URLs must be retained. Retirement requires a redirect plan.');
 const shell=shellFrom(home),files=[];
 for(const a of [null,...data.articles])for(const lang of ['id','en']){
  const p=a?route(a):'/insights/';
  files.push({path:(lang==='en'?'en/':'')+p.slice(1)+'index.html',text:build(data,shell,lang,a,productRoutes)});
 }
 const sitemap=xml.replace('</urlset>',urls.filter(u=>!current.includes(u)).map(u=>'  <url><loc>'+u+'</loc></url>\n').join('')+'</urlset>');
 return [...files,{path:'data/insights.json',text:JSON.stringify(data,null,2)+'\n'},{path:'sitemap.xml',text:sitemap}];
}
root.ZLInsights={build,shellFrom,route,validate,publication};
})(typeof window!=='undefined'?window:this);
