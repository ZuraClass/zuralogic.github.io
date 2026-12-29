/* =========================================================================
   CONFIG — ISI BAGIAN INI SAJA. Kosongkan (\"\") untuk menyembunyikan elemen terkait.
   Tambahkan ?dev=1 di URL untuk melihat semua elemen & daftar yang belum diisi.
   ========================================================================= */
const CONFIG = {
  whatsappUrl: "https://wa.me/6282177755114",  // link WhatsApp (dipakai semua tombol Konsultasi Gratis)
  whatsapp: "6282177755114",            // opsional: nomor internasional tanpa +, dipakai kalau whatsappUrl kosong
  email: "",               // contoh: "halo@zuralogic.com"
  youtubeChannelUrl: "https://youtube.com/@zuraclass",
  youtubeChannelId: "UC7E98cGagwKgc7E_F2CtZpQ",
  youtubePlaylistId: "PLNyPPzVOkZw6YwMI-eUnNZ_QVghISrTZC",
  youtubeDataUrl: "/data/youtube.json",   // dibuat otomatis oleh GitHub Action (lihat scripts/update-youtube.mjs)
  youtubeMembers: "",      // jumlah member channel (angka). YouTube tidak membuka data ini lewat API publik, isi manual kalau mau ditampilkan
  instagram: "instagram.com/zuralogic",
  tiktok: "tiktok.com/@zuralogic",
  threads: "threads.com/@zuralogic",
  facebook: "facebook.com/zuraclass",
  discord: "https://discord.gg/QBjWZEdY2",
  ga4Id: "",               // contoh: "G-XXXXXXXXXX" (opsional, untuk analitik)
  /* Proyek asli. Kalau diisi, section "Studi kasus" muncul otomatis. Contoh:
  projects: [
    { title: "Sistem Stok Gudang", tag: "AppSheet", desc: "Ringkasan masalah dan hasilnya.", image: "/assets/proyek-1.png", link: "https://..." }
  ] */
  projects: []
};

/* ======================= Helpers ======================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function refreshIcons(root = document) {
  try { if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons(root); } catch (e) { console.warn('Icon library unavailable', e); }
  if (!window.lucide) window.zlFallbackIcons?.();
}
const DEV = /[?&]dev=1/.test(location.search);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

let LANG = 'id';
try { LANG = localStorage.getItem('zl_lang') || ((navigator.language || 'id').toLowerCase().startsWith('id') ? 'id' : 'en'); } catch (e) {}
if(document.documentElement.dataset.locale) LANG=document.documentElement.dataset.locale;
const t = (id, en) => (LANG === 'id' ? id : en);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

/* ======================= Analytics (opsional) ======================= */
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
if (CONFIG.ga4Id) {
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + CONFIG.ga4Id; document.head.appendChild(s);
  gtag('js', new Date()); gtag('config', CONFIG.ga4Id);
}
function track(name, params) { try { const payload = { event: name, ...(params || {}) }; if (CONFIG.ga4Id) gtag('event', name, params || {}); else window.dataLayer.push(payload); if (DEV) console.log('[track]', payload); } catch (e) {} }
document.addEventListener('click', e => { const el = e.target.closest('[data-track]'); if (el) track(el.dataset.track); });

/* ======================= Toast ======================= */
let toastTimer;
function toast(msg) {
  const b = $('#toast'); $('#toastText').textContent = msg; b.style.display = 'flex';
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (b.style.display = 'none'), 3600);
}

