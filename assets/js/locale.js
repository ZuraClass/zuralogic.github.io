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
 html=html.replaceAll('zl-header.css?v=1','zl-header.css?v=2').replaceAll('header.js?v=1','header.js?v=2').replaceAll('services.js?v=3','services.js?v=4').replaceAll('footer.js?v=1','footer.js?v=2').replaceAll('product-detail.js?v=1','product-detail.js?v=2').replaceAll('locale.js?v=1','locale.js?v=3');
 html=html.replace(/<footer\b[\s\S]*?<\/footer>/i,footer=>footer.replace(/<img\b[^>]*>/g,tag=>tag.includes('loading=')?tag:tag.replace('<img ','<img loading="lazy" ')));
 if(html.includes('class="zl-site-header"')&&!html.includes('#nav #mobileMenu{display:block!important;max-height:none}'))html=html.replace('</head>','<noscript><style>@media(max-width:1023px){#nav.zl-site-header{position:relative}#nav #menuBtn{display:none!important}#nav #mobileMenu{display:block!important;max-height:none}}</style></noscript>\n</head>');
 html=html.replace(/<main\b[^>]*\bid="main"[^>]*>/i,tag=>tag.includes('tabindex=')?tag:tag.replace('<main ','<main tabindex="-1" '));

 if(!html.includes('/assets/js/locale.js'))html=html.replace('</head>','<script src="/assets/js/locale.js?v=3"></script>\n</head>');
 return html;
}
function switchPage(e){if(e&&(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey))return;if(e)e.preventDefault();const a=document.getElementById('langBtn');if(!a)return;const target=a.getAttribute('href');if(!target)return;const next=document.documentElement.dataset.locale==='en'?'id':'en';try{localStorage.setItem('zl_lang',next);}catch(_){}location.assign(target+location.search+location.hash);}
root.ZLLocale={core,editorial,fields,complete,localProduct,productRoute,urlFor,variant,switchPage};
 if(typeof document!=='undefined'&&document.documentElement.dataset.locale){try{localStorage.setItem('zl_lang',document.documentElement.dataset.locale);}catch(_){}}
})(typeof window!=='undefined'?window:this);
