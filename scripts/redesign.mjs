// Static bilingual service hero. Keep the shared service tabs and inquiry fallback.
export function redesign(html,lang){
 const t=(id,en)=>lang==='en'?en:id
 const start=html.indexOf('<h1>',html.indexOf('class="hero-grid"'))
 const end=html.indexOf('</section>',start)
 const direct=html.slice(end).match(/href="(https:\/\/wa\.me\/\d+\?text=[^"]+)"/)?.[1]
 if(start<0||end<0||!direct)throw Error('Missing redesign hero or consultation')
 const sectors=[
  {id:'bakery',brand:'Rimbun',label:t('Toko roti','Bakery'),headline:t('Roti untuk esok pagi','Bread for tomorrow'),
   info:t('Pesan sebelum pukul 18.00 untuk diambil besok.','Order before 6 pm for pickup tomorrow.'),
   action:t('Pilih roti','Choose bread'),items:t('Gandum · Susu · Wijen','Wheat · Milk · Sesame'),
   old:t('Batas pemesanan ada di bagian bawah. Belum ada petunjuk cara memesan.','The cutoff sits at the bottom, with no clear way to order.'),
   benefit:t('Batas pemesanan ada di dekat tombol pilih roti. Pembeli tahu kapan bisa mengambil pesanan.','The cutoff sits beside the selection button so buyers can plan pickup.'),
   topic:t('Pemesanan produk','Product orders'),focus:t('memperjelas pilihan produk dan cara memesan','make products and ordering easier to find')},
  {id:'workshop',brand:'POROS',label:t('Manufaktur','Manufacturing'),headline:t('Komponen sesuai gambar kerja','Parts made to drawing'),
   info:t('Siapkan material, ukuran dan jumlah untuk meminta penawaran.','Specify material, dimensions and quantity for a quote.'),
   action:t('Minta penawaran','Request a quote'),items:t('Bubut · Frais · Inspeksi','Turning · Milling · Inspection'),
   old:t('Daftar kemampuan bengkel belum menunjukkan cara meminta penawaran.','The capabilities list gives no clear route to a quote.'),
   benefit:t('Calon pembeli langsung melihat spesifikasi yang perlu disiapkan sebelum meminta penawaran.','Buyers can see which specifications to prepare before requesting a quote.'),
   topic:t('Permintaan penawaran','Quote requests'),focus:t('menjelaskan layanan dan memudahkan permintaan penawaran','clarify services and simplify quote requests')}
 ]
 const scene=(c,after)=>{
  const art='<img src="/assets/redesign-'+c.id+'.svg" alt="" width="500" height="430">'
  return `<div data-example="${c.id}"><div class="sample rd-scene ${after?'fresh':'old'}">
  <div class="rd-mast"><b>${c.brand}</b><span>${after?c.label:t('Beranda · Profil · Kontak','Home · About · Contact')}</span></div>
  ${after?`<div class="rd-pitch"><div><strong>${c.headline}</strong><span>${c.info}</span><b>${c.action} →</b></div>${art}</div><div class="rd-list">${c.items}</div>`:
  `<div class="rd-welcome">${t('Selamat datang di','Welcome to')} ${c.brand}</div>${art}<div class="rd-list">${c.items}</div><div class="rd-foot">${c.info}</div>`}
  </div><div class="rd-reason">${after?c.benefit:c.old}</div></div>`
 }
 const labels=[t('Sebelum','Before'),t('Sesudah','After'),t('Validasi','Checks')]
 const hero=`<h1>${t('Redesign website yang memudahkan pelanggan.','Website redesign that helps customers take action.')}</h1>
 <p>${t('Coba dua contoh gratis. Lihat cara menata produk dan memudahkan permintaan penawaran sambil menjaga fungsi penting website Anda.','Try two free examples. See how to make products easier to find and quotes easier to request while keeping key features.')}</p>
 <div class="actions"><a class="btn btn-primary" href="#redesign">${t('Lihat contoh redesign','Preview a redesign')} ↓</a>
 <a class="btn btn-outline" id="rd-contact" href="${direct}" target="_blank" rel="noopener noreferrer">${t('Konsultasi gratis','Free consultation')}</a></div>
 <div class="rd-links"><a href="#deliverables">${t('Hasil pekerjaan','Deliverables')}</a><a href="#inquiry">${t('Cakupan &amp; biaya','Scope &amp; costs')}</a></div></div>
 <div class="lab" id="redesign" tabindex="-1"><h2>${t('Bandingkan tampilan','Compare designs')}</h2>
 <div class="rd-disclosure">${t('Contoh fiktif. Pilih jenis usaha, lalu bandingkan kedua tampilan tanpa memasukkan alamat website.','Fictional examples. Choose a business and compare designs without entering a website address.')}</div>
 <div class="rd-controls"><div hidden class="rd-sector" role="group" aria-label="${t('Jenis usaha','Business type')}">${sectors.map((c,i)=>`<button type="button" data-sector="${c.id}" aria-pressed="${!i}">${c.label}</button>`).join('')}</div>
 <div class="lab-tabs" role="group" aria-label="${t('Tahap redesign','Redesign stage')}">${labels.map((name,i)=>`<button type="button" data-demo-tab="${i}" aria-pressed="${!i}" aria-controls="demo-${i}">${name}</button>`).join('')}</div></div>
 <div aria-live="polite" aria-atomic="true">${labels.map((label,i)=>`<div id="demo-${i}" data-demo-panel="${i}"><h3>${label}</h3>${i<2?sectors.map(c=>scene(c,i===1)).join(''):`<div class="sample rd-checks"><strong>${t('Apa yang perlu diuji?','What should we test?')}</strong><ol><li>${t('Buka kembali URL penting dan cek navigasi.','Revisit key URLs and check navigation.')}</li><li>${t('Coba alur kontak dan formulir di ponsel.','Try the contact flow and forms on mobile.')}</li><li>${t('Periksa fungsi lama sebelum peluncuran.','Check existing functions before launch.')}</li></ol></div><a class="rd-scope" href="#deliverables">${t('Lihat cakupan layanan','Explore deliverables')} ↓</a>`}</div>`).join('')}</div>
 <button class="rd-open" type="button" hidden>${t('Bahas website saya','Discuss my website')} →</button>
 </div></div></div>
 <dialog id="rd-dialog" aria-labelledby="rd-title" data-message="${t('Halo Zuralogic, saya ingin konsultasi gratis tentang redesign website.','Hi Zuralogic, I’d like a free website redesign consultation.')}">
 <button id="rd-close" type="button" aria-label="${t('Tutup','Close')}">×</button>
 <h2 id="rd-title">${t('Konsultasi gratis','Free consultation')}</h2>
 <p>${t('Tinjau pesan untuk tim Zuralogic. Website Anda tidak dibuka atau dianalisis.','Review your message to Zuralogic. Your website is never opened or analyzed here.')}</p>
 <label for="rd-topic">${t('Fokus diskusi','Discussion topic')}</label><select id="rd-topic"><option value="">${t('Diskusi umum','General discussion')}</option>${sectors.map(c=>`<option value="${c.id}" data-purpose="${c.focus}">${c.topic}</option>`).join('')}</select>
 <label class="rd-tick"><input type="checkbox" id="rd-opt">${t('Sertakan alamat website publik yang boleh saya bagikan','Include a public website address I’m authorized to share')}</label>
 <div id="rd-field" hidden><label for="rd-url">${t('Alamat beranda HTTPS','HTTPS homepage address')}</label>
 <textarea id="rd-url" rows="1" autocomplete="off" spellcheck="false" autocorrect="off" autocapitalize="off" inputmode="url" aria-describedby="rd-hint rd-error" placeholder="https://zuralogic.com/"></textarea>
 <small id="rd-hint">${t('Nama domain saja, tanpa jalur halaman, parameter atau data pribadi.','Domain only. Omit page paths, parameters and personal data.')}</small>
 <div role="alert" id="rd-error" hidden>${t('Gunakan https:// dan domain publik tanpa detail tambahan.','Use https:// and a public domain with no extra details.')}</div></div>
 <strong>${t('Pratinjau pesan','Message preview')}</strong><div id="rd-preview"></div>
 <label class="rd-tick"><input id="rd-confirm" type="checkbox">${t('Saya setuju meneruskan pesan di atas ke WhatsApp.','I agree to pass the message above to WhatsApp.')}</label>
 <button type="button" class="btn btn-dark" id="rd-next" disabled>${t('Lanjut ke WhatsApp','Continue to WhatsApp')}</button>
 <small>${t('Anda memutuskan apakah akan mengirimnya di WhatsApp.','You decide whether to send it in WhatsApp.')}</small></dialog>`
 const head=html.slice(0,start).replace(/<!--rd-assets-->[\s\S]*?<!--end-rd-assets-->/,'').replace('</head>','<!--rd-assets--><link rel="stylesheet" href="/assets/css/redesign.css"><script defer src="/assets/js/redesign.js"></script><!--end-rd-assets--></head>')
 return head+hero+html.slice(end)
}