/* ======================= Links dari CONFIG ======================= */
const missing = [];
function wireLinks() {
  const map = { youtube: CONFIG.youtubeChannelUrl, instagram: CONFIG.instagram, tiktok: CONFIG.tiktok, threads: CONFIG.threads, facebook: CONFIG.facebook, discord: CONFIG.discord };
  $$('[data-link]').forEach(a => {
    const k = a.dataset.link; let u = map[k];
    if (!u) { if (!missing.includes(k)) missing.push(k); if (DEV) { u = '#'; a.style.outline = '2px dashed #e11d48'; a.style.display = ''; } else { a.style.display = 'none'; return; } }
    a.href = u === '#' ? '#' : (/^https?:\/\//i.test(u) ? u : 'https://' + String(u).replace(/^\/\//, '')); if (u !== '#') { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  });
  const waBase = waLink();
  const w = $('#ctaWa'), m = $('#ctaMail');
  $$('[data-wa]').forEach(a => {
    if (waBase) { a.href = waBase; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    else { a.href = '#contact'; }
  });
  if (waBase) { w.href = waBase; w.target = '_blank'; w.rel = 'noopener'; w.style.display = 'flex'; } else { missing.push('whatsapp'); if (DEV) { w.style.display = 'flex'; w.style.outline = '2px dashed #e11d48'; } }
  if (CONFIG.email) { m.href = 'mailto:' + CONFIG.email; m.style.display = 'flex'; } else { missing.push('email'); if (DEV) { m.style.display = 'flex'; m.style.outline = '2px dashed #e11d48'; } }
  if (!DEV) {
    const socialKeys = ['youtube', 'instagram', 'tiktok', 'threads', 'facebook'];
    if (socialKeys.every(k => !map[k])) $('#social').style.display = 'none';
  }
  if (DEV) { const d = $('#devNotice'); d.style.display = 'block'; d.innerHTML = '<b>DEV MODE</b><br>Belum diisi di CONFIG: ' + (missing.length ? missing.join(', ') : 'semua terisi ✓'); }
}

function waLink() {
  if (CONFIG.whatsappUrl) return CONFIG.whatsappUrl;
  const n = (CONFIG.whatsapp || '').replace(/\D/g, '');
  return n ? 'https://wa.me/' + n : '';
}
function sendMessage(text) {
  const wa = waLink();
  if (wa) { window.open(wa + (wa.includes('?') ? '&' : '?') + 'text=' + encodeURIComponent(text), '_blank', 'noopener'); return; }
  if (CONFIG.email) { location.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent('Konsultasi Zuralogic') + '&body=' + encodeURIComponent(text); return; }
  try { navigator.clipboard && navigator.clipboard.writeText(text); } catch (e) {}
  toast(t('Kontak belum diisi di CONFIG. Ringkasan kebutuhan proyek disalin ke papan klip.', 'Contact not set in CONFIG. Brief copied to clipboard.'));
}

/* ======================= i18n ======================= */
function applyLang() {
  document.documentElement.lang = LANG;
  $('#langLabel').textContent = LANG.toUpperCase();
  // sync-locales already emitted translated text and placeholders for this URL.
  renderDynamic();
  updateLeadHint();

}
$('#langBtn').addEventListener('click', e => { if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return; track('lang_switch',{lang:LANG==='id'?'en':'id'}); saveLocaleDraft(); ZLLocale.switchPage(e); });

// Short-lived, same-tab draft only when the visitor explicitly switches language.
const localeDraftKey='zl_locale_draft_v1';
const localeDraftFields=['cfName','cfType','cfBusiness','cfStage','cfTimeline','cfMsg'];
function saveLocaleDraft(){
  try{sessionStorage.setItem(localeDraftKey,JSON.stringify({at:Date.now(),target:LANG==='id'?'en':'id',fields:Object.fromEntries(localeDraftFields.map(id=>[id,$('#'+id).value])),wizard:{step:WZ.step,type:WZ.type,features:[...WZ.features],scale:WZ.scale}}));}catch(e){}
}
function restoreLocaleDraft(){
  try{
    const raw=sessionStorage.getItem(localeDraftKey);sessionStorage.removeItem(localeDraftKey);
    if(!raw)return;const d=JSON.parse(raw);if(d.target!==LANG||Date.now()-d.at>120000)return;
    localeDraftFields.forEach(id=>{if(typeof d.fields?.[id]==='string')$('#'+id).value=d.fields[id];});
    const w=d.wizard||{};WZ.type=W_TYPES.some(x=>x.k===w.type)?w.type:null;WZ.scale=W_SCALES.some(x=>x.k===w.scale)?w.scale:null;
    WZ.features=new Set((Array.isArray(w.features)?w.features:[]).filter(k=>W_FEATS.some(x=>x.k===k)));
    WZ.step=Number.isInteger(w.step)&&w.step>=0&&w.step<=3&&WZ.type&&(w.step<3||WZ.scale)?w.step:0;
    updateLeadHint();renderWizard();
  }catch(e){}
}

/* ======================= Data konten ======================= */
const TECH = () => ['Google AppSheet', 'Google Apps Script', 'Google Sheets', 'Google Workspace', 'Web App', 'HTML · CSS · JavaScript', t('Integrasi API', 'API Integration'), t('Laporan PDF Otomatis', 'Automatic PDF Reports'), t('Otomasi Email', 'Email Automation')];

const SOLUTIONS = [
  { k: 'stok', icon: 'package-check', id: ['Gudang & Stok', 'Pemetaan barang masuk-keluar, lokasi penyimpanan, serta kontrol dan pelaporan stok.'], en: ['Warehouse & Stock', 'Track stock movements, storage locations and inventory reporting.'] },
  { k: 'hse', icon: 'shield-check', id: ['Inspeksi & HSE', 'Checklist inspeksi, laporan temuan lapangan, dan jadwal pemeriksaan otomatis.'], en: ['Inspection & HSE', 'Inspection checklists, field findings reports and automated schedules.'] },
  { k: 'absen', icon: 'map-pin', id: ['Absensi & Tim Lapangan', 'Proses absensi dan tim lapangan, sesuai kebutuhan lokasi dan izin pengguna.'], en: ['Attendance & Field Teams', 'Attendance and field workflows designed around access and location needs.'] },
  { k: 'pos', icon: 'shopping-bag', id: ['Penjualan & Kasir', 'Pencatatan transaksi, rekonsiliasi kasir, dan ringkasan penjualan.'], en: ['Sales & POS', 'Transaction records, cashier reconciliation and sales summaries.'] },
  { k: 'invoice', icon: 'receipt', id: ['Invoice & CRM', 'Pantau prospek sampai pembayaran, invoice PDF otomatis, dan pengingat tagihan.'], en: ['Invoice & CRM', 'Track leads through payment, auto PDF invoices and payment reminders.'] },
  { k: 'dash', icon: 'bar-chart-3', id: ['Dashboard & Laporan Otomatis', 'Rancang dashboard dari sumber data yang benar-benar tersedia dan relevan.'], en: ['Dashboards & Auto Reports', 'Build reporting views around the data sources your business actually uses.'] }
];

const ROADMAP = [
  { n: '01', icon: 'smartphone', id: ['AppSheet Dasar', 'Bikin aplikasi pertamamu dari Google Sheets.'], en: ['AppSheet Basics', 'Build your first app from Google Sheets.'] },
  { n: '02', icon: 'sigma', id: ['Data & Formula', 'Struktur tabel, relasi, dan formula yang rapi.'], en: ['Data & Formulas', 'Table structure, relations and clean formulas.'] },
  { n: '03', icon: 'workflow', id: ['Otomasi Apps Script', 'Laporan, notifikasi, dan sinkronisasi otomatis.'], en: ['Apps Script Automation', 'Reports, notifications and automatic sync.'] },
  { n: '04', icon: 'layout-dashboard', id: ['Web App & Rilis', 'Bangun antarmuka sendiri dan luncurkan ke pengguna.'], en: ['Web Apps & Launch', 'Build your own interface and ship it to users.'] }
];

const PROCESS = [
  { icon: 'search', id: ['Diskusi & audit alur kerja', 'Kita petakan cara kerja saat ini, titik macet, dan hasil yang kamu inginkan. Di akhir tahap ini scope sudah jelas.'], en: ['Discovery & workflow audit', 'We map how work happens today, the bottlenecks and the outcome you want. By the end, scope is clear.'] },
  { icon: 'pen-tool', id: ['Blueprint & prototipe', 'Struktur data, alur layar, dan hak akses dirancang dan disepakati sebelum dibangun.'], en: ['Blueprint & prototype', 'Data structure, screen flow and permissions are designed and agreed before building.'] },
  { icon: 'hammer', id: ['Bangun & uji bersama', 'Dibangun bertahap. Kamu mencoba versi yang bisa dipakai sejak awal dan memberi masukan.'], en: ['Build & test together', 'Built in increments. You try a working version early and give feedback.'] },
  { icon: 'rocket', id: ['Rilis & serah terima', 'Panduan penggunaan, pelatihan, dan dukungan ditentukan sesuai kesepakatan proyek.'], en: ['Launch & handover', 'Documentation, training and support are provided according to the agreed project scope.'] }
];

const WHY = [
  { icon: 'graduation-cap', id: ['Praktisi yang juga mengajar', 'Caranya dibahas terbuka di YouTube. Kamu bisa menilai kualitasnya sebelum bekerja sama.'], en: ['A practitioner who teaches', 'The methods are shown openly on YouTube. Judge the quality before working together.'] },
  { icon: 'zap', id: ['Efisien saat sesuai', 'No-code membantu mempercepat pekerjaan untuk kebutuhan yang cocok, dengan batasan yang dijelaskan.'], en: ['Efficient when appropriate', 'No-code tools can reduce build effort for suitable use cases, with limitations explained.'] },
  { icon: 'key-round', id: ['Kamu paham sistemnya', 'Kami mengutamakan dokumentasi dan pemahaman pengguna sesuai cakupan proyek.'], en: ['Understand your systems', 'We prioritize documentation and user understanding as agreed in scope.'] },
  { icon: 'file-check-2', id: ['Scope yang disepakati', 'Kebutuhan, deliverable dan batas dukungan dibahas sebelum pengerjaan.'], en: ['Agreed scope', 'Requirements, deliverables and support boundaries are discussed before the build.'] }
];

/* ======================= Render dinamis ======================= */
function renderDynamic() {
  // marquee
  const items = TECH().map(x => `<span class="shrink-0 px-3.5 py-1.5 rounded-full bg-white border border-blue-100 text-xs font-bold text-slate-700">${x}</span>`).join('');
  $('#marqueeTrack').innerHTML = items + items;

  // solutions
  $('#solGrid').innerHTML = SOLUTIONS.map((s, i) => `
    <button data-sol="${s.k}" class="spot lift glass rounded-3xl p-6 text-left reveal in group" style="--d:${i * 60}ms">
      <div class="flex items-center justify-between">
        <span class="w-12 h-12 rounded-2xl bg-zura-navy text-white grid place-items-center shadow-lg group-hover:bg-blue-600 group-hover:scale-110 transition"><i data-lucide="${s.icon}" class="w-6 h-6"></i></span>
        <i data-lucide="arrow-up-right" class="w-5 h-5 text-slate-600 group-hover:text-blue-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition"></i>
      </div>
      <h3 class="font-display mt-4 text-lg font-extrabold text-zura-navy">${t(...[s.id[0], s.en[0]])}</h3>
      <p class="mt-1.5 text-sm text-slate-600 leading-relaxed">${LANG === 'id' ? s.id[1] : s.en[1]}</p>
      <span class="mt-4 block text-sm font-bold text-blue-700">${t('Susun pesan','Draft inquiry')}</span>
    </button>`).join('');
  $$('[data-sol]').forEach(b => b.addEventListener('click', () => pickSolution(b.dataset.sol)));

  // roadmap
  $('#roadmap').innerHTML = ROADMAP.map(r => `
    <li class="spot rounded-2xl bg-white/80 border border-blue-100 p-4">
      <div class="flex items-center gap-3"><span class="font-display text-2xl font-extrabold text-blue-200">${r.n}</span><span class="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 grid place-items-center"><i data-lucide="${r.icon}" class="w-5 h-5"></i></span></div>
      <h4 class="mt-2 font-bold text-zura-navy">${LANG === 'id' ? r.id[0] : r.en[0]}</h4>
      <p class="text-xs text-slate-600 mt-1">${LANG === 'id' ? r.id[1] : r.en[1]}</p>
    </li>`).join('');

  // process
  $('#procList').innerHTML = PROCESS.map((p, i) => `
    <div class="proc-step relative" data-i="${i}">
      <span class="dot absolute -left-12 sm:-left-16 top-0 w-10 h-10 sm:w-14 sm:h-14 rounded-full border-2 grid place-items-center"><i data-lucide="${p.icon}" class="w-5 h-5 sm:w-6 sm:h-6"></i></span>
      <div class="body glass rounded-2xl p-5 sm:p-6">
        <div class="text-[11px] font-extrabold uppercase tracking-widest text-blue-600">${t('Langkah', 'Step')} ${i + 1}</div>
        <h3 class="font-display mt-1 text-lg sm:text-xl font-extrabold text-zura-navy">${LANG === 'id' ? p.id[0] : p.en[0]}</h3>
        <p class="mt-1.5 text-sm text-slate-600 leading-relaxed">${LANG === 'id' ? p.id[1] : p.en[1]}</p>
      </div>
    </div>`).join('');

  // why
  $('#whyGrid').innerHTML = WHY.map((w, i) => `
    <div class="spot lift glass rounded-2xl p-5 reveal in" style="--d:${i * 70}ms">
      <span class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 grid place-items-center"><i data-lucide="${w.icon}" class="w-5 h-5"></i></span>
      <h4 class="mt-3 font-bold text-zura-navy">${LANG === 'id' ? w.id[0] : w.en[0]}</h4>
      <p class="mt-1 text-sm text-slate-600 leading-relaxed">${LANG === 'id' ? w.id[1] : w.en[1]}</p>
    </div>`).join('');

  // projects
  const ps = $('#projects');
  if (CONFIG.projects && CONFIG.projects.length) {
    ps.style.display = '';
    $('#projGrid').innerHTML = CONFIG.projects.map(p => `
      <a ${p.link ? `href="${p.link}" target="_blank" rel="noopener"` : ''} class="spot lift glass rounded-3xl overflow-hidden block">
        ${p.image ? `<img src="${p.image}" alt="${p.title}" loading="lazy" class="w-full h-44 object-cover" />` : ''}
        <div class="p-5"><span class="text-[11px] font-bold text-blue-700 bg-blue-50 rounded-md px-2 py-0.5">${p.tag || ''}</span>
        <h3 class="font-display mt-2 text-lg font-extrabold text-zura-navy">${p.title}</h3><p class="mt-1 text-sm text-slate-600">${p.desc || ''}</p></div>
      </a>`).join('');
  }

  // wizard + select options
  renderWizard();
  const sel = $('#cfType'), cur = sel.value;
  const opts = { 'business-systems':['Proses dan sistem bisnis','Business processes and systems'], automation:['Otomasi tugas berulang','Automating recurring tasks'], appsheet: ['Aplikasi operasional (AppSheet)', 'Operational app (AppSheet)'], script: ['Otomasi (Apps Script)', 'Automation (Apps Script)'], webapp: ['Web App custom', 'Custom Web App'], website: ['Pembuatan website', 'Website development'], redesign: ['Redesign website', 'Website redesign'], learn: ['Belajar / pelatihan', 'Learning / training'], training: ['Pelatihan UMKM / kerja sama institusi', 'MSME training / institutional collaboration'], setup: ['Setup / customization template', 'Template setup / customization'], other: ['Belum yakin, mau diskusi', 'Not sure yet, let\'s talk'] };
  [...sel.options].forEach(o => o.textContent = LANG === 'id' ? opts[o.value][0] : opts[o.value][1]); sel.value = cur;

}

/* ======================= Jalur: build / learn ======================= */
function activatePath(p, scroll = true) {
  if (!['shop', 'build', 'learn'].includes(p)) p = 'shop';
  $$('.path-card').forEach(c => { c.classList.toggle('active', c.dataset.path === p); c.setAttribute('aria-pressed', String(c.dataset.path === p)); });
  $('#panel-shop').style.display = p === 'shop' ? '' : 'none';
  $('#panel-build').style.display = p === 'build' ? '' : 'none';
  $('#panel-learn').style.display = p === 'learn' ? '' : 'none';
  $('#panel-'+p).classList.add('in');
  track('path_select', { path: p });
  if (scroll) $('#start').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
}
$$('[data-path]').forEach(b => b.addEventListener('click', () => activatePath(b.dataset.path)));

/* ======================= Wizard ======================= */
const WZ = { step: 0, type: null, features: new Set(), scale: null };
const W_TYPES = [
  { k: 'appsheet', icon: 'smartphone', id: ['Aplikasi operasional', 'Untuk tim lapangan, gudang, inspeksi, absensi (AppSheet)'], en: ['Operational app', 'For field, warehouse, inspection, attendance teams (AppSheet)'] },
  { k: 'script', icon: 'workflow', id: ['Otomasi proses', 'Rekap, laporan, notifikasi otomatis (Apps Script)'], en: ['Process automation', 'Recaps, reports, automatic notifications (Apps Script)'] },
  { k: 'webapp', icon: 'layout-dashboard', id: ['Web App custom', 'Portal, dashboard, atau sistem dengan alur khusus'], en: ['Custom web app', 'Portals, dashboards or systems with special flows'] },
  { k: 'website', icon: 'globe', id: ['Website', 'Landing page, company profile, atau portofolio'], en: ['Website', 'Landing page, company profile or portfolio'] }
];
const W_FEATS = [
  { k: 'login', icon: 'lock', id: 'Login & hak akses', en: 'Login & roles' },
  { k: 'scan', icon: 'qr-code', id: 'Scan QR / barcode', en: 'QR / barcode scan' },
  { k: 'gps', icon: 'map-pin', id: 'Absensi / lokasi GPS', en: 'GPS attendance / location' },
  { k: 'pdf', icon: 'file-text', id: 'Laporan & PDF otomatis', en: 'Auto reports & PDF' },
  { k: 'dash', icon: 'bar-chart-3', id: 'Dashboard & grafik', en: 'Dashboard & charts' },
  { k: 'notif', icon: 'bell', id: 'Notifikasi email / chat', en: 'Email / chat notifications' },
  { k: 'integ', icon: 'plug-zap', id: 'Integrasi sistem lain', en: 'Integration with other systems' },
  { k: 'multi', icon: 'building-2', id: 'Multi cabang / outlet', en: 'Multi-branch / outlet' }
];
const W_SCALES = [
  { k: 's', id: ['Tim kecil', '1–10 pengguna'], en: ['Small team', '1–10 users'] },
  { k: 'm', id: ['Menengah', '10–50 pengguna'], en: ['Medium', '10–50 users'] },
  { k: 'l', id: ['Besar', '50+ pengguna'], en: ['Large', '50+ users'] }
];
const L = o => (LANG === 'id' ? o.id : o.en);

function wizardResult() {
  const base = { appsheet: 1, script: 1, webapp: 3, website: 1 }[WZ.type] || 1;
  const fScore = [...WZ.features].reduce((n, f) => n + (f === 'integ' || f === 'multi' ? 1.5 : 1), 0);
  const sScore = { s: 0, m: 1, l: 2 }[WZ.scale] || 0;
  const score = base + fScore + sScore;
  const level = score <= 4 ? 0 : score <= 8 ? 1 : 2;
  const levelName = [t('Ringan', 'Light'), t('Menengah', 'Medium'), t('Kompleks', 'Complex')][level];
  let stack = {
    appsheet: 'Google AppSheet + Google Sheets / Workspace',
    script: 'Google Apps Script + Google Workspace',
    webapp: t('Web App custom (HTML/JS) + Apps Script / API + database', 'Custom Web App (HTML/JS) + Apps Script / API + database'),
    website: t('Website responsif (HTML/CSS/JS) + form, WhatsApp & analytics', 'Responsive website (HTML/CSS/JS) + forms, WhatsApp & analytics')
  }[WZ.type];
  const notes = [];
  if (WZ.type === 'appsheet' && (WZ.features.has('integ') || WZ.features.has('pdf') || WZ.features.has('notif'))) { stack += ' + Apps Script'; notes.push(t('Apps Script ditambahkan untuk otomasi dan integrasi.', 'Apps Script added for automation and integration.')); }
  if (WZ.type === 'appsheet' && WZ.scale === 'l') notes.push(t('Dengan 50+ pengguna, perlu dipertimbangkan database yang lebih kuat dari Sheets.', 'With 50+ users, consider a stronger database than Sheets.'));
  if (WZ.type === 'appsheet' && WZ.features.has('multi')) notes.push(t('Multi cabang butuh desain hak akses dan data yang matang sejak awal.', 'Multi-branch needs solid permission and data design from the start.'));
  if (WZ.type === 'website' && WZ.features.has('login')) notes.push(t('Fitur login pada website biasanya berarti kamu butuh Web App, bukan website biasa.', 'Login on a website usually means you need a Web App rather than a plain website.'));
  return { level, levelName, stack, notes };
}
function wizardBrief() {
  const r = wizardResult();
  const ty = W_TYPES.find(x => x.k === WZ.type), sc = W_SCALES.find(x => x.k === WZ.scale);
  const feats = [...WZ.features].map(k => L(W_FEATS.find(f => f.k === k))).join(', ') || '-';
  return t(
    `Halo Zuralogic, saya mau konsultasi.\n\nKebutuhan: ${ty.id[0]}\nFitur: ${feats}\nSkala: ${sc.id[0]} (${sc.id[1]})\nRekomendasi awal: ${r.stack}\nPerkiraan kompleksitas: ${r.levelName}\n\nCerita singkat kasus saya:\n`,
    `Hi Zuralogic, I'd like a consultation.\n\nNeed: ${ty.en[0]}\nFeatures: ${feats}\nScale: ${sc.en[0]} (${sc.en[1]})\nInitial recommendation: ${r.stack}\nEstimated complexity: ${r.levelName}\n\nShort story of my case:\n`
  );
}
function renderWizard() {
  const body = $('#wzBody'); if (!body) return;
  const total = 4;
  $('#wzBar').style.width = ((WZ.step + 1) / total * 100) + '%';
  $('#wzDots').innerHTML = [0, 1, 2, 3].map(i => `<span class="w-2.5 h-2.5 rounded-full ${i <= WZ.step ? 'bg-blue-600' : 'bg-blue-200'} transition"></span>`).join('');
  $('#wzBack').style.visibility = WZ.step === 0 ? 'hidden' : 'visible';
  const next = $('#wzNext'), nt = $('#wzNextText');

  if (WZ.step === 0) {
    body.innerHTML = `<h4 class="font-bold text-zura-navy mb-3">1. ${t('Apa yang ingin kamu bangun?', 'What do you want to build?')}</h4>
      <div class="grid sm:grid-cols-2 gap-3">${W_TYPES.map(o => `
        <button data-type="${o.k}" class="opt spot text-left rounded-2xl border-2 border-slate-200 bg-white p-4 flex items-start gap-3 ${WZ.type === o.k ? 'sel' : ''}">
          <span class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 grid place-items-center shrink-0"><i data-lucide="${o.icon}" class="w-5 h-5"></i></span>
          <span><span class="block font-bold text-zura-navy text-sm">${L(o)[0]}</span><span class="block text-xs text-slate-600 mt-0.5">${L(o)[1]}</span></span>
        </button>`).join('')}</div>`;
    nt.textContent = t('Lanjut', 'Next'); next.disabled = !WZ.type;
    $$('[data-type]', body).forEach(b => b.addEventListener('click', () => { WZ.type = b.dataset.type; renderWizard(); refreshIcons($('#wzBody')); }));
  } else if (WZ.step === 1) {
    body.innerHTML = `<h4 class="font-bold text-zura-navy mb-1">2. ${t('Fitur apa yang kamu perlukan?', 'Which features do you need?')}</h4><p class="text-xs text-slate-600 mb-3">${t('Boleh pilih lebih dari satu, atau lewati.', 'Pick several, or skip.')}</p>
      <div class="grid sm:grid-cols-2 gap-3">${W_FEATS.map(o => `
        <button data-feat="${o.k}" class="opt spot text-left rounded-2xl border-2 border-slate-200 bg-white p-3.5 flex items-center gap-3 ${WZ.features.has(o.k) ? 'sel' : ''}">
          <span class="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 grid place-items-center shrink-0"><i data-lucide="${o.icon}" class="w-4 h-4"></i></span><span class="font-bold text-sm text-zura-navy">${L(o)}</span>
        </button>`).join('')}</div>`;
    nt.textContent = t('Lanjut', 'Next'); next.disabled = false;
    $$('[data-feat]', body).forEach(b => b.addEventListener('click', () => { const k = b.dataset.feat; WZ.features.has(k) ? WZ.features.delete(k) : WZ.features.add(k); renderWizard(); refreshIcons($('#wzBody')); }));
  } else if (WZ.step === 2) {
    body.innerHTML = `<h4 class="font-bold text-zura-navy mb-3">3. ${t('Berapa orang yang akan memakainya?', 'How many people will use it?')}</h4>
      <div class="grid sm:grid-cols-3 gap-3">${W_SCALES.map(o => `
        <button data-scale="${o.k}" class="opt spot text-left rounded-2xl border-2 border-slate-200 bg-white p-4 ${WZ.scale === o.k ? 'sel' : ''}">
          <span class="block font-bold text-zura-navy">${L(o)[0]}</span><span class="block text-xs text-slate-600 mt-0.5">${L(o)[1]}</span>
        </button>`).join('')}</div>`;
    nt.textContent = t('Lihat hasil', 'See result'); next.disabled = !WZ.scale;
    $$('[data-scale]', body).forEach(b => b.addEventListener('click', () => { WZ.scale = b.dataset.scale; renderWizard(); refreshIcons($('#wzBody')); }));
  } else {
    const r = wizardResult();
    body.innerHTML = `
      <div class="grid md:grid-cols-5 gap-5">
        <div class="md:col-span-3 rounded-2xl bg-white p-5 border border-blue-100">
          <div class="text-[11px] font-extrabold uppercase tracking-widest text-blue-600">${t('Rekomendasi awal', 'Initial recommendation')}</div>
          <p class="mt-1.5 font-display text-lg font-extrabold text-zura-navy">${r.stack}</p>
          ${r.notes.length ? `<ul class="mt-3 space-y-1.5 text-sm text-slate-600">${r.notes.map(n => `<li class="flex gap-2"><i data-lucide="info" class="w-4 h-4 text-blue-500 shrink-0 mt-0.5"></i><span>${n}</span></li>`).join('')}</ul>` : ''}
          <p class="mt-4 text-xs text-slate-600">${t('Ini estimasi awal untuk membuka diskusi. Scope dan penawaran final disepakati setelah konsultasi.', 'This is an initial estimate to start the conversation. Final scope and quote follow after consultation.')}</p>
        </div>
        <div class="md:col-span-2 rounded-2xl bg-white p-5 border border-blue-100">
          <div class="text-[11px] font-extrabold uppercase tracking-widest text-blue-600">${t('Kompleksitas', 'Complexity')}</div>
          <div class="mt-3 flex gap-1.5">${[0, 1, 2].map(i => `<span class="h-2.5 flex-1 rounded-full ${i <= r.level ? 'bg-gradient-to-r from-blue-600 to-sky-400' : 'bg-slate-200'}"></span>`).join('')}</div>
          <p class="mt-2 font-extrabold text-zura-navy">${r.levelName}</p>
        </div>
      </div>
      <div class="mt-5 flex flex-col sm:flex-row gap-3">
        <button id="wzSend" data-track="wizard_send" class="px-5 py-3 rounded-xl bg-zura-navy hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition"><i data-lucide="send" class="w-4 h-4"></i>${t('Kirim ringkasan kebutuhan proyek', 'Send this brief')}</button>
        <button id="wzReset" class="px-5 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-sm hover:border-blue-400 transition flex items-center justify-center gap-2"><i data-lucide="rotate-ccw" class="w-4 h-4"></i>${t('Ulangi', 'Start over')}</button>
      </div>`;
    next.style.visibility = 'hidden';
    $('#wzSend').addEventListener('click', () => { track('wizard_complete', { type: WZ.type, level: r.level }); sendMessage(wizardBrief()); });
    $('#wzReset').addEventListener('click', () => { WZ.step = 0; WZ.type = null; WZ.features.clear(); WZ.scale = null; renderWizard(); refreshIcons($('#wzBody')); });
    return;
  }
  next.style.visibility = 'visible';
}
$('#wzNext').addEventListener('click', () => { if (WZ.step < 3) { WZ.step++; renderWizard(); refreshIcons($('#wzBody')); } });
$('#wzBack').addEventListener('click', () => { if (WZ.step > 0) { WZ.step--; renderWizard(); refreshIcons($('#wzBody')); } });

/* ======================= Skill tabs ======================= */
function setSkill(i) {
  $$('#showcase [data-skill]').forEach(b => { const active = +b.dataset.skill === i; b.classList.toggle('active', active); b.setAttribute('aria-selected', String(active)); b.tabIndex = active ? 0 : -1; });
  $$('#showcase .skill-panel').forEach(p => { const active = +p.dataset.panel === i; p.classList.toggle('active', active); p.hidden = !active; });
  const act = $(`.skill-panel[data-panel="${i}"]`);
  $$('[data-anim]', act).forEach(el => { el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); });
  track('skill_tab', { skill: i });
}
$$('#showcase [data-skill]').forEach(b => {
  b.addEventListener('click', () => setSkill(+b.dataset.skill));
  b.addEventListener('keydown', e => {
    const keys = ['ArrowLeft','ArrowRight','Home','End'];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const i = +b.dataset.skill;
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? 3 : (i + (e.key === 'ArrowRight' ? 1 : 3)) % 4;
    setSkill(next); $('#showcase [data-skill="'+next+'"]').focus();
  });
});

/* ======================= Solusi -> kontak ======================= */
let suggestedDraft='', explicitType=false;
function canReplaceDraft(){
  const value=$('#cfMsg').value;
  return !value.trim() || value===suggestedDraft;
}
function pickSolution(k) {
  const s = SOLUTIONS.find(x => x.k === k);
  if (!s) return;
  if (!canReplaceDraft()) {
    $('#cfMsg').focus();
    toast(t('Pesan Anda tidak diubah.','Your existing message is still in the draft field.'));
    return;
  }
  const type = $('#cfType');
  if (!explicitType && !['script','webapp','appsheet'].includes(type.value)) type.value = 'other';
  updateLeadHint();
  suggestedDraft = t(`Saya ingin membahas ${s.id[0]}. ${s.id[1]}\nKendala saat ini (opsional): `, `I'd like to discuss ${s.en[0]}. ${s.en[1]}\nCurrent challenge (optional): `);
  $('#cfMsg').value = suggestedDraft;
  track('solution_pick', { solution: k });
  $('#contact').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
  setTimeout(() => $('#cfMsg').focus(), 700);
}

/* Inquiry shortcuts for setup and Indonesian MSME programs. */
$$('[data-contact-topic]').forEach(a => a.addEventListener('click', () => {
  if (!canReplaceDraft()) return;
  const topic = a.dataset.contactTopic;
  const select = $('#cfType'), field = $('#cfMsg');
  explicitType=false;
  select.value = topic === 'umkm' ? 'training' : 'setup'; updateLeadHint();
  field.value = topic === 'umkm'
    ? t('Kami ingin berdiskusi tentang webinar/pelatihan digitalisasi UMKM atau kerja sama institusi. Organisasi dan sasaran peserta: ', 'We would like to discuss MSME digital training or an institutional collaboration. Organization and audience: ')
    : t('Kami ingin mendiskusikan bantuan instalasi atau penyesuaian template. Produk dan kebutuhan: ', 'We would like help with template setup or customization. Product and requirements: ');
  suggestedDraft = field.value;
  setTimeout(() => field.focus({preventScroll:true}), 400);
}));

$$('[data-service-inquiry]').forEach(a => a.addEventListener('click', () => {
  const type = $('#cfType');
  if (canReplaceDraft() && !explicitType && !['script','webapp','appsheet'].includes(type.value)) {
    type.value = a.dataset.serviceInquiry;
    updateLeadHint();
  }
  setTimeout(() => $('#cfMsg').focus({preventScroll:true}), 400);
}));

function updateLeadHint() {
  if(window.zlLead) $('#cfHint').textContent=window.zlLead.hint($('#cfType').value,LANG);
}
$('#cfType').addEventListener('change',()=>{ explicitType=true; updateLeadHint(); });
$('#contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const sel=$('#cfType'),name=$('#cfName').value.trim(),message=$('#cfMsg').value.trim();
  if(!name||!message){(name?$('#cfMsg'):$('#cfName')).focus();toast(t('Isi nama dan kebutuhan Anda.','Please enter your name and requirements.'));return;}
  const selectedText=id=>{const el=$(id);return el.value?el.options[el.selectedIndex].textContent:'';};
  const brief={name,type:selectedText('#cfType'),business:$('#cfBusiness').value,stage:selectedText('#cfStage'),timeline:selectedText('#cfTimeline'),message};
  const text=window.zlLead?window.zlLead.compose(brief,LANG):t(`Halo Zuralogic, saya ${name}.\nKebutuhan: ${brief.type}\n\n${message}`,`Hi Zuralogic, I'm ${name}.\nNeed: ${brief.type}\n\n${message}`);
  track('contact_form_submit',{type:sel.value});
  sendMessage(text);
});

/* ======================= YouTube embed ======================= */
function renderYT() {
  const id = CONFIG.youtubeChannelId;
  if (/^UC[\w-]{22}$/.test(id)) {
    $('#ytEmbed').innerHTML = `<iframe class="absolute inset-0 w-full h-full" src="https://www.youtube-nocookie.com/embed/videoseries?list=UU${id.slice(2)}&autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" title="ZuraClass" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    $('#ytEmbed').removeAttribute('data-tilt');
  } else if (CONFIG.youtubeChannelUrl) {
    window.open(CONFIG.youtubeChannelUrl, '_blank', 'noopener');
  }
}

/* ======================= Channel Hub (data dari data/youtube.json) ======================= */
let CH = null, chTab = 'latest';
const fmtN = n => new Intl.NumberFormat(LANG === 'id' ? 'id-ID' : 'en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function ago(iso) {
  const d = (new Date(iso) - Date.now()) / 1000, rtf = new Intl.RelativeTimeFormat(LANG === 'id' ? 'id' : 'en', { numeric: 'auto' });
  for (const [u, s] of [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600]]) if (Math.abs(d) >= s) return rtf.format(Math.round(d / s), u);
  return rtf.format(0, 'day');
}
async function loadChannel() {
  try {
    const r = await fetch(CONFIG.youtubeDataUrl);
    if (!r.ok) throw new Error(r.status);
    CH = await r.json();
  } catch (e) { CH = null; if (DEV) console.warn('youtube.json belum tersedia:', e.message); }
  renderChannel();
}
const videoCard = v => `
  <article class="spot lift glass rounded-2xl overflow-hidden group">
    <button data-vid="${esc(v.id)}" class="block w-full text-left" aria-label="${esc(v.title)}">
      <div class="vthumb relative aspect-video bg-slate-200 overflow-hidden">
        <img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" loading="lazy" decoding="async" alt="" class="w-full h-full object-contain group-hover:scale-105 transition duration-500" />
        <span class="absolute inset-0 grid place-items-center"><span class="w-12 h-12 rounded-full bg-white/90 text-rose-600 grid place-items-center shadow-lg group-hover:scale-110 transition"><i data-lucide="play" class="w-5 h-5 fill-current"></i></span></span>
      </div>
      <div class="p-3.5">
        <h4 class="text-sm font-bold text-zura-navy line-clamp-2">${esc(v.title)}</h4>
        <p class="mt-1.5 text-xs text-slate-600">${v.views != null ? fmtN(v.views) + ' ' + t('tayangan', 'views') + ' · ' : ''}${v.published ? ago(v.published) : ''}</p>
      </div>
    </button>
  </article>`;
function renderChannel() {
  const box = $('#chSummary'); if (!box) return;
  const c = (CH && CH.channel) || {};
  const name = c.title || 'ZuraClass', handle = c.handle || '@zuraclass', url = c.url || CONFIG.youtubeChannelUrl;
  const stats = [];
  if (c.subscribers != null && !c.subscribersHidden) stats.push([fmtN(c.subscribers), t('Subscriber', 'Subscribers'), 'users']);
  if (c.videos != null) stats.push([fmtN(c.videos), 'Video', 'video']);
  const hasMembers = CONFIG.youtubeMembers !== '' && CONFIG.youtubeMembers != null;
  if (hasMembers) stats.push([fmtN(+CONFIG.youtubeMembers), t('Member channel', 'Channel members'), 'crown']);
  else if (c.views != null) stats.push([fmtN(c.views), t('Total tayangan', 'Total views'), 'eye']);
  box.innerHTML = `
    <div class="flex items-center gap-4 min-w-0">
      ${c.thumbnail ? `<img src="${esc(c.thumbnail)}" alt="${esc(name)}" loading="lazy" decoding="async" width="96" height="96" referrerpolicy="no-referrer" class="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover ring-4 ring-white shadow-xl shrink-0" />`
        : `<span class="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-zura-navy to-blue-600 text-white grid place-items-center shrink-0 shadow-xl"><i data-lucide="youtube" class="w-9 h-9"></i></span>`}
      <div class="min-w-0">
        <div class="text-[11px] font-extrabold uppercase tracking-widest text-rose-600">${t('Channel YouTube', 'YouTube channel')}</div>
        <h3 class="font-display text-2xl sm:text-3xl font-extrabold text-zura-navy truncate">${esc(name)}</h3>
        <p class="text-sm font-semibold text-slate-600">${esc(handle)}</p>
      </div>
    </div>
    <div class="flex-1 grid grid-cols-${Math.max(1, Math.min(3, stats.length || 1))} gap-3">
      ${stats.map(s => `<div class="rounded-2xl bg-white/85 border border-blue-100 p-3.5 sm:p-4 text-center"><i data-lucide="${s[2]}" class="w-4 h-4 mx-auto text-blue-600"></i><div class="mt-1 font-display text-xl sm:text-2xl font-extrabold text-zura-navy">${s[0]}</div><div class="text-[11px] font-bold uppercase tracking-wide text-slate-600">${s[1]}</div></div>`).join('')}
    </div>
    <a href="${esc(url)}" target="_blank" rel="noopener noreferrer" data-track="channel_subscribe" class="shrink-0 px-6 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-xl shadow-rose-900/20 transition flex items-center justify-center gap-2"><i data-lucide="bell-plus" class="w-5 h-5"></i>${t('Subscribe', 'Subscribe')}</a>`;

  const g = $('#chGrid'), meta = $('#chMeta');
  const pl = CH && CH.playlist;
  const plUrl = 'https://www.youtube.com/playlist?list=' + CONFIG.youtubePlaylistId;
  const list = !CH ? [] : chTab === 'latest' ? CH.latest : chTab === 'popular' ? CH.popular : (pl && pl.items) || [];
  const upd = CH && CH.updatedAt ? ' · ' + t('diperbarui ', 'updated ') + ago(CH.updatedAt) : '';
  if (chTab === 'latest') meta.textContent = t('Upload terbaru', 'Newest uploads') + upd;
  else if (chTab === 'popular') meta.textContent = t('Diurutkan berdasarkan jumlah tayangan', 'Sorted by view count') + upd;
  else meta.innerHTML = (pl && pl.title ? esc(pl.title) + ' · ' : '') + `<a href="${plUrl}" target="_blank" rel="noopener" class="text-blue-600 hover:underline">${t('Buka playlist', 'Open playlist')} →</a>`;

  if (list && list.length) {
    g.innerHTML = list.slice(0, 8).map(videoCard).join('');
  } else {
    const href = chTab === 'playlist' ? plUrl : CONFIG.youtubeChannelUrl + '/videos' + (chTab === 'popular' ? '?view=0&sort=p' : '');
    const label = chTab === 'playlist' ? t('Buka playlist', 'View playlist') :
      chTab === 'popular' ? t('Video terpopuler', 'Popular videos') : t('Video terbaru', 'Latest videos');
    g.innerHTML = `<a class="col-span-full rounded-2xl bg-white p-6 text-center font-bold text-blue-700" href="${href}" target="_blank" rel="noopener">${label} · YouTube ↗</a>`;
  }
  if (document.readyState === "complete" || CH) refreshIcons($('#channel'));
}
const channelTabs = $$('.ch-tab');
channelTabs.forEach((tab, i) => {
  tab.addEventListener('click', () => {
    chTab = tab.dataset.chtab;
    channelTabs.forEach(item => {
      item.classList.toggle('active', item === tab);
      item.setAttribute('aria-selected', String(item === tab));
      item.tabIndex = item === tab ? 0 : -1;
    });
    $('#chGrid').setAttribute('aria-labelledby', tab.id);
    renderChannel();
    track('channel_tab', {tab:chTab});
  });
  tab.addEventListener('keydown', event => {
    const n = channelTabs.length;
    const index = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:n-1}[event.key];
    if (index === undefined) return;
    event.preventDefault();
    const next = channelTabs[(index + n) % n];
    next.focus();
    next.click();
  });
});
$('#chGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-vid]'); if (!b) return;
  const th = $('.vthumb', b); if (!th) return;
  th.innerHTML = `<iframe class="absolute inset-0 w-full h-full" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.vid)}?autoplay=1&rel=0" title="Video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  track('yt_video_play', { id: b.dataset.vid });
});

