// Applied after localization. All sample values and WhatsApp topics are editorial constants.
export function businessStudio(html,lang,products){
 const t=(id,en)=>lang==='en'?en:id, prefix=lang==='en'?'/en':''
 const start=html.indexOf('<h1>',html.indexOf('class="hero-grid"'))
 const end=html.indexOf('</section>',start)
 const direct=html.slice(end).match(/href="(https:\/\/wa\.me\/\d+\?text=[^"]+)"/)?.[1]
 if(start<0||end<0||!direct) throw Error('Missing business service hero or contact')
 const link=(id,name,label)=>{
   const p=products.find(p=>p.id===id&&p.published!==false&&p.title.startsWith(name+' ')&&/^[a-z0-9-]+$/.test(p.slug))
   return p?`<a href="${prefix}/products/${p.slug}/">${label} · ${name}</a>`:''
 }
 const cases=[
  [t('Produksi','Production'),t('Hasil satu proses produksi','Batch yield'),
   t('Ubah hasil baik dari 90 ke 80 dan lihat selisihnya.','Change good output from 90 to 80 to see the gap.'),
   t('Pantau pemakaian bahan, hasil baik dan produk ditolak per batch dan shift.','Track material use, good output and rejects by batch and shift.'),
   t('Operator mencatat bahan dan hasil di AppSheet. Supervisor membandingkan hasil tiap shift di Google Sheets.','Operators log inputs and output in AppSheet. Supervisors compare shifts in Google Sheets.')],
  [t('Gudang','Inventory'),t('Kartu stok · Kopi','Stock card · Coffee'),
   t('Ubah barang keluar atau hasil hitung fisik.','Edit units issued or the physical count.'),
   t('Cocokkan mutasi barang dengan stok fisik dan pantau batas pemesanan.','Reconcile movements with physical counts and monitor reorder levels.'),
   t('Catat mutasi per lokasi di AppSheet, cocokkan dengan Google Sheets dan pertimbangkan Apps Script untuk pengingat stok.','Log movements by location in AppSheet, reconcile in Google Sheets and consider Apps Script for reminders.')],
  [t('Penjualan','Sales'),t('Nota contoh · IDR','Sample receipt · IDR'),
   t('Ubah jumlah atau harga. Lihat total dan sisa stok.','Edit quantities or prices to see totals and remaining stock.'),
   t('Hubungkan penjualan, nota dan sisa stok.','Connect sales, receipts and remaining stock.'),
   t('Mulai dari kasir sederhana atau pilih sistem yang juga mencatat stok. Untuk aturan toko khusus, petakan alur kasir lebih dulu.','Start with checkout alone or track stock too. For custom store rules, map the checkout flow first.')],
  [t('Inspeksi','Inspection'),t('Inspeksi mesin','Machine inspection'),
   t('Pilih kondisi tiap bagian untuk menyusun daftar tindak lanjut.','Choose a status for each part to build a follow-up list.'),
   t('Catat temuan inspeksi dan pantau tindak lanjut teknisi.','Record findings and track maintenance follow-up.'),
   t('Tim mengisi checklist AppSheet. Pantau temuan terbuka di Google Sheets dan pertimbangkan pengingat lewat Apps Script.','Complete checks in AppSheet, track open issues in Google Sheets and consider reminders with Apps Script.')]
 ]
 const field=(key,label,value,decimal=false)=>`<label>${label}<input id="bs-${key}" type="text" inputmode="${decimal?'decimal':'numeric'}" autocomplete="off" spellcheck="false" value="${value}" aria-describedby="bs-limits-${panel} bs-errors-${panel}"></label>`
 let panel=0
 const fields=[
  ()=>`<div class="bs-fields">${field('input',t('Bahan','Input'),100,true)}${field('good',t('Hasil baik','Good'),90,true)}${field('reject',t('Ditolak','Rejected'),10,true)}</div>`,
  ()=>`<div class="bs-fields">${field('open',t('Awal','Opening'),120)}${field('in',t('Masuk','In'),30)}${field('out',t('Keluar','Out'),112)}</div><div class="bs-fields">${field('actual',t('Hitung fisik','Physical count'),36)}${field('min',t('Batas pesan','Reorder level'),40)}</div>`,
  ()=>[t('Kopi','Coffee'),t('Teh','Tea')].map((item,j)=>`<div class="bs-fields bs-sale"><strong>${item}<span>${t('Stok','Stock')} ${[12,8][j]}</span></strong>${field('qty'+j,t('Jumlah','Qty'),2-j)}${field('price'+j,t('Harga','Price'),[25000,18000][j])}</div>`).join(''),
  ()=>[t('Filter udara','Air filter'),t('Sabuk mesin','Drive belt'),t('Pelumasan','Lubrication')].map((item,j)=>`<label class="bs-inspect">${item}<select id="bs-check${j}" autocomplete="off"><option value="ok">${t('Baik','Pass')}</option><option value="check" ${j===0?'selected':''}>${t('Perlu dicek','Check')}</option></select></label>`).join('')
 ]
 const limits=[t('Semua dalam kg, maks. 2 desimal. Bahan harus lebih dari nol.','All weights in kg, up to 2 decimals. Input must be positive.'),t('Satuan bungkus · bilangan bulat 0–999.999.','Packs · whole numbers from 0 to 999,999.'),t('Rupiah bulat, maks. 999.999.999. Tanpa pembayaran.','Whole rupiah up to 999,999,999. No payment.'),t('Ilustrasi pencatatan, bukan penilaian keselamatan.','Recordkeeping example only. No safety assessment.')]
 const panels=cases.map(([name,title,hint,goal,tip],i)=>{
   panel=i
   return `<div id="demo-${i}" data-demo-panel="${i}" ${i?'hidden':''}>
   <div class="sample bs-card">
    <div class="bs-head"><h3>${title}</h3><button type="button" class="bs-reset">${t('Atur ulang','Reset')} ↺</button></div>
    <div class="bs-hint">${hint}</div>
    ${fields[i]()}
    <div class="bs-limits" id="bs-limits-${i}">${limits[i]}</div>
    <div id="bs-errors-${i}" class="bs-error" hidden></div>
    <div class="bs-result"></div>
    <span class="bs-reader" role="status" aria-atomic="true"></span>
    ${i===0?`<details><summary>${t('Rumus dan contoh shift sebelumnya','Formulas and a separate sample shift')}</summary>${t('Hasil baik (%) atau yield = hasil baik ÷ bahan × 100. Persentase ditolak juga memakai bahan sebagai pembagi. Selisih = bahan − hasil baik − ditolak. Contoh shift lain, terpisah dari simulasi ini: 200 kg bahan → 176 kg baik + 24 kg ditolak, yield 88%.','Yield = good output ÷ input × 100. Reject percentage also uses input. Gap = input − good − rejected. Separate previous shift example: 200 kg input → 176 kg good + 24 kg rejected, 88% yield.')}</details>`:''}
    ${i===2?`<div class="bs-products">${link('pmw9b1or1zyo','ZURA POS Lite',t('Kasir sederhana','Checkout only'))}${link('pmwatjv35rtz','ZURA SM',t('Kasir + stok','Checkout + stock'))}</div>`:''}
   </div>
   <div class="bs-tip"><b>${t('Opsi awal','Starting option')}</b> · ${tip}</div>
   <button type="button" class="bs-talk btn btn-primary" hidden>${t('Konsultasi gratis ·','Free consultation ·')} ${name.toLowerCase()} →</button>
   </div>`
 }).join('')
 const hero=`<h1>${t('Masih mengandalkan Excel untuk mengelola operasional bisnis?','Still running your business operations in Excel?')}</h1>
 <p>${t('Coba ubah angka produksi, cek selisih stok, hitung penjualan atau tandai temuan inspeksi. Lihat apa yang bisa dipantau tim Anda dari satu alur kerja.','Change production figures, reconcile inventory, total a sale or flag an inspection issue. See what your team could track in one workflow.')}</p>
 <div class="actions"><a class="btn btn-primary" id="bs-try" href="#business-studio">${t('Simulasikan sistem bisnis Anda','Simulate your business system')} ↓</a><a class="btn btn-outline" id="bs-direct" href="${direct}" target="_blank" rel="noopener noreferrer">${t('Konsultasi gratis','Free consultation')}</a></div>
 <div class="bs-links"><a href="#deliverables">${t('Hasil pekerjaan','Deliverables')}</a><a href="#inquiry">${t('Cakupan &amp; biaya','Scope &amp; costs')}</a><a href="${prefix}/gethelp/#advisor">${t('Petakan kebutuhan','Map my needs')}</a></div>
 <p class="bs-fit">${t('Untuk alur kecil, uji AppSheet dan Google Sheets. Bila banyak orang mengubah data bersamaan atau sistem perlu terhubung, evaluasi aplikasi web, database dan akses API saat konsultasi.','For small workflows, test AppSheet with Google Sheets. For many simultaneous edits or integrations, assess a web app, database and API access during consultation.')}</p></div>
 <div id="business-studio" tabindex="-1">
 <div class="bs-top"><h2>Business Studio</h2><span>${t('Data contoh','Sample data')}</span></div>
 <div class="bs-warning">${t('Gunakan angka fiktif. Simulasi tidak menyimpan transaksi.','Use fictional values. No transactions are saved.')}</div>
 <div id="bs-fallback">${t('Contoh produksi: dari 100 kg bahan, 90 kg hasil baik dan 10 kg ditolak berarti 90% bahan menjadi hasil baik. Untuk mencoba simulasi, aktifkan JavaScript atau diskusikan kebutuhan Anda.','Production example: 100 kg in, 90 kg good and 10 kg rejected gives 90% yield. Enable JavaScript for the simulation or discuss your needs.')} <a href="${prefix}/?service=business-systems#contact">${t('Siapkan kebutuhan proyek','Prepare a brief')} →</a></div>
 <div id="bs-live" hidden><div class="bs-tabs" role="group" aria-label="${t('Jenis simulasi','Simulation type')}">${cases.map(([name],i)=>`<button type="button" data-demo-tab="${i}" aria-pressed="${i===0}" aria-controls="demo-${i}">${name}</button>`).join('')}</div>${panels}</div></div></div></div>
 <dialog id="bs-dialog" aria-labelledby="bs-heading" data-message="${t('Halo Zuralogic, saya ingin konsultasi gratis tentang sistem bisnis.','Hi Zuralogic, I’d like a free business systems consultation.')}">
 <button type="button" id="bs-close" aria-label="${t('Tutup','Close')}">×</button><h2 id="bs-heading">${t('Konsultasi gratis','Free consultation')}</h2>
 <label for="bs-topic">${t('Tujuan diskusi','Discussion goal')}</label>
 <select id="bs-topic"><option value="">${t('Umum','General')}</option>${cases.map(([name,,,goal],i)=>`<option value="${i}" data-goal="${goal}">${name}</option>`).join('')}</select>
 <div id="bs-preview" aria-live="polite"></div>
 <div>${t('Angka dan pilihan inspeksi tidak disertakan. Anda memutuskan apakah akan mengirim pesan di WhatsApp.','No figures or inspection answers are included. You choose whether to send the message in WhatsApp.')}</div>
 <label class="bs-consent"><input type="checkbox" id="bs-ok" autocomplete="off">${t('Teruskan pesan di atas ke WhatsApp.','Pass the message above to WhatsApp.')}</label>
 <button type="button" class="btn btn-dark" id="bs-send" disabled>${t('Lanjut ke WhatsApp','Continue to WhatsApp')}</button></dialog>`
 const head=html.slice(0,start).replace(/<!--bs-assets-->[\s\S]*?<!--end-bs-assets-->/,'').replace('</head>','<!--bs-assets--><link rel="stylesheet" href="/assets/css/business-studio.css"><script defer src="/assets/js/business-studio.js"></script><!--end-bs-assets--></head>')
 return head+hero.replace(/^ +$/gm,"")+html.slice(end)
}
