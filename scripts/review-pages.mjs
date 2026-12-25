// Reuse the static navigation, locale transforms and footer without loading marketing scripts.
export function reviewPages(shell,L,routes) {
  const header=shell.match(/<header id="nav"[\s\S]*?<\/header>/)[0];
  const footer=shell.match(/<footer class="zl-site-footer"[\s\S]*?<\/footer>/)[0];
  return ['id','en'].map((lang,i)=>{
    const t=(id,en)=>i?en:id;
    const title=t('Bagikan pengalaman Anda','Share your experience')+' | Zuralogic';
    const description=t('Bagikan pengalaman Anda menggunakan layanan Zuralogic. Masukan Anda membantu kami terus memberikan solusi teknologi yang lebih baik.',
      'Tell us about your experience with Zuralogic. Your feedback helps us improve the technology solutions we deliver.');
    const labels=t(['Sangat buruk','Buruk','Cukup','Baik','Sangat baik'],['Very poor','Poor','Fair','Good','Excellent']);
    const optional=t('opsional','optional');
    const page=`<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Zuralogic">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="https://zuralogic.com/review/">
<meta property="og:locale" content="id_ID">
<meta property="og:image" content="https://zuralogic.com/assets/og-image-v1.1.3.png">
<meta name="referrer" content="strict-origin">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; connect-src 'self' https://zuralogic-review.appsheetube-official.workers.dev https://challenges.cloudflare.com; object-src 'none'; base-uri 'none'; form-action 'none'">
<link rel="canonical" href="https://zuralogic.com/review/">
<link rel="preload" href="/assets/dist/sora.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/dist/inter.woff2" as="font" type="font/woff2" crossorigin>
${['fonts','zl-tokens','zl-header','zl-footer','zl-aurora','zl-reviews'].map(s=>'<link rel="stylesheet" href="/assets/css/'+s+'.css">').join('\n')}
<script defer src="/assets/js/header.js?v=5"></script><script defer src="/assets/js/footer.js?v=2"></script>
<script type="module" src="/assets/js/reviews/form.js"></script>
</head><body data-zl-theme="review">
${header}
<main id="main" data-zl-aurora="review">
<div class="rv-shell">
<div class="rv-intro">
<div class="rv-kicker">${t('Ulasan pelanggan','Customer feedback')}</div>
<h1>${t('Bagaimana pengalaman Anda bersama','How was your experience with')} <em>Zuralogic?</em></h1>
<p>${description}</p>
<svg class="rv-art" viewBox="0 0 450 146" aria-hidden="true">
<defs>
<linearGradient id="glass" x2="0.8" y2="1"><stop stop-color="#d8faff"/><stop offset=".45" stop-color="#8bbaff"/><stop offset="1" stop-color="#8765ed"/></linearGradient>
<linearGradient id="edge" x2="1" y2=".2"><stop stop-color="#86cfff" stop-opacity="0"/><stop offset=".55" stop-color="#96c7ff"/><stop offset="1" stop-color="#c8a3ff" stop-opacity="0"/></linearGradient>
</defs>
${Array.from({length:12},(_,j)=>`<path d="M0 ${75+j*5} Q110 ${-45+j*10} 225 82 T450 ${24+j*8}" fill="none" stroke="url(#edge)" opacity=".42"/>`).join('')}
<g transform="translate(210 65) rotate(10)" fill="url(#glass)" stroke="#d9edff">
<path d="M0 -52 Q3 -52 6 -43 L17 -15 49 -11 Q58 -9 50 -2 L26 17 32 49 Q33 56 25 52 L0 35 -28 51 Q-35 54 -33 46 L-26 16 -51 -4 Q-57 -11 -46 -12 L-16 -16 -5 -47 Q-3 -52 0 -52"/>
<path d="M0 4 0 -51 17 -15ZM0 4 50 -10 26 17ZM0 4 31 53 0 35ZM0 4 -33 49 -26 16ZM0 4 -51 -10 -16 -16Z" fill="#fff" opacity=".31" stroke="none"/></g>
<path fill="#cceaff" d="m127 36 3 11 11 3-11 3-3 11-3-11-11-3 11-3zm167 44 4 15 15 4-15 4-4 15-4-15-15-4 15-4zm28-59 2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/></svg>
</div>
<section class="rv-card">
<form id="feedback" method="post">
<fieldset><legend>${t('Penilaian keseluruhan','Overall rating')}</legend>
<div class="rv-rating"><div class="rv-stars">${labels.map((label,k)=>`<label><input type="radio" name="rating" required value="${k+1}" aria-label="${k+1} / 5 — ${label}" data-label="${label}"><span aria-hidden="true">★</span></label>`).join('')}</div>
<span id="description">${t('Pilih bintang','Select a star')}</span></div></fieldset>
<div class="rv-pair">
<label>${t('Nama Anda','Your name')}<input name="customer_name" autocomplete="name" maxlength="100" required></label>
<label>${t('Perusahaan','Company')} <small>(${optional})</small><input name="company_name" autocomplete="organization" maxlength="120"></label>
</div>
<label>${t('Layanan yang digunakan','Service used')}<select name="service_type" required><option value="">${t('Pilih layanan','Select a service')}</option></select></label>
<label>${t('Ulasan Anda','Your review')}<textarea name="review_text" required maxlength="1000" rows="4" placeholder="${t('Apa yang berjalan baik? Apa yang bisa kami tingkatkan?','What went well? What could we improve?')}"></textarea></label>
<div class="rv-count">0 / 1000</div>
<label class="rv-consent"><input type="checkbox" name="publication_consent"><span>${t('Saya mengizinkan Zuralogic menampilkan nama, perusahaan, layanan, penilaian, dan ulasan saya di situs ini.','Zuralogic may publish my name, company, service, rating and review on this site.')} (${optional})</span></label>
<p class="rv-note">${t('Ulasan disimpan dan ditinjau oleh tim kami. Tanpa izin Anda, ulasan tetap pribadi.','Our team stores and moderates your feedback. It stays private unless you give permission to publish it.')} <a href="/privacy.html">${t('Privasi','Privacy')}</a></p>
<input name="website" hidden tabindex="-1" autocomplete="off">
<div id="challenge"></div>
<button disabled type="submit">${t('Kirim ulasan','Submit review')} <span aria-hidden="true">→</span></button>
<noscript>${t('Aktifkan JavaScript untuk mengirim ulasan.','Enable JavaScript to submit feedback.')}</noscript>
</form>
<p class="rv-status" tabindex="-1" role="status"></p>
</section></div></main>
${footer}
</body></html>`;
    return [(i?'en/':'')+'review/index.html',L.variant(page,'/review/',lang,{},routes)];
  });
}