/* ======================= Produk (dari data/products.json) ======================= */
let homeProductCache = null;
async function loadHomeProducts() {
  try {
    if (!homeProductCache) {
    const r = await fetch('/data/products.json', { cache: 'no-cache' });
    if (!r.ok) return;
    homeProductCache = await r.json();
    }
    const j = homeProductCache;
    const list = (j.products || []).filter(p => p && p.id && p.title && p.published !== false)
      .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0)).slice(0, 6).map(p=>ZLLocale.localProduct(p,LANG));
    if (!list.length) return;
    const parseMoney = value => (value === null || value === undefined || value === '' || !/^\d+(?:\.\d+)?$/.test(String(value))) ? null : Number(value);
    const priceLine = (p, normalKey, promoKey, currency) => {
      const n = parseMoney(p[normalKey]), saleCandidate = parseMoney(p[promoKey]);
      const sale = n !== null && saleCandidate !== null && saleCandidate < n;
      const shown = sale ? saleCandidate : n;
      if (shown === null) return '';
      const formatted = currency === 'IDR' ? 'Rp' + shown.toLocaleString('id-ID',{maximumFractionDigits:0}) : 'US$' + shown.toLocaleString('en-US',{maximumFractionDigits:2});
      return `<div class="min-w-0"><div class="text-[10px] font-bold tracking-wide text-slate-600">${currency}</div><div class="font-display text-sm sm:text-base font-extrabold text-zura-navy">${formatted}</div></div>`;
    };
    const imgSrc = cover => { if (!cover) return ''; const u=String(cover).trim(); return /^https:\/\//i.test(u) ? u : (/^http:\/\//i.test(u) ? '' : '/'+u.replace(/^\/+/,'')); };
    $('#prodStrip').innerHTML = list.map((p, i) => `
      <a href="${/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug || '') && p.slug !== 'share' ? ZLLocale.productRoute(p,LANG) : (LANG==='en'?'/en':'')+'/products/?p='+encodeURIComponent(p.slug || p.id)}" data-track="home_product_click" class="spot lift glass rounded-3xl overflow-hidden group flex flex-col reveal" style="--d:${i * 60}ms">
        <div class="relative aspect-square overflow-hidden bg-gradient-to-br from-blue-100 to-sky-50">
          ${imgSrc(p.cover) ? `<img src="${esc(ZLLocale.previewImage(imgSrc(p.cover), true))}" alt="${esc(p.title)}" loading="lazy" decoding="async" class="w-full h-full object-contain group-hover:scale-105 transition duration-500" onerror="this.style.visibility='hidden'" />` : ''}
          <span class="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-zura-navy/85 text-white text-[11px] font-semibold backdrop-blur">${esc(p.category || t('Lainnya', 'Other'))}</span>
        </div>
        <div class="p-5 flex-1 flex flex-col">
          <h3 class="font-display font-extrabold text-zura-navy leading-snug line-clamp-2 group-hover:text-blue-600 transition">${esc(p.title)}</h3>
          <div class="mt-2.5 flex flex-wrap gap-1.5">${(p.tags || []).slice(0, 3).map(x => `<span class="text-[11px] font-bold text-blue-700 bg-blue-50 rounded-md px-2 py-0.5">${esc(x)}</span>`).join('')}</div>
          <div class="mt-3 flex flex-wrap items-center gap-4">${priceLine(p,'normalPrice','promoPrice','IDR')}${priceLine(p,'usdNormalPrice','usdPromoPrice','USD')}</div>
          <span class="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-bold text-blue-600">${t('Lihat detail', 'View details')}<i data-lucide="arrow-right" class="w-4 h-4 group-hover:translate-x-1 transition"></i></span>
        </div>
      </a>`).join('');
    $('#products').style.display = '';
    refreshIcons($('#products'));
  } catch (e) { if (DEV) console.warn('products.json belum tersedia:', e.message); }
}

