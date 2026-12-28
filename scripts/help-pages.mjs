import {categories} from './help-content.mjs';
import {buildIndex} from './help-index.mjs';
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
  return `<section tabindex="-1" id="assistant" class="hc-panel" aria-labelledby="assistant-title">
    <div data-entry>
    <div class="hc-kicker">${icon('Sparkles')} ${t('Asisten Pintar','Smart Assistance')}</div>
    <h2 id="assistant-title">${t('Apa yang ingin Anda lakukan?','What would you like to do?')}</h2>
    <p id="intent-note">${t('Pilih tujuan untuk memulai. Tidak perlu data pribadi.','Choose a goal to get started. No personal details needed.')}</p>
    <div data-step="intent" class="hc-grid" role="group" aria-labelledby="assistant-title" aria-describedby="intent-note">
    ${choices.map(([key,g,a,b,c,d])=>`<button disabled type="button" data-intent="${key}"><span class="hc-icon">${icon(g)}</span>
      <span><strong>${t(a,b)}</strong><small>${t(c,d)}</small></span><span class="hc-check">${icon('Check')}</span></button>`).join('\n')}
    </div>
    </div>
    <div data-journey hidden></div>
    <template id="solution-icons">${['Globe','PanelsTopLeft','Boxes','Workflow','Package','LifeBuoy','BookOpen','MessageCircle'].map(g=>icon(g)).join('')}</template>
  </section>`;
}

const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

function searchBox(t) {
  const name=t('Cari di pusat bantuan','Search the help center');
  return `<div id="discovery" role="search" aria-label="${name}">
  <div class="hc-search">${icon('Search')}
    <input type="search" id="help-query" disabled maxlength="120" autocomplete="off" spellcheck="false"
      placeholder="${t('Cari layanan, panduan, FAQ','Search services, guides, FAQs')}" aria-label="${name}" aria-controls="matches">
    <button type="button" id="clear-search" disabled aria-label="${t('Hapus pencarian','Clear search')}">${icon('X')}</button>
  </div>
  <div id="matches" hidden>
    <div class="hc-filter"><strong role="status" aria-atomic="true"></strong>
    <select aria-label="${t('Filter kategori','Filter by category')}">
      <option value="">${t('Semua kategori','All categories')}</option>
      ${Object.entries(categories).map(([id,[,a,b]])=>`<option value="${id}">${escape(t(a,b))}</option>`).join('')}
    </select></div>
    <div id="match-list"></div>
    <button type="button" id="more-search" hidden>${t('Tampilkan lebih banyak','Show more')}</button>
    <div id="no-match" hidden>
      <p>${t('Coba “website”, “otomasi”, atau “kasir”, atau hapus filter kategori.','Try “website”, “automation” or “POS”, or clear the category filter.')}</p>
      <a href="#knowledge">${t('Lihat topik','Browse topics')}</a>
      <a href="#assistant">${t('Asisten Pintar','Smart Assistance')}</a>
      <a href="#consultation">${t('Hubungi tim','Contact the team')}</a>
    </div>
  </div></div>
  <noscript><a href="#knowledge">${t('Lihat topik bantuan','Browse help topics')}</a></noscript>`;
}

