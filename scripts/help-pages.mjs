import {icons} from 'lucide';
import {destination} from '../assets/js/website-studio/whatsapp.js';

// Render only trusted, bundled Lucide nodes. No browser icon runtime.
function icon(name) {
  const render=([tag,attrs,children=[]]) =>
    `<${tag} ${Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')}>${children.map(render).join('')}</${tag}>`;
  return render(icons[name]).replace('<svg ','<svg aria-hidden="true" ');
}

function assistant(t) {
  const choices=[
    ['grow','TrendingUp','Kembangkan bisnis','Grow my business','Jangkauan dan operasional','Reach and operations'],
    ['solution','Compass','Cari solusi','Find a solution','Website, sistem, dan otomasi','Websites, systems and automation'],
    ['products','Package','Jelajahi produk','Explore products','Aplikasi siap pakai','Ready-to-use apps'],
    ['support','LifeBuoy','Dapatkan bantuan','Get support','Produk, layanan, dan pembayaran','Products, services and billing'],
    ['learn','GraduationCap','Pelajari teknologi','Learn technology','Panduan dan video','Guides and videos'],
    ['talk','MessagesSquare','Bicara dengan tim','Talk to our team','Diskusikan kebutuhan Anda','Discuss your needs']
  ];
  return `<section id="assistant" class="hc-panel" aria-labelledby="assistant-title">
    <div class="hc-kicker">${icon('Sparkles')} ${t('Asisten Pintar','Smart Assistance')}</div>
    <h2 id="assistant-title">${t('Apa yang ingin Anda lakukan?','What would you like to do?')}</h2>
    <p id="demo">${t('Demo pengembangan. Coba pilih tujuan. Rekomendasi belum tersedia.','Development demo. Try selecting a goal. Recommendations are not available yet.')}</p>
    <div data-step="intent" class="hc-grid" role="group" aria-labelledby="assistant-title" aria-describedby="demo">
    ${choices.map(([key,g,a,b,c,d])=>`<button disabled type="button" data-intent="${key}" aria-pressed="false"><span class="hc-icon">${icon(g)}</span>
      <span><strong>${t(a,b)}</strong><small>${t(c,d)}</small></span><span class="hc-check">${icon('Check')}</span></button>`).join('\n')}
    </div>
    <div class="hc-actions" hidden>
      <progress value="0" max="1" aria-label="${t('Pemilihan tujuan','Goal selection')}"></progress>
      <span role="status" data-result data-empty="${t('Belum ada pilihan','No selection')}" data-label="${t('Tujuan','Goal')}"></span>
      <button type="button" data-reset disabled>${icon('RotateCcw')}${t('Atur ulang','Reset')}</button>
    </div>
    <div data-step-error role="alert" hidden></div>
    <template id="step-navigation"><button type="button" disabled>${t('Kembali','Back')}</button><button type="button" disabled>${t('Lanjut','Next')}</button></template>
    <section data-recommendation hidden></section>
  </section>`;
}

function knowledge(t) {
  const topics=[
    ['start','Flag','Mulai di sini','Getting started','Di mana saya bisa melihat layanan?','Where can I see all services?','/services/','Lihat semua layanan','View all services'],
    ['web','Globe','Website &amp; layanan','Websites &amp; services','Di mana saya bisa merancang website?','Where can I plan a website?','/services/website-development/#website-studio','Buka Website Studio','Open Website Studio'],
    ['digital','Boxes','Produk digital','Digital products','Di mana daftar produk?','Where are the products listed?','/products/','Buka katalog','Open the catalog'],
    ['business','Briefcase','Solusi bisnis','Business solutions','Bagaimana memulai otomasi?','Where can I start with automation?','/insights/business-automation-first-workflow/','Baca panduan alur kerja pertama','Read the first workflow guide'],
    ['billing','CreditCard','Tagihan &amp; pembayaran','Billing &amp; payments'],
    ['technical','Wrench','Dukungan teknis','Technical support']
  ];
  return `<section id="knowledge"><h2>${t('Pertanyaan umum','Frequently asked questions')}</h2>
    <div class="hc-faq">${topics.map(([id,g,a,b,q,r,url,l,m])=>`<details id="faq-${id}">
      <summary>${icon(g)}${t(a,b)}${icon('ChevronDown')}</summary>
      ${url?`<h3>${t(q,r)}</h3><a href="${url}">${t(l,m)} →</a>`:`<p>${t('Belum ada artikel dalam kategori ini.','No articles in this category yet.')}</p>`}
    </details>`).join('\n')}</div></section>`;
}

function resources(t) {
  const cards=[
    ['BookOpen','Insights','Insights','/insights/','Baca panduan praktis','Read practical guides'],
    ['Play','ZuraClass','ZuraClass','/#channel','Tonton video teknologi','Watch technology videos'],
    ['ShoppingBag','Katalog produk','Product catalog','/products/','Jelajahi aplikasi','Browse apps']
  ];
  return `<section id="resources"><h2>${t('Sumber informasi','Resources')}</h2><div class="hc-grid">
    ${cards.map(([g,a,b,path,c,d])=>`<a href="${path}">${icon(g)}<span><strong>${t(a,b)}</strong><small>${t(c,d)}</small></span>${icon('ArrowUpRight')}</a>`).join('')}
  </div></section>`;
}