/* ======================= Reveal / anim observer ======================= */
let io;
function observeReveals() {
  if (!('IntersectionObserver' in window) || REDUCED) { $$('[data-anim]').forEach(el => el.classList.add('in')); return; }
  if (!io) io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  $$('[data-anim]:not(.in)').forEach(el => io.observe(el));
}

/* ======================= Scroll effects ======================= */
let ticking = false;
function onScroll() {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    const r = $('#procTrack').getBoundingClientRect();
    $('#progress').style.transform = 'scaleX(' + (h > 0 ? y/h : 0) + ')';
    $('#nav').classList.toggle('shadow-md', y > 10);
    $('#fab').style.display = y > 700 ? 'inline-flex' : 'none';
    const p = clamp((innerHeight * .62 - r.top) / r.height, 0, 1);
    $('#procFill').style.transform = 'scaleY(' + p + ')';
    $$('.proc-step').forEach((s, i) => s.classList.toggle('on', p >= (i + .15) / PROCESS.length));
    ticking = false;
  });
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

/* ======================= Mobile menu ======================= */
// Shared header navigation is initialized by /assets/js/header.js.

/* ======================= Zuralogic hero demo V3 =======================
   Curated illustrative numbers; never presented as real client performance.
   Animates only when visible, with reduced-motion and manual-control support.
*/
const ZL_DEMOS = {
  sales: {
    kpiID:['Penjualan bulanan','Transaksi','Item terjual'], kpiEN:['Monthly sales','Transactions','Items sold'], values:['US$12.4k','186','542'],
    trend:'+12.4%', lineID:'Tren pendapatan', lineEN:'Revenue trend', line:[32,40,37,50,61,65],
    donutID:'Metode pembayaran', donutEN:'Payment methods', labelsID:['Kartu','Transfer','Tunai'], labelsEN:['Card','Transfer','Cash'], donut:[48,32,20],
    barsID:'Transaksi per hari', barsEN:'Transactions per day', bars:[34,53,69,48,85,73,92]
  },
  stock: {
    kpiID:['SKU tercatat','Akurasi stok','Stok menipis'], kpiEN:['SKUs tracked','Stock accuracy','Low-stock alerts'], values:['1,240','98.4%','8'],
    trend:'+4.1%', lineID:'Tren akurasi stok', lineEN:'Stock accuracy trend', line:[48,55,54,60,65,69],
    donutID:'Status persediaan', donutEN:'Inventory status', labelsID:['Tersedia','Dipesan','Stok tipis'], labelsEN:['Available','Reserved','Low stock'], donut:[76,16,8],
    barsID:'Pergerakan stok', barsEN:'Stock movements', bars:[62,44,78,56,90,72,82]
  },
  automation: {
    kpiID:['Tugas diproses','Jam terhemat','Pengecualian'], kpiEN:['Tasks processed','Hours saved','Exceptions'], values:['2,846','42h','12'],
    trend:'+16.8%', lineID:'Aktivitas otomasi', lineEN:'Automation activity', line:[25,39,42,50,61,77],
    donutID:'Jenis alur kerja', donutEN:'Workflow routing', labelsID:['Terjadwal','Berbasis event','Manual'], labelsEN:['Scheduled','Event-based','Manual'], donut:[54,31,15],
    barsID:'Tugas per hari', barsEN:'Tasks per day', bars:[30,47,64,72,56,85,95]
  }
};
const ZL_DEMO_COLORS=['#60c5ff','#4e78ee','#b494f8'];
let zlDemoMode='sales', zlDemoManual=false, zlDemoVisible=true;
function zlDemoPath(points) {
  const min=Math.min(...points), max=Math.max(...points), range=Math.max(10,max-min);
  const xy=points.map((v,i)=>[4+(292*i)/(points.length-1),112-(v-min)/range*89]);
  let d=`M ${xy[0][0].toFixed(1)} ${xy[0][1].toFixed(1)}`;
  for(let i=1;i<xy.length;i++) {
    const a=xy[i-1], b=xy[i], dx=b[0]-a[0];
    d+=` C ${(a[0]+dx*.48).toFixed(1)} ${a[1].toFixed(1)}, ${(b[0]-dx*.48).toFixed(1)} ${b[1].toFixed(1)}, ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }
  return {line:d,area:d+` L ${xy.at(-1)[0].toFixed(1)} 115 L 4 115 Z`,end:xy.at(-1)};
}
function renderHeroDemo(animate=true) {
  const board=document.getElementById('heroDemo'); if(!board) return;
  const d=ZL_DEMOS[zlDemoMode]; if(!d) return;
  const chosen=LANG==='id'?'ID':'EN';
  for(let i=0;i<3;i++) {
    document.getElementById('demoKpiLabel'+i).textContent=d['kpi'+chosen][i];
    document.getElementById('demoKpiValue'+i).textContent=d.values[i];
  }
  document.getElementById('demoTrend').textContent=d.trend;
  document.getElementById('demoLineTitle').textContent=d['line'+chosen];
  document.getElementById('demoDonutTitle').textContent=d['donut'+chosen];
  document.getElementById('demoBarsTitle').textContent=d['bars'+chosen];
  const curve=zlDemoPath(d.line);
  const line=document.getElementById('demoLinePath');
  const area=document.getElementById('demoLineArea');
  const tip=document.getElementById('demoLineDot');
  line.setAttribute('d',curve.line); area.setAttribute('d',curve.area);
  tip.setAttribute('cx',curve.end[0]); tip.setAttribute('cy',curve.end[1]);
  if(animate && !REDUCED) line.animate?.([{opacity:0},{opacity:1}],{duration:400});
  let start=0; const C=2*Math.PI*39;
  board.querySelectorAll('[data-seg]').forEach((el,i)=>{
    const percent=d.donut[i], arc=percent/100*C;
    el.style.strokeDasharray=`${Math.max(arc-3,0)} ${C-Math.max(arc-3,0)}`;
    el.style.strokeDashoffset=String(-start/100*C);
    start+=percent;
  });
  document.getElementById('demoDonutValue').textContent='100%';
  document.getElementById('demoDonutCaption').textContent=LANG==='id'?'komposisi':'mix';
  document.getElementById('demoDonutLegend').innerHTML=d['labels'+chosen].map((name,i)=>`<li><i class="zl-donut-dot" style="background:${ZL_DEMO_COLORS[i]}"></i>${name}<span>${d.donut[i]}%</span></li>`).join('');
  board.querySelectorAll('[data-demo-bar]').forEach((bar,i)=>{
    const v=d.bars[i]; bar.style.transform='scaleY('+v/100+')'; bar.parentElement.title=(LANG==='id'?'Indeks aktivitas: ':'Activity index: ')+v;
  });
  board.querySelectorAll('[data-demo]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.demo===zlDemoMode)));
}
function initHeroDemo() {
  const board=document.getElementById('heroDemo'); if(!board) return;
  renderHeroDemo(false);
  board.querySelectorAll('[data-demo]').forEach(btn=>btn.addEventListener('click',()=>{
    zlDemoManual=true; zlDemoMode=btn.dataset.demo; renderHeroDemo();
    if(typeof track==='function') track('hero_preview_select',{demo:zlDemoMode});
  }));
  if(REDUCED) return;
  if('IntersectionObserver' in window) new IntersectionObserver(es=>{
    zlDemoVisible=!!(es[0] && es[0].isIntersecting);
  },{threshold:.08}).observe(board);
  const cycle=['sales','stock','automation'];
  setInterval(()=>{
    if(zlDemoManual || !zlDemoVisible || document.hidden) return;
    zlDemoMode=cycle[(cycle.indexOf(zlDemoMode)+1)%cycle.length]; renderHeroDemo();
  },6800);
}

// One-shot initialization for offscreen content. Direct links and keyboard
// navigation also bring sections into the observer's margin.
function whenNear(section, run) {
  if (!section || !('IntersectionObserver' in window)) return run();
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      run();
    }
  }, {rootMargin:'600px'});
  observer.observe(section);
}

/* ======================= Init ======================= */
window.addEventListener('DOMContentLoaded', () => {
  $('#yr').textContent = new Date().getFullYear();
  wireLinks();
  $('#ytEmbed button').addEventListener('click', renderYT, {once:true});
  applyLang();       // juga memanggil renderDynamic()
  const leadType=window.zlLead&&window.zlLead.prefill(location.search);
  if(leadType){$('#cfType').value=leadType;updateLeadHint();}
  restoreLocaleDraft();
  if(leadType && location.hash === "#contact") requestAnimationFrame(() => $("#contact").scrollIntoView({behavior:"auto",block:"start"}));
  whenNear($('#showcase'), initHeroDemo);
  whenNear($('#channel'), loadChannel);
  // The product grid itself is hidden until its data arrives.
  if (location.hash === '#products') loadHomeProducts();
  else whenNear($('#services'), loadHomeProducts);
  activatePath('shop', false);
  const hash = location.hash, intent = new URLSearchParams(location.search).get('intent');
  if (intent === 'build' || hash === '#build') activatePath('build', false); else if (hash === '#learn' || intent === 'learn') activatePath('learn', false);
  // Prioritize visible controls. Don't construct hundreds of SVG nodes during startup.
  refreshIcons($('#hero'));
  refreshIcons($('#nav'));
  for (const section of $$('#main > section:not(#hero)')) {
    if (section.querySelector('i[data-lucide]')) whenNear(section, () => refreshIcons(section));
  }
  for (const el of $$('body > :not(main,header,script)')) {
    if (el.querySelector('i[data-lucide]')) refreshIcons(el);
  }
  observeReveals();
  onScroll();
});