function knowledge(t,records) {
  const byId=new Map(records.map(x=>[x.id,x]));
  function answer(item){
    const links=item.related.map(key=>{
      const ref=byId.get(key);
      return `<a href="${ref.href}">${escape(ref.title)} →</a>`;
    });
    return `<details id="answer-${item.id}"><summary>${escape(item.title)}${icon('ChevronDown')}</summary>
      <p>${escape(item.summary)}</p>${links.join(' ')}</details>`;
  }
  return `<section id="knowledge" tabindex="-1"><h2>${t('Topik bantuan &amp; pertanyaan umum','Help topics &amp; frequently asked questions')}</h2>
    <div class="hc-faq">${Object.entries(categories).map(([key,[g,a,b]])=>`<details id="faq-${key}">
      <summary>${icon(g)}${escape(t(a,b))}${icon('ChevronDown')}</summary>
      ${records.filter(x=>x.type==='faq'&&x.category===key).map(answer).join('\n')}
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
  const topics=[
    ['general','Pertanyaan umum','General inquiries'],['service','Layanan dan solusi','Services and solutions'],
    ['product','Produk digital','Digital products'],['customer','Bantuan pelanggan','Existing customer support'],
    ['technical','Kendala teknis','Technical issues'],['learning','Materi belajar','Learning resources']
  ];
  return `<section id="support" class="hc-panel" tabindex="-1">
    <div><div class="hc-kicker">${icon('LifeBuoy')}${t('Pusat dukungan','Support center')}</div>
    <h2>${t('Butuh bantuan?','Need support?')}</h2>
    <p>${t('Untuk pertanyaan umum, layanan, produk, atau kendala pelanggan, hubungi tim melalui WhatsApp. Periksa dan kirim sendiri pesan Anda di WhatsApp.','For general, service, product or customer inquiries, contact the team on WhatsApp. Review and send the message yourself in WhatsApp.')}</p>
    <a href="#consultation">${t('Lihat opsi WhatsApp','See WhatsApp option')} →</a>
    <p>${t('Mencari panduan atau bantuan teknis?','Looking for tutorials or technical help?')}</p>
    <a href="#knowledge">${t('Jelajahi topik bantuan','Browse help topics')} →</a></div>
    <div id="request-panel"><h3>${t('Permintaan bantuan','Support request')}</h3>
    <p id="availability">${t('Formulir belum tersedia. Jangan bagikan kata sandi, kode akses, nomor identitas, atau data pembayaran.','The form is unavailable. Never share passwords, access codes, ID numbers or payment details.')}</p>
    <a href="/privacy.html" target="_blank" rel="noopener noreferrer">${t('Kebijakan privasi','Privacy policy')} →</a>
    <template id="request-fields">
      <form autocomplete="off" novalidate>
      <fieldset><legend>${t('Semua kolom wajib kecuali konteks','All fields required except context')}</legend>
      <label>${t('Kategori','Category')}<select required name="category"><option value="">${t('Pilih kategori','Choose a category')}</option>
      ${topics.map(([id,a,b])=>`<option value="${id}">${t(a,b)}</option>`).join('')}</select></label>
      <label>${t('Email untuk balasan','Reply email')}<input type="email" required maxlength="254" name="email"></label>
      <label>${t('Pesan (maks. 2.000 karakter)','Message (up to 2,000 characters)')}<textarea required rows="4" maxlength="2000" name="message"></textarea></label>
      <label class="hc-ack"><input type="checkbox" name="include">${t('Tambahkan konteks opsional','Add optional context')}</label>
      <label hidden>${t('Tinjau atau ubah ringkasan (maks. 240 karakter)','Review or edit summary (up to 240 characters)')}<textarea disabled rows="2" maxlength="240" name="context"></textarea></label>
      <label class="hc-ack"><input type="checkbox" required name="ack">${t('Saya memahami data ini hanya untuk simulasi lokal. Saya menggunakan data rekaan.','I understand this is a local simulation and I am using synthetic data.')}</label>
      <button type="submit">${t('Kirim simulasi','Submit simulation')}</button>
      </fieldset>
      <p role="status" tabindex="-1" aria-atomic="true"></p>
      </form>
    </template></div>
  </section>`;
}

export function helpPages(outputs,L,routes,articles) {
  return ['id','en'].map(lang=>{
    const en=lang==='en', t=(a,b)=>en?b:a, prefix=en?'en/':'';
    const shell=outputs.get(prefix+'about/index.html');
    const header=shell.match(/<header id="nav"[\s\S]*?<\/header>/)[0].replace('Main navigation',t('Navigasi utama','Main navigation'));
    const footer=shell.match(/<footer class="zl-site-footer"[\s\S]*?<\/footer>/)[0];
    const title=t('Pusat Bantuan','Help Center')+' | Zuralogic';
    const description=t('Temukan solusi, jawaban, dan bantuan yang sesuai dengan kebutuhan Anda.','Discover solutions, find answers, and get the assistance you need.');
    const records=buildIndex(lang,articles,routes);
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
${searchBox(t)}
</div>
<div class="hc-wrap">
${assistant(t)}
${knowledge(t,records)}
${resources(t)}
${support(t)}
<section tabindex="-1" id="consultation" data-zl-aurora="consultation">
<h2>${t('Diskusikan kebutuhan Anda','Talk to our team')}</h2>
<a href="${destination().href}" rel="noreferrer">${icon('MessageCircle')}${t('Buka WhatsApp','Open WhatsApp')}${icon('ArrowUpRight')}</a>
</section>
<p class="hc-note">${t('Antarmuka multibahasa sebelumnya kini tersedia dalam bahasa Indonesia dan Inggris.','The previous multilingual interface is now available in Indonesian and English.')}</p>
</div></main>${footer}</body></html>`;
    // About already has a localized switch link. Retarget that single link after variant().
    const page=L.variant(html,'/gethelp/',lang,{},[...routes,'/gethelp/'])
      .replace(/(<a id="langBtn"[^>]*href=")[^"]+"/, '$1'+t('/en/gethelp/','/gethelp/')+'"');
    const data=JSON.stringify(records).replaceAll('<','\\u003c');
    const index=`<script type="application/json" id="help-index">${data}</script>
<script type="module" src="/assets/js/help/search.js"></script>`;
    return [prefix+'gethelp/index.html',page.replace('</body>',()=>index+'</body>')];
  });
}
