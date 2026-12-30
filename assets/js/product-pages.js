/* Product SEO renderer — used by Catalog on every product-data commit.
   Static output is derived from the same published product records as checkout. */
(function(root){
 'use strict';
 const origin='https://zuralogic.com';
 const esc=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const bi=(id,en)=>'<span data-en="'+esc(en)+'">'+esc(id)+'</span>';
 const slugOK=s=>typeof s==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)&&s!=='share';
 const published=p=>p&&p.published!==false&&slugOK(p.slug)&&p.title&&p.id;
 const path=p=>'products/'+p.slug+'/index.html';
 const href=p=>'/products/'+p.slug+'/';
 const asset=x=>{const s=String(x||'').trim();return /^https:\/\/[^/\s]+(?:\/[^\s]*)?$/i.test(s)?s:/^\/?assets\/[a-z0-9_./-]+$/i.test(s)&&!s.includes('..')?'/'+s.replace(/^\/+/,''):'';};
 const abs=x=>x.startsWith('/')?origin+x:x;
 const pay=x=>/^https:\/\/[^/\s@]+(?:[/?#][^\s]*)?$/i.test(String(x||'').trim());
 const amount=x=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0?x:typeof x==='string'&&/^\d+$/.test(x)&&Number.isSafeInteger(Number(x))?Number(x):null;
 function price(p,usd){const n=amount(p[usd?'usdNormalPrice':'normalPrice']),v=amount(p[usd?'usdPromoPrice':'promoPrice']);return {normal:n,final:n!==null&&v!==null&&v<n?v:n};}
 const money=(n,usd)=>n===null?'—':usd?'US$'+n.toLocaleString('en-US'):'Rp'+n.toLocaleString('id-ID');
 const checkout=p=>'/products/?p='+encodeURIComponent(p.slug)+'&checkout=1';
 const legacy=p=>'/products/?p='+encodeURIComponent(p.slug);
 const clean=x=>String(x||'').replace(/^#+\s*/gm,'').replace(/\s+/g,' ').trim();
 function rich(x){return String(x||'').split(/\r?\n\s*\r?\n/).map(block=>{let out='',list=false;for(const raw of block.split(/\r?\n/)){let line=raw.trim();if(!line)continue;const bullet=/^[-*•]\s+/.test(line);if(bullet){if(!list){out+='<ul>';list=true;}out+='<li>'+esc(line.replace(/^[-*•]\s+/,''))+'</li>';}else{if(list){out+='</ul>';list=false;}out+='<p>'+esc(line.replace(/^#+\s*/,''))+'</p>';}}if(list)out+='</ul>';return out;}).join('');}
 function shellFrom(home){const header=home.match(/<header\b[\s\S]*?<\/header>/i),footer=home.match(/<footer\b[\s\S]*?<\/footer>/i);if(!header||!footer)throw Error('Homepage shell missing');return {header:header[0].replace(/href="#([^"]+)"/g,'href="/#$1"').replace('id="langBtn"','id="langBtn" data-lang-toggle').replace(/ data-track="[^"]+"/g,''),footer:footer[0]};}
 function priceBlock(p){return '<div class="pd-prices">'+[false,true].map(usd=>{const a=price(p,usd),available=pay(p[usd?'lemonCheckoutUrl':'checkoutUrl']);return '<div><span class="pd-region">'+(usd?'International · USD':'Indonesia · IDR')+'</span>'+(a.final!==null?'<span class="pd-old">'+(a.normal!==a.final?'<s>'+money(a.normal,usd)+'</s> · '+bi('Promo','Sale'):'&nbsp;')+'</span><strong>'+money(a.final,usd)+'</strong>':'<strong>'+bi('Hubungi kami','Contact us')+'</strong>')+(!available?'<small>'+bi('Checkout belum tersedia','Checkout unavailable')+'</small>':'')+'</div>';}).join('')+'</div>';}
 // Editorial summaries keyed to data/products.json. Prices and availability stay live.
 const questions=[
  'Cocok untuk|Best for','Periksa dulu|Check first','Isi paket|Included','Biaya lain|Other costs','Cara mulai|Setup','Bantuan|Support'
 ]
 const decisions=new Map([
  ['pmw9b1or1zyo',[
   'Penjualan, struk dan selisih kas saat tutup shift. Untuk stok otomatis, lihat ZURA SM.|Sales, receipts and shift cash differences. For automatic stock updates, see ZURA SM.',
   'Konfirmasi jumlah kasir bersamaan, cabang dan kecocokan printer atau pemindai.|Confirm simultaneous cashiers, store count and printer or scanner compatibility.',
   'Template AppSheet, Google Sheets, panduan dan video pengembangan fitur. Tanpa perangkat.|AppSheet template, Google Sheets, setup guide and feature tutorials. No hardware.',
   'Sekali beli. Lisensi AppSheet bisa berbayar sesuai pengguna dan cara penggunaan. Fitur tambahan dibahas terpisah.|One-time purchase. AppSheet fees may apply by user count and deployment. Extra features are separate.',
   'Dengan akun Google dan akses AppSheet, salin template, siapkan Sheets lalu isi produk.|Use a Google account with AppSheet access, copy the template, configure Sheets and enter products.',
   'Bantuan kendala pengaturan awal sesuai cakupan produk.|Initial setup troubleshooting within product support scope.'
  ]],
  ['pmwatjv35rtz',[
   'Penjualan yang mengurangi stok otomatis, penerimaan barang dan hitung fisik. Ada peran admin dan kasir.|Sales that reduce stock automatically, goods receipts and physical counts. Admin and cashier roles.',
   'Satu kasir aktif secara standar. Kasir bersamaan perlu konfigurasi tambahan. Konfirmasi penggunaan di beberapa cabang dan kecocokan printer.|One active cashier by default. Concurrent tills need extra configuration. Check branch requirements and printer compatibility.',
   'Template Apps Script, basis data Google Sheets, panduan instalasi dan bantuan dalam aplikasi. Tanpa perangkat.|Apps Script template, Google Sheets database, installation guide and in-app help. No hardware.',
   'Sekali beli. Kuota Google berlaku. Biaya penyedia bisa berlaku. Perubahan fitur terpisah. Hak jual ulang tidak otomatis diberikan.|One-time purchase. Google quotas and possible provider fees apply. Changes are separate. No automatic resale rights.',
   'Perlu internet dan izin Google. Salin Sheets, jalankan pengaturan basis data, beri izin dan terbitkan aplikasi web.|Internet and Google permissions required. Copy Sheets, run database setup, authorize and deploy the web app.',
   'Gunakan FAQ aplikasi. Instalasi oleh tim bersifat opsional dan berbayar.|Use the in-app FAQ. Team installation is optional and paid.'
  ]]
 ])
 // Non-security change detector for reviewed catalog copy, before localization.
 // Never renew a stamp until the six answers and both summaries are reviewed.
 function copyStamp(p){
  const fields=['title','category','description','features','includes','terms']
  const text=JSON.stringify([p.slug,p.tags,...[p,p.en].flatMap(r=>fields.map(k=>r?.[k]||''))])
  let sum=2166136261
  for(let i=0;i<text.length;i++)sum=Math.imul(sum^text.charCodeAt(i),16777619)
  return text.length+'-'+(sum>>>0)
 }
 const reviewed=new Map([
  ['pmw9b1or1zyo',{stamp:'10909-321589854',name:'POS Lite',
   focus:'Penjualan dan tutup kas. Untuk stok otomatis, lihat SM.|Sales and cash closing. For stock updates, see SM.',
   caveat:'Salin template ke akun Google. Lisensi AppSheet bisa berbayar. Cek jumlah kasir dan printer. Perangkat terpisah.|Copy to your Google account. AppSheet fees may apply. Check cashier count and printer fit. Hardware separate.'}],
  ['pmwatjv35rtz',{stamp:'10588-4171952074',name:'ZURA SM',
   focus:'Penjualan dan stok otomatis. Satu kasir aktif.|Sales and automatic stock updates. One active cashier.',
   caveat:'Perlu internet dan izin Google. Kasir bersamaan perlu pengaturan tambahan. Instalasi tim berbayar. Biaya Google bisa berlaku. Perangkat terpisah.|Requires internet and Google permissions. Concurrent tills need extra setup. Team installation costs extra. Google fees may apply. Hardware separate.'}]
 ])
 function decision(p,lang){
  const en=lang==='en',t=value=>esc(value.split('|')[+en])
  const prefix=en?'/en':''
  const item=reviewed.get(p.id)
  const help='<a href="'+prefix+'/gethelp/#support">'+t('Sudah beli? Minta bantuan|Already bought it? Get help')+'</a>'
  if(!item||item.stamp!==copyStamp(p)){
   const prompt=t('Baca rincian terbaru dan konfirmasi syarat dengan tim sebelum membeli.|Read the current details and confirm the terms with the team before buying.')
   return {intro:'<p class="pd-intro">'+esc(clean(root.ZLLocale.localProduct(p,lang).description).slice(0,135))+'… '+prompt+'</p>',details:'<div class="buyer-guide">'+help+'</div>',focus:prompt}
  }
  const focus=t(item.focus)
  const rows=decisions.get(p.id).map((value,i)=>[t(questions[i]),t(value)])
  const intro='<p class="pd-intro"><strong>'+focus+'</strong> '+t(item.caveat)+'</p>'
  const details='<div class="buyer-guide"><details><summary>'+t('Sebelum membeli · isi, biaya dan bantuan|Before buying · package, costs and support')+'</summary><dl>'+
   rows.map(([q,v])=>'<div><dt>'+q+'</dt><dd>'+v+'</dd></div>').join('')+
   '</dl></details><div><a href="'+prefix+'/gethelp/#answer-setup">'+t('Panduan awal|Setup checks')+'</a>'+help+'</div></div>'
  return {intro,details,focus,rows,name:item.name}
 }
 function buildRaw(p,all,shell,guide){
  if(!published(p))throw Error('Invalid published product');const url=origin+href(p),title=p.title+' | Zuralogic',desc=clean(p.description||p.title).slice(0,155),imgs=[p.cover,...(p.images||[])].map(asset).filter(Boolean),images=[...new Set(imgs)],social=asset(p.shareImage)||images[0]||'/assets/og-image.png';
  const wa='https://wa.me/6282177755114?text=',waId=wa+encodeURIComponent('Halo Zuralogic, saya tertarik dengan '+p.title+'. Apakah produk ini sesuai dengan kebutuhan bisnis saya?'),waEn=wa+encodeURIComponent("Hi Zuralogic, I'm interested in "+p.title+". Is this product suitable for my business?");
  const canBuy=pay(p.checkoutUrl)||pay(p.lemonCheckoutUrl);
  const buy=canBuy?'<a class="btn btn-dark" href="'+esc(checkout(p))+'">'+bi('Beli sekarang','Buy now')+' ↗</a>':'';
  const contact='<a class="btn btn-light" href="'+esc(waId)+'" data-wa-id="'+esc(waId)+'" data-wa-en="'+esc(waEn)+'" target="_blank" rel="noopener noreferrer">'+bi('Tanya produk','Ask about this product')+'</a>';
  // Use the curated cover only where a derivative exists. Keep full size links.
  const preview=images.length ? root.ZLLocale.previewImage(images[0],true) : '';
  const mobile=preview && preview!==images[0]
    ? '<source media="(max-width: 520px)" srcset="'+esc(preview)+'">' : '';
  const gallery=images.length?'<div class="pd-gallery" data-product-gallery><a class="pd-cover" data-gallery-main href="'+esc(images[0])+'" target="_blank" rel="noopener noreferrer"><picture>'+mobile+'<img data-gallery-image width="1200" height="1200" src="'+esc(images[0])+'" alt="'+esc(p.title)+' — product preview" fetchpriority="high" decoding="async"></picture></a><p class="pd-caption">'+bi('Klik gambar untuk melihat ukuran penuh.','Open the image to view it at full size.')+'</p>'+(images.length>1?'<div class="pd-thumbs">'+images.map((x,i)=>'<a href="'+esc(x)+'" data-gallery-thumb aria-current="'+(i===0?'true':'false')+'" target="_blank" rel="noopener noreferrer" aria-label="Preview '+(i+1)+'"><img src="'+esc(root.ZLLocale.previewImage(x))+'" alt="Preview '+(i+1)+'" loading="lazy" decoding="async"></a>').join('')+'</div>':'')+'</div>':'';
  const offers=[false,true].map(usd=>{const a=price(p,usd);return a.final!==null&&pay(p[usd?'lemonCheckoutUrl':'checkoutUrl'])?{'@type':'Offer',priceCurrency:usd?'USD':'IDR',price:a.final,url,seller:{'@type':'Organization','@id':origin+'/#organization',name:'Zuralogic'}}:null;}).filter(Boolean);
  const product={'@type':'Product','@id':url+'#product',name:p.title,description:clean(p.description||p.title),sku:String(p.id),category:p.category||undefined,brand:{'@type':'Brand',name:'Zuralogic'},url,...(images.length?{image:images.map(abs)}:{}),...(offers.length?{offers:offers.length===1?offers[0]:offers}:{})};
  const graph={'@context':'https://schema.org','@graph':[product,{'@type':'WebPage','@id':url+'#webpage',url,name:title,description:desc,mainEntity:{'@id':url+'#product'},isPartOf:{'@id':origin+'/#website'}},{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Zuralogic',item:origin+'/'},{'@type':'ListItem',position:2,name:'Produk',item:origin+'/products/'},{'@type':'ListItem',position:3,name:p.title,item:url}]}]};
  const content=[['description','Tentang produk','About the product'],['features','Fitur','Features'],['includes','Isi paket','What you get'],['terms','Persyaratan & ketentuan','Requirements & terms']].filter(([k])=>String(p[k]||'').trim()).map(([k,id,en])=>'<section class="pd-content" id="'+k+'"><h2>'+bi(id,en)+'</h2><div class="pd-rich">'+rich(p[k])+'</div></section>').join('');
  const jumps=[['description','Ringkasan','Overview'],['features','Fitur','Features'],['includes','Isi paket','Package'],['terms','Persyaratan','Requirements']].filter(([k])=>String(p[k]||'').trim()).map(([k,id,en])=>'<a href="#'+k+'">'+bi(id,en)+'</a>').join('');
  const related=all.filter(q=>published(q)&&q.id!==p.id).slice(0,3).map(q=>{const image=asset(q.cover);return '<a class="pd-related-card" href="'+href(q)+'">'+(image?'<img src="'+esc(image)+'" alt="'+esc(q.title)+'" loading="lazy" decoding="async">':'')+'<div><small>'+esc(q.category||'')+'</small><h3>'+esc(q.title)+'</h3><span>'+bi('Lihat produk','View product')+' ↗</span></div></a>';}).join('');
  const tags=(p.tags||[]).map(x=>'<span>'+esc(x)+'</span>').join('');
  const head='<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(desc)+'"><meta name="robots" content="index, follow, max-image-preview:large"><link rel="canonical" href="'+url+'"><link rel="icon" href="/contents/favicon.png"><meta property="og:type" content="product"><meta property="og:site_name" content="Zuralogic"><meta property="og:locale" content="id_ID"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+esc(abs(social))+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(title)+'"><meta name="twitter:description" content="'+esc(desc)+'"><meta name="twitter:image" content="'+esc(abs(social))+'"><link rel="preload" href="/assets/dist/inter.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/dist/sora.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/css/fonts.css?v=111"><link rel="stylesheet" href="/assets/css/zl-services.css?v=2"><link rel="stylesheet" href="/assets/css/zl-header.css?v=2"><link rel="stylesheet" href="/assets/css/zl-footer.css?v=1"><link rel="stylesheet" href="/assets/css/zl-product-detail.css?v=1"><script defer src="/assets/js/locale.js?v=5"></script><script defer src="/assets/js/header.js?v=5"></script><script defer src="/assets/js/services.js?v=5"></script><script defer src="/assets/js/footer.js?v=2"></script><script defer src="/assets/js/product-detail.js?v=3"></script><script type="application/ld+json">'+JSON.stringify(graph).replace(/</g,'\\u003c')+'</script><link rel="stylesheet" href="/assets/css/zl-buyer.css?v=2"></head>';
  return head+'<body><a class="skip" href="#main">'+bi('Langsung ke konten','Skip to content')+'</a>'+shell.header+'<main id="main"><div class="pd-top"><div class="shell"><div class="pd-breadcrumb"><a href="/">'+bi('Beranda','Home')+'</a> / <a href="/products/">'+bi('Produk','Products')+'</a> / '+esc(p.category||p.title)+'</div><div class="pd-hero">'+gallery+'<div class="pd-summary"><div class="eyebrow">'+esc(p.category||'DIGITAL PRODUCT')+'</div><h1>'+esc(p.title)+'</h1><div class="pd-tags">'+tags+'</div>'+guide.intro+priceBlock(p)+'<div class="actions">'+buy+contact+'</div>'+guide.details+'<p class="pd-caption">'+bi('Harga dan metode pembayaran final mengikuti halaman checkout penyedia.','Final price and payment methods are confirmed on the provider checkout page.')+'</p><a class="pd-text-link" href="'+esc(legacy(p))+'">'+bi('Lihat detail interaktif & opsi berbagi','Open interactive details & sharing options')+' ↗</a></div></div></div></div><div class="shell pd-body">'+(jumps?'<nav class="pd-jumps" aria-label="Product information">'+jumps+'</nav>':'')+'<div class="pd-layout"><div><p class="pd-language-note">'+bi('Informasi produk sesuai data katalog.','Product information follows the English catalog translation.')+'</p>'+content+'</div><aside class="pd-side"><div class="pd-content"><h2>'+bi('Ringkasan pembelian','Purchase summary')+'</h2>'+priceBlock(p)+'<div class="actions">'+buy+contact+'</div><p class="pd-caption">'+bi('Periksa isi paket dan persyaratan sebelum membeli.','Review package contents and requirements before buying.')+'</p></div><div class="pd-content"><h2>'+bi('Butuh penyesuaian?','Need customization?')+'</h2><p>'+bi('Jika produk standar belum sesuai, diskusikan kebutuhan sistem custom.','If a standard product does not fit, discuss your custom system requirements.')+'</p><a class="pd-text-link" href="/services/business-systems/">'+bi('Jelajahi sistem bisnis','Explore business systems')+' ↗</a></div><div class="pd-content"><h2>'+bi('Panduan memilih aplikasi','App buying guides')+'</h2><p>'+bi('Pelajari kebutuhan operasional sebelum menentukan aplikasi yang sesuai.','Evaluate your operational needs before choosing an app.')+'</p><a class="pd-text-link" href="/insights/pos-vs-store-management/">'+bi('Bandingkan POS Lite dan SM','Compare POS Lite and SM')+' ↗</a></div></aside></div>'+(related?'<section class="pd-more"><h2>'+bi('Jelajahi produk lainnya','Explore other products')+'</h2><div class="pd-related">'+related+'</div></section>':'')+'</div></main>'+shell.footer+'</body></html>';
 }
 function build(p,all,shell,lang='id'){
  const locale=root.ZLLocale;if(!locale)throw Error('Locale renderer missing');const paired=locale.complete(p);if(lang==='en'&&!paired)throw Error('English translation incomplete');
  const localized=locale.localProduct(p,lang),localizedAll=all.map(q=>locale.localProduct(q,lang));
  const routes=[...locale.core,'/gethelp/',...locale.editorial,...all.filter(q=>published(q)&&locale.complete(q)).map(href)];
  return locale.variant(buildRaw(localized,localizedAll,shell,decision(p,lang)),href(p),lang,{title:localized.title+' | Zuralogic',description:clean(localized.description||localized.title).slice(0,155),breadcrumb:localized.title},routes,paired);
 }
 function manifest(list){if(list.some(p=>p&&p.published!==false&&!published(p)))throw Error('Published products require a valid unique slug, title and ID');const base=list.filter(published);if(new Set(base.map(x=>x.slug)).size!==base.length)throw Error('Duplicate product slug');const pages=base.flatMap(p=>[{id:String(p.id),slug:p.slug,lang:'id',path:path(p),url:origin+href(p)},...(root.ZLLocale.complete(p)?[{id:String(p.id),slug:p.slug,lang:'en',path:'en/'+path(p),url:origin+'/en'+href(p)}]:[])]);if(new Set(pages.map(x=>x.path)).size!==pages.length)throw Error('Duplicate product slug');return {pages};}
 function sitemap(xml,previous,next){if(!xml.includes('</urlset>'))throw Error('Invalid sitemap');const old=new Set((previous.pages||[]).map(x=>x.url));const retained=new Set(next.pages.map(x=>x.url));const cleaned=xml.replace(/\s*<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g,(block,url)=>old.has(url)&&!retained.has(url)?'':block);const current=new Set([...cleaned.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]));return cleaned.replace('</urlset>',next.pages.filter(x=>!current.has(x.url)).map(x=>'  <url><loc>'+x.url+'</loc></url>\n').join('')+'</urlset>');}
 root.ZLProductPages={decision,copyStamp,build,manifest,sitemap,shellFrom,published,path,href,price};
})(typeof window!=='undefined'?window:this);
