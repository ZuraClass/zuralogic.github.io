// Applied after localization. All sample values and WhatsApp topics are editorial constants.
export function businessStudio(html,lang,products){
 const t=(id,en)=>lang==='en'?en:id, prefix=lang==='en'?'/en':''
 // The ID page is also the locale generator's input. Keep EN fallback attributes byte-stable.
 const message='Halo Zuralogic, saya ingin berkonsultasi gratis tentang sistem untuk usaha saya.'
 const original='Halo Zuralogic, saya tertarik dengan Sistem bisnis custom. Saya ingin mendiskusikan kebutuhan bisnis saya.'
 html=html.replaceAll(encodeURIComponent(t(original,message)),encodeURIComponent(t(message,original)))
   .replace(t('aria-label="Main navigation"','aria-label="Navigasi utama"'),t('aria-label="Navigasi utama"','aria-label="Main navigation"'))
 const start=html.indexOf('<h1>',html.indexOf('class="hero-grid"'))
 const end=html.indexOf('</section>',start)
 const direct=html.slice(end).match(/href="(https:\/\/wa\.me\/\d+\?text=[^"]+)"/)?.[1]
 if(start<0||end<0||!direct) throw Error('Missing business service hero or contact')
 const link=(id,name,label)=>{
   const p=products.find(p=>p.id===id&&p.published!==false&&p.title.startsWith(name+' ')&&/^[a-z0-9-]+$/.test(p.slug))
   return p?`<a href="${prefix}/products/${p.slug}/">${label} · ${name}</a>`:''
 }
 const cases=[
  [t('Produksi','Production'),t('Hasil produksi','Batch yield'),
   t('Ubah berat produk baik dari 90 ke 80 kg. Lihat berapa kg yang belum tercatat.','Change good output from 90 to 80 to see the gap.'),
   t('Bagaimana cara memantau pemakaian bahan baku, produk baik, dan produk yang ditolak untuk setiap proses produksi dan shift?','Track material use, good output and rejects by batch and shift.'),
   t('Operator bisa mencatat bahan baku dan hasil produksi di AppSheet. Kepala produksi bisa membandingkan hasil tiap shift di Google Sheets.','Operators log inputs and output in AppSheet. Supervisors compare shifts in Google Sheets.')],
  [t('Gudang','Inventory'),t('Stok kopi di gudang','Stock card · Coffee'),
   t('Coba ubah jumlah barang keluar, lalu cocokkan catatan stok dengan hasil stok opname.','Edit units issued or the physical count.'),
   t('Bagaimana cara mencocokkan catatan stok dengan stok fisik dan mengetahui kapan perlu memesan lagi?','Reconcile movements with physical counts and monitor reorder levels.'),
   t('Catat barang masuk dan keluar di AppSheet, lalu cocokkan rekap Google Sheets dengan stok fisik. Apps Script bisa dipakai untuk mengirim pengingat otomatis saat stok menipis.','Log movements by location in AppSheet, reconcile in Google Sheets and consider Apps Script for reminders.')],
  [t('Penjualan','Sales'),t('Contoh nota','Sample receipt · IDR'),
   t('Ubah jumlah barang atau harga satuan untuk melihat total belanja dan sisa stok.','Edit quantities or prices to see totals and remaining stock.'),
   t('Bagaimana cara mencatat penjualan, membuat nota, dan memantau sisa stok di toko?','Connect sales, receipts and remaining stock.'),
   t('Jika Anda hanya perlu mencatat penjualan, coba lihat POS Lite. Jika stok juga perlu dipantau, lihat ZURA SM. Ada aturan khusus di toko Anda? Ceritakan cara kerja kasir Anda saat konsultasi.','Start with checkout alone or track stock too. For custom store rules, map the checkout flow first.')],
  [t('Inspeksi','Inspection'),t('Pemeriksaan mesin','Machine inspection'),
   t('Tandai bagian mesin yang perlu dicek. Daftar tindak lanjut akan muncul di bawah.','Choose a status for each part to build a follow-up list.'),
   t('Bagaimana cara mencatat temuan inspeksi dan memantau tindak lanjut teknisi?','Record findings and track maintenance follow-up.'),
   t('Tim bisa mengisi daftar pemeriksaan di AppSheet. Lihat temuan yang belum ditangani di Google Sheets. Jika perlu, gunakan Apps Script untuk mengingatkan teknisi.','Complete checks in AppSheet, track open issues in Google Sheets and consider reminders with Apps Script.')]
 ]
 const field=(key,label,value,decimal=false)=>`<label>${label}<input id="bs-${key}" type="text" inputmode="${decimal?'decimal':'numeric'}" autocomplete="off" spellcheck="false" value="${value}" aria-describedby="bs-limits-${panel} bs-errors-${panel}"></label>`
 let panel=0
 const fields=[
  ()=>`<div class="bs-fields">${field('input',t('Bahan baku','Input'),100,true)}${field('good',t('Produk baik','Good'),90,true)}${field('reject',t('Ditolak','Rejected'),10,true)}</div>`,
  ()=>`<div class="bs-fields">${field('open',t('Stok awal','Opening'),120)}${field('in',t('Masuk','In'),30)}${field('out',t('Keluar','Out'),112)}</div><div class="bs-fields">${field('actual',t('Stok fisik','Physical count'),36)}${field('min',t('Batas pesan ulang','Reorder level'),40)}</div>`,
  ()=>[t('Kopi','Coffee'),t('Teh','Tea')].map((item,j)=>`<div class="bs-fields bs-sale"><strong>${item}<span>${t('Stok','Stock')} ${[12,8][j]}</span></strong>${field('qty'+j,t('Jumlah','Qty'),2-j)}${field('price'+j,t('Harga satuan','Price'),[25000,18000][j])}</div>`).join(''),
  ()=>[t('Filter udara','Air filter'),t('Sabuk mesin','Drive belt'),t('Pelumasan','Lubrication')].map((item,j)=>`<label class="bs-inspect">${item}<select id="bs-check${j}" autocomplete="off"><option value="ok">${t('Baik','Pass')}</option><option value="check" ${j===0?'selected':''}>${t('Perlu dicek','Check')}</option></select></label>`).join('')
 ]
 const limits=[t('Isi semua berat dalam kg, maksimal 2 angka di belakang koma. Berat bahan baku harus lebih dari 0.','All weights in kg, up to 2 decimals. Input must be positive.'),t('Isi jumlah bungkus tanpa pecahan, dari 0 sampai 999.999.','Packs · whole numbers from 0 to 999,999.'),t('Isi harga dalam rupiah tanpa titik atau koma, maksimal Rp999.999.999. Tidak ada pembayaran.','Whole rupiah up to 999,999,999. No payment.'),t('Contoh ini hanya untuk mencatat temuan. Kondisi aman mesin perlu dinilai secara terpisah.','Recordkeeping example only. No safety assessment.')]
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
    ${i===0?`<details><summary>${t('Cara menghitung dan contoh shift lain','Formulas and a separate sample shift')}</summary>${t('Persentase produk baik (yield) = berat produk baik ÷ berat bahan baku × 100%. Untuk produk yang ditolak, bagi beratnya dengan berat bahan baku lalu kalikan 100%. Selisih = berat bahan baku − berat produk baik − berat produk yang ditolak. Contoh terpisah dari shift lain: dari 200 kg bahan, 176 kg menjadi produk baik dan 24 kg ditolak. Persentase produk baiknya 88%.','Yield = good output ÷ input × 100. Reject percentage also uses input. Gap = input − good − rejected. Separate previous shift example: 200 kg input → 176 kg good + 24 kg rejected, 88% yield.')}</details>`:''}
    ${i===2?`<div class="bs-products">${link('pmw9b1or1zyo','ZURA POS Lite',t('Kasir','Checkout only'))}${link('pmwatjv35rtz','ZURA SM',t('Kasir dan stok','Checkout + stock'))}</div>`:''}
   </div>
   <div class="bs-tip"><b>${t('Cara memulai','Starting option')}</b> · ${tip}</div>
   <button type="button" class="bs-talk btn btn-primary" hidden>${t('Konsultasi gratis ·','Free consultation ·')} ${name.toLowerCase()} →</button>
   </div>`
 }).join('')
 const hero=`<h1>${t('Masih pakai Excel untuk mengelola usaha Anda?','Still running your business operations in Excel?')}</h1>
 <p>${t('Saat laporan tersebar di beberapa file, selisih stok atau hasil produksi yang turun bisa luput dari perhatian. Coba simulasinya untuk melihat angka mana yang perlu Anda cek.','Change production figures, reconcile inventory, total a sale or flag an inspection issue. See what your team could track in one workflow.')}</p>
 <div class="actions"><a class="btn btn-primary" id="bs-try" href="#business-studio">${t('Coba simulasi sistem bisnis','Simulate your business system')} ↓</a><a class="btn btn-outline" id="bs-direct" href="${direct}" target="_blank" rel="noopener noreferrer">${t('Konsultasi gratis via WhatsApp','Free consultation')}</a></div>
 <div class="bs-links"><a href="#deliverables">${t('Apa yang Anda dapatkan','Deliverables')}</a><a href="#inquiry">${t('Cakupan &amp; biaya','Scope &amp; costs')}</a><a href="${prefix}/gethelp/#advisor">${t('Cari solusi yang sesuai','Map my needs')}</a></div>
 <p class="bs-fit">${t('Tim kecil bisa mulai dengan mencatat data di AppSheet dan melihat rekapnya di Google Sheets. Jika banyak orang bekerja bersamaan atau data perlu terhubung ke sistem lain, kita bisa menilai apakah Anda perlu aplikasi web dengan database sendiri.','For small workflows, test AppSheet with Google Sheets. For many simultaneous edits or integrations, assess a web app, database and API access during consultation.')}</p></div>
 <div id="business-studio" tabindex="-1">
 <div class="bs-top"><h2>Business Studio</h2><span>${t('Data contoh','Sample data')}</span></div>
 <div class="bs-warning">${t('Cukup gunakan data contoh. Tidak ada transaksi yang disimpan.','Use fictional values. No transactions are saved.')}</div>
 <div id="bs-fallback">${t('Dari 100 kg bahan baku, 90 kg menjadi produk baik dan 10 kg ditolak. Jadi, 90% bahan menjadi produk baik. Aktifkan JavaScript untuk mencoba angka lain atau ceritakan kebutuhan Anda kepada kami.','Production example: 100 kg in, 90 kg good and 10 kg rejected gives 90% yield. Enable JavaScript for the simulation or discuss your needs.')} <a href="${prefix}/?service=business-systems#contact">${t('Siapkan kebutuhan proyek','Prepare a brief')} →</a></div>
 <div id="bs-live" hidden><div class="bs-tabs" role="group" aria-label="${t('Pilih kegiatan yang ingin Anda coba','Simulation type')}">${cases.map(([name],i)=>`<button type="button" data-demo-tab="${i}" aria-pressed="${i===0}" aria-controls="demo-${i}">${name}</button>`).join('')}</div>${panels}</div></div></div></div>
 <dialog id="bs-dialog" aria-labelledby="bs-heading" data-message="${t(message,'Hi Zuralogic, I’d like a free business systems consultation.')}">
 <button type="button" id="bs-close" aria-label="${t('Tutup pratinjau pesan','Close')}">×</button><h2 id="bs-heading">${t('Pesan WhatsApp Anda','Free consultation')}</h2>
 <label for="bs-topic">${t('Apa yang ingin Anda bahas?','Discussion goal')}</label>
 <select id="bs-topic"><option value="">${t('Umum','General')}</option>${cases.map(([name,,,goal],i)=>`<option value="${i}" data-goal="${goal}">${name}</option>`).join('')}</select>
 <div id="bs-preview" aria-live="polite"></div>
 <div>${t('Angka simulasi dan hasil inspeksi tidak ikut dibagikan. Anda masih bisa mengedit pesan di WhatsApp sebelum mengirimnya.','No figures or inspection answers are included. You choose whether to send the message in WhatsApp.')}</div>
 <label class="bs-consent"><input type="checkbox" id="bs-ok" autocomplete="off">${t('Saya setuju meneruskan pesan ini ke WhatsApp.','Pass the message above to WhatsApp.')}</label>
 <button type="button" class="btn btn-dark" id="bs-send" disabled>${t('Lanjut ke WhatsApp','Continue to WhatsApp')}</button></dialog>`
 const head=html.slice(0,start).replace(/<!--bs-assets-->[\s\S]*?<!--end-bs-assets-->/,'').replace('</head>','<!--bs-assets--><link rel="stylesheet" href="/assets/css/business-studio.css"><script defer src="/assets/js/business-studio.js"></script><!--end-bs-assets--></head>')
 return head+hero.replace(/^ +$/gm,"")+html.slice(end)
}