function support(t) {
  // Inert by construction: no form owner, endpoint, named fields or submit button.
  return `<section id="support" class="hc-panel">
    <div><div class="hc-kicker">${icon('LifeBuoy')}${t('Pusat dukungan','Support center')}</div>
    <h2>${t('Butuh bantuan?','Need support?')}</h2>
    <p id="preview">${t('Pratinjau formulir. Pengisian dan pengiriman belum tersedia.','Form preview. Input and submission are not available yet.')}</p>
    <a href="/privacy.html">${t('Kebijakan privasi','Privacy policy')} →</a></div>
    <fieldset disabled aria-describedby="preview"><legend>${t('Permintaan bantuan','Support request')}</legend>
    <label>${t('Kategori','Category')}<select><option>${t('Pilih kategori','Choose a category')}</option>
    ${[['web','Website dan layanan','Website and services'],['product','Dukungan produk digital','Digital product support'],['billing','Tagihan dan pembayaran','Billing and payment'],['general','Pertanyaan umum','General inquiry']].map(([id,a,b])=>`<option value="${id}">${t(a,b)}</option>`).join('')}</select></label>
    <label>Email<input type="email" autocomplete="off" aria-describedby="email-error"></label><span id="email-error" hidden></span>
    <label>${t('Uraian masalah','Issue description')}<textarea rows="3" autocomplete="off" aria-describedby="case-error"></textarea></label><span hidden id="case-error"></span>
    <button type="button" disabled>${t('Kirim permintaan','Submit request')}</button>
    </fieldset>
    <div role="status" data-state="loading" hidden></div><div role="alert" data-state="error" hidden></div><div role="status" data-state="success" hidden></div>
  </section>`;
}

export function helpPages(outputs,L,routes) {
  return ['id','en'].map(lang=>{
    const en=lang==='en', t=(a,b)=>en?b:a, prefix=en?'en/':'';
    const shell=outputs.get(prefix+'about/index.html');
    const header=shell.match(/<header id="nav"[\s\S]*?<\/header>/)[0].replace('Main navigation',t('Navigasi utama','Main navigation'));
    const footer=shell.match(/<footer class="zl-site-footer"[\s\S]*?<\/footer>/)[0];
    const title=t('Pusat Bantuan','Help Center')+' | Zuralogic';
    const description=t('Temukan solusi, jawaban, dan bantuan yang sesuai dengan kebutuhan Anda.','Discover solutions, find answers, and get the assistance you need.');
    const search=t('Pencarian belum aktif','Search is not available yet');
    const html=`<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'; form-action 'none'; base-uri 'none'; object-src 'none'">
<title>${title}</title><meta name="description" content="${description}">
<link rel="canonical" href="https://zuralogic.com/gethelp/">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:url" content="https://zuralogic.com/gethelp/"><meta property="og:locale" content="id_ID">
<meta property="og:type" content="website"><meta property="og:site_name" content="Zuralogic">
<meta property="og:image" content="https://zuralogic.com/assets/og-image-v1.1.3.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/contents/favicon.png">
${['inter','sora'].map(f=>`<link rel="preload" href="/assets/dist/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('')}
${['fonts','zl-tokens','zl-header','zl-footer','zl-aurora','zl-help'].map(f=>`<link rel="stylesheet" href="/assets/css/${f}.css">`).join('\n')}
<script defer src="/assets/js/header.js?v=5"></script><script defer src="/assets/js/footer.js?v=2"></script>
<script type="module" src="/assets/js/help/boot.js"></script></head>
<body data-zl-theme="help"><a class="hc-skip" href="#main">${t('Langsung ke konten','Skip to content')}</a>
${header}
<main id="main">
<div class="hc-hero" data-zl-aurora="help">
<div class="hc-kicker">${t('Partner bantuan digital Anda','Your digital assistance partner')}</div>
<h1>${t('Temukan solusi yang tepat.','Find the right solution.')} <span>${t('Kembangkan bisnis Anda.','Move your business forward.')}</span></h1>
<p>${description}</p>
<label class="hc-search">${icon('Search')}<input type="search" disabled aria-label="${search}" placeholder="${search}">${icon('Lock')}</label>
</div>
<div class="hc-wrap">
${assistant(t)}
${knowledge(t)}
${resources(t)}
${support(t)}
<section id="consultation" data-zl-aurora="consultation">
<h2>${t('Diskusikan kebutuhan Anda','Talk to our team')}</h2>
<a href="${destination().href}" rel="noreferrer">${icon('MessageCircle')}${t('Buka WhatsApp','Open WhatsApp')}${icon('ArrowUpRight')}</a>
</section>
<p class="hc-note">${t('Antarmuka multibahasa sebelumnya kini tersedia dalam bahasa Indonesia dan Inggris.','The previous multilingual interface is now available in Indonesian and English.')}</p>
</div></main>${footer}</body></html>`;
    // About already has a localized switch link. Retarget that single link after variant().
    const page=L.variant(html,'/gethelp/',lang,{},[...routes,'/gethelp/'])
      .replace(/(<a id="langBtn"[^>]*href=")[^"]+"/, '$1'+t('/en/gethelp/','/gethelp/')+'"');
    return [prefix+'gethelp/index.html',page];
  });
}
