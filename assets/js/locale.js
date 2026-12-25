/* URL-based localization and static HTML generation. Shared by Catalog and public pages. */
(function(root){
'use strict';
const origin='https://zuralogic.com';
const core=['/','/services/','/services/website-development/','/services/website-redesign/','/services/business-systems/','/services/automation/','/products/','/about/'];
const editorial=['/insights/'];
const fields=['title','category','description','features','includes','terms'];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const complete=p=>!!p?.en&&fields.every(k=>k==='title'||k==='category'||k==='description'||String(p[k]||'').trim()?typeof p.en[k]==='string'&&!!p.en[k].trim():true);
const localProduct=(p,lang)=>lang==='en'&&complete(p)?{...p,...Object.fromEntries(fields.map(k=>[k,p.en[k]||'']))}:p;
const enPath=p=>'/en'+p;
const productRoute=(p,lang)=>'/'+(lang==='en'&&complete(p)?'en/':'')+'products/'+encodeURIComponent(p.slug||p.id)+'/';
function urlFor(h,paths){if(!h.startsWith('/')||h.startsWith('//')||h.startsWith('/en/'))return h;const at=h.search(/[?#]/),base=at<0?h:h.slice(0,at),suffix=at<0?'':h.slice(at);return paths.includes(base)?enPath(base)+suffix:h;}
function alternates(path){return ['id','en','x-default'].map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+origin+(l==='en'?enPath(path):path)+'">').join('\n');}
function plainEnglish(html){return html.replace(/(<([a-z][\w:-]*)\b[^>]*\bdata-en="([^"]*)"[^>]*>)([^<>]*)(<\/\2>)/gi,(_,tag,n,en,id,end)=>tag+en+end).replace(/(<([a-z][\w:-]*)\b[^>]*\bdata-i="([^"]*)"[^>]*>)([^<>]*)(<\/\2>)/gi,(_,tag,n,trans,id,end)=>tag+(trans.split('|')[1]||trans.split('|')[0])+end).replace(/(<([a-z][\w:-]*)\b[^>]*\bdata-footer-en="([^"]*)"[^>]*>)([^<>]*)(<\/\2>)/gi,(_,tag,n,en,id,end)=>tag+en+end).replace(/<[^>]+data-en-ph="[^"]*"[^>]*>/gi,tag=>{const en=tag.match(/data-en-ph="([^"]*)"/)[1];return tag.replace(/placeholder="[^"]*"/,'placeholder="'+en+'"');}).replace(/<[^>]+data-ph="[^"]*"[^>]*>/gi,tag=>{const en=tag.match(/data-ph="([^"]*)"/)[1].split('|')[1];return en?(tag.includes('placeholder=')?tag.replace(/placeholder="[^"]*"/,'placeholder="'+en+'"'):tag.replace(/\s*\/?>$/,' placeholder="'+en+'">')):tag;});}
function switchLink(html,path,lang,paired=true){
 const target=lang==='en'?path:enPath(path);
 return html.replace(/<button\b([^>]*\bid="langBtn"[^>]*)>([\s\S]*?)<\/button>/i,(_,attrs,body)=>paired?'<a'+attrs.replace(/\s+type="button"/,'').replace(/\s+data-lang-toggle\b/,'')+' href="'+target+'" data-language-link>'+body.replace(/(<span id="langLabel">)[^<]*/,'$1'+lang.toUpperCase())+'</a>':_).replace(/<a\b([^>]*\bid="langBtn"[^>]*)>[\s\S]*?<\/a>/i,(tag)=>paired?tag.replace(/href="[^"]*"/,'href="'+target+'"').replace(/(<span id="langLabel">)[^<]*/,'$1'+lang.toUpperCase()):tag.replace(/href="[^"]*"/,'href="/en/products/"'));
}

function themeHTML(html,path){
 const p=path.replace(/^\/en(?=\/)/,'');
 const type=p==='/'?'home':p==='/about/'?'about':p==='/products/'?'catalog':p.startsWith('/products/')?'product':p.startsWith('/services/')?'service':p.startsWith('/insights/')?'insights':p==='/gethelp/'?'help':p.startsWith('/resources/')?'resource':/\/(?:privacy|terms)\.html$/.test(p)?'legal':'';
 if(!type)return html;
 if(!html.includes('data-zl-theme='))html=html.replace(/<body\b([^>]*)>/i,(_,a)=>'<body'+a+' data-zl-theme="'+type+'">');
 if(!html.includes('/assets/css/zl-aurora.css')&&!html.includes('/assets/dist/home.css'))html=html.replace('</head>','<link rel="stylesheet" href="/assets/css/zl-aurora.css?v=111">\n</head>');

 if(!html.includes('data-zl-aurora=')){
  const patterns={home:/<section\b[^>]*id="hero"[^>]*>/,service:/<section class="hero(?: [^"]*)?">/,insights:/<section class="insights-hero">/,product:/<div class="pd-top">/,about:/<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-20 pb-14 sm:pb-20">/,catalog:/<div class="max-w-2xl fade-up">/,resource:/<div class="mb-10 text-center max-w-3xl mx-auto">/,help:/<main\b[^>]*>/,legal:/<div class="relative rounded-3xl overflow-hidden border border-blue-200\/90 bg-gradient-to-r from-zura-navy via-zura-deep to-blue-800 text-white p-8 sm:p-12 shadow-xl">/};
  html=html.replace(patterns[type],tag=>tag.slice(0,-1)+' data-zl-aurora="'+type+'">');
 }
 const english=/<html\b[^>]*\blang="en"/i.test(html);
 const action=(href,id,en)=>'<a class="zl-aurora-action" href="'+href+'" data-aurora-action><span data-en="'+en+'">'+(english?en:id)+'</span><span aria-hidden="true"> ↗</span></a>';
 if(type==='catalog'&&!html.includes('data-aurora-action'))html=html.replace(/(<\/p>)(\s*<\/div>\s*<!-- Controls -->)/,(_,end,rest)=>end+action('#q','Jelajahi produk','Browse products')+rest);
 if(type==='insights'&&!html.includes('data-aurora-action')){
  const hub=p==='/insights/';
  if(hub)html=html.replace('<div class="shell insights-body">','<div class="shell insights-body" id="zl-insight-guides">');
  html=html.replace('</div><figure class="insights-hero-figure">',()=>action(hub?'#zl-insight-guides':'#step-1',hub?'Jelajahi panduan':'Baca panduan',hub?'Explore guides':'Read the guide')+'</div><figure class="insights-hero-figure">');
 }

 return html;
}

function variant(html,path,lang,meta={},paths=core,paired=true){
 const en=lang==='en',url=origin+(en?enPath(path):path);
 html=html.replace(/<html\b([^>]*)>/i,(_,a)=>'<html'+a.replace(/\s+lang="[^"]*"/,'').replace(/\s+data-locale="[^"]*"/,'')+' lang="'+lang+'" data-locale="'+lang+'">');
 html=html.replace(/<link\b[^>]*\bhreflang="[^"]*"[^>]*>\s*/gi,'').replace(/(<link\b[^>]*\brel="canonical"[^>]*\bhref=")[^"]*(")/i,'$1'+url+'$2');
 if(paired)html=html.replace('</head>',alternates(path)+'\n</head>');
 if(en&&meta.title){html=html.replace(/<title>[\s\S]*?<\/title>/i,'<title>'+esc(meta.title)+'</title>');}
 html=html.replace(/<meta\b[^>]*>/gi,tag=>{const name=tag.match(/(?:name|property)="([^"]+)"/)?.[1];const values={'og:url':url,'og:locale':en?'en_US':'id_ID',...(en&&meta.title?{'og:title':meta.title,'twitter:title':meta.title}:{}),...(en&&meta.description?{'description':meta.description,'og:description':meta.description,'twitter:description':meta.description}:{})};return name in values?tag.replace(/content="[^"]*"/,'content="'+esc(values[name])+'"'):tag;});
 html=html.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi,(tag,raw)=>{const j=JSON.parse(raw);if(en){for(const n of j['@graph']||[j]){if(['WebPage','AboutPage','CollectionPage','Product'].includes(n['@type'])){if(n.url===origin+path)n.url=url;if(n['@id']?.startsWith(origin+path+'#'))n['@id']=url+n['@id'].slice((origin+path).length);if(n.mainEntity?.['@id']?.startsWith(origin+path+'#'))n.mainEntity['@id']=url+n.mainEntity['@id'].slice((origin+path).length);n.inLanguage='en';if(n['@type']!=='Product'&&meta.title)n.name=meta.title;if(n['@type']!=='Product'&&meta.description)n.description=meta.description;if(n.offers){for(const o of Array.isArray(n.offers)?n.offers:[n.offers])if(o.url===origin+path)o.url=url;}}if(n['@type']==='BreadcrumbList'){for(const item of n.itemListElement||[]){if(item.name==='Produk')item.name='Products';if(item.name==='Layanan')item.name='Services';if(item.item?.startsWith(origin))item.item=origin+urlFor(item.item.slice(origin.length),paths);if(item.position===n.itemListElement.length&&meta.breadcrumb)item.name=meta.breadcrumb;}}if(n['@type']==='Service'){const names={'Pembuatan website':'Website development','Redesign website':'Website redesign','Sistem bisnis custom':'Custom business systems','Otomasi bisnis':'Business automation'};n.name=names[n.name]||n.name;if(n.url===origin+path&&path.startsWith('/services/')&&path!=='/services/'){n.url=url;if(n['@id']?.startsWith(origin+path+'#'))n['@id']=url+n['@id'].slice((origin+path).length);if(meta.description)n.description=meta.description;}}}}return '<script type="application/ld+json">'+JSON.stringify(j).replace(/</g,'\\u003c')+'</script>';});
 // Never rewrite JS source or JSON-LD while translating the visible HTML.
 html=html.split(/(<script\b[^>]*>[\s\S]*?<\/script>)/gi).map((part,i)=>i%2?part:en?plainEnglish(part).replace(/href="(\/[^"]*)"/g,(_,h)=>'href="'+urlFor(h,paths)+'"'):part).join('');
 if(en)html=html.replace(/<[^>]+data-en-aria="[^"]*"[^>]*>/gi,tag=>{const value=tag.match(/data-en-aria="([^"]*)"/)[1];return tag.replace(/aria-label="[^"]*"/,'aria-label="'+value+'"');});
 if(en)html=html.replace(/<a\b[^>]*\bdata-wa-en="[^"]*"[^>]*>/gi,tag=>tag.replace(/href="[^"]*"/,'href="'+tag.match(/data-wa-en="([^"]*)"/)[1]+'"'));
 html=switchLink(html,path,lang,paired);
 // Shared page hardening is part of generation, not a manual post-publish patch.
 html=html.replaceAll('zl-header.css?v=1','zl-header.css?v=2').replaceAll('header.js?v=1','header.js?v=2').replaceAll('services.js?v=3','services.js?v=4').replaceAll('footer.js?v=1','footer.js?v=2').replaceAll('product-detail.js?v=1','product-detail.js?v=2').replaceAll('locale.js?v=1','locale.js?v=4');
 html=html.replace(/<footer\b[\s\S]*?<\/footer>/i,footer=>footer.replace(/<img\b[^>]*>/g,tag=>tag.includes('loading=')?tag:tag.replace('<img ','<img loading="lazy" ')));
 if(html.includes('class="zl-site-header"')&&!html.includes('#nav #mobileMenu{display:block!important;max-height:none}'))html=html.replace('</head>','<noscript><style>@media(max-width:1023px){#nav.zl-site-header{position:relative}#nav #menuBtn{display:none!important}#nav #mobileMenu{display:block!important;max-height:none}}</style></noscript>\n</head>');
 html=html.replace(/<main\b[^>]*\bid="main"[^>]*>/i,tag=>tag.includes('tabindex=')?tag:tag.replace('<main ','<main tabindex="-1" '));

 if(paired && /^\/(?:en\/)?products\//.test(path))html=html.replace('<script src="/assets/js/locale.js','<script defer src="/assets/js/locale.js');
 if(!html.includes('/assets/js/locale.js')&&!html.includes('/assets/dist/home.js'))html=html.replace('</head>','<script src="/assets/js/locale.js?v=5"></script>\n</head>');
 return themeHTML(html,path);
}
function switchPage(e){if(e&&(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey))return;if(e)e.preventDefault();const a=document.getElementById('langBtn');if(!a)return;const target=a.getAttribute('href');if(!target)return;const next=document.documentElement.dataset.locale==='en'?'id':'en';try{localStorage.setItem('zl_lang',next);}catch(_){}location.assign(target+location.search+location.hash);}
// Only use committed derivatives. New CMS uploads keep the original URL.
const previews = new Set(["/assets/products/pmw9b1or1zyo/4in6t0x0.webp", "/assets/products/pmw9b1or1zyo/5r2q1kcn.webp", "/assets/products/pmw9b1or1zyo/lum9p8j1.webp", "/assets/products/pmw9b1or1zyo/luwd0i23.webp", "/assets/products/pmw9b1or1zyo/ot90s8vk.webp", "/assets/products/pmw9b1or1zyo/vawp9pv7.webp", "/assets/products/pmw9b1or1zyo/xx2faus2.webp", "/assets/products/pmw9b1or1zyo/zkclqay7.webp", "/assets/products/pmwatjv35rtz/n2u4pof5.webp", "/assets/products/pmwatjv35rtz/ys1vsbw3.webp"]);
const cards = new Set(["/assets/products/pmw9b1or1zyo/luwd0i23.webp", "/assets/products/pmwatjv35rtz/n2u4pof5.webp"]);
function previewImage(url, card=false) {
  if (!(card ? cards : previews).has(url)) return url;
  const name = url.slice(url.lastIndexOf('/')+1);
  return '/assets/thumbs/' + (card ? name.replace('.webp','-card.webp') : name);
}
root.ZLLocale={previewImage,core,editorial,fields,complete,localProduct,productRoute,urlFor,variant,switchPage,themeHTML};
 if(typeof document!=='undefined'&&document.documentElement.dataset.locale){try{localStorage.setItem('zl_lang',document.documentElement.dataset.locale);}catch(_){}}
})(typeof window!=='undefined'?window:this);
