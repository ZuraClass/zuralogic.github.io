// Localized examples alongside the existing, separately sourced proof and inquiry.
const examples={
 'business-systems':[
  'Di satu gudang, petugas mencatat barang masuk lalu mengecek apakah jumlahnya sesuai dengan stok fisik.|One warehouse records incoming goods and checks stock differences.',
  'Di pabrik, kepala produksi membandingkan pemakaian bahan baku, produk baik, dan produk cacat tiap shift. Tim perlu menentukan siapa yang boleh melihat, mengubah, dan menyetujui catatan.|A factory compares material usage, accepted units and rejects by shift. Define who may view, edit and approve records.',
  'Banyaknya proses, pembagian tugas, dan sumber data memengaruhi biaya awal. Kita bisa mencoba AppSheet atau aplikasi web dengan data contoh. Jika perlu terhubung ke sistem lain, kita harus mengecek izin akses dan cara pertukaran datanya.|Workflows, roles and data sources drive initial effort. Test AppSheet or a web app with sample data. Integrations need verified permissions and interfaces.',
  'Tanyakan biaya lisensi tiap pengguna, biaya hosting, dan biaya bantuan setelah sistem mulai dipakai.|Check per-user licenses, hosting and ongoing support.',
  'Pastikan penawaran merinci alur kerja yang akan dipetakan, fitur yang akan diuji, dan dokumentasi yang akan Anda terima.|Workflow map, tested features and documentation as agreed.'
 ],
 automation:[
  'Buat rekap mingguan dari satu tabel penjualan.|Prepare a weekly summary from one sales table.',
  'Gabungkan beberapa sumber, periksa catatan ganda dan tandai data yang perlu ditinjau sebelum laporan dikirim.|Combine sources, check duplicates and flag records for review before sending a report.',
  'Jumlah sumber, aturan pengecekan dan cara menangani kegagalan memengaruhi biaya awal. Pastikan izin dan kuota sebelum menghubungkan aplikasi.|Sources, validation rules and failure handling affect setup cost. Verify permissions and quotas before connecting apps.',
  'Periksa biaya layanan pihak ketiga, penggunaan API dan pemeliharaan jika sumber berubah.|Check provider fees, API usage and maintenance if sources change.',
  'Peta pemicu dan hasil, alur yang diuji serta panduan menangani kegagalan sesuai kesepakatan.|Trigger and output map, tested workflow and troubleshooting notes as agreed.'
 ],
 'website-development':[
  'Satu halaman penawaran dengan tombol WhatsApp.|One offer page with a WhatsApp link.',
  'Website perusahaan dengan beberapa halaman layanan, navigasi dan formulir sesuai kesiapan platform.|A company site with multiple service pages, navigation and a form subject to platform readiness.',
  'Jumlah halaman, kesiapan materi, desain dan integrasi memengaruhi biaya pembuatan.|Page count, content readiness, design and integrations affect build cost.',
  'Konfirmasi perpanjangan domain, hosting, layanan formulir dan pemeliharaan.|Confirm domain renewal, hosting, form services and maintenance.',
  'Halaman responsif, navigasi, dasar SEO dan dokumentasi sesuai kesepakatan.|Responsive pages, navigation, SEO basics and documentation as agreed.'
 ],
 'website-redesign':[
  'Rapikan tampilan ponsel dan jalur kontak di halaman utama.|Improve mobile layout and the contact path on the homepage.',
  'Susun ulang navigasi dan konten. Petakan URL penting serta uji ulang formulir. Pengalihan URL bergantung pada hosting.|Restructure navigation and content. Map priority URLs and retest forms. Redirects depend on hosting.',
  'Biaya awal dipengaruhi jumlah halaman, kondisi sistem lama dan fungsi yang perlu dipertahankan.|Initial cost depends on page count, the existing system and features to preserve.',
  'Periksa kontrak hosting, lisensi yang masih dibutuhkan dan pemeliharaan.|Review hosting, retained licenses and maintenance.',
  'Audit awal, desain baru, pemeriksaan fungsi dan dokumentasi sesuai kesepakatan.|Initial audit, refreshed design, functional checks and documentation as agreed.'
 ]
}
export const stripBuyer=html=>html.replace(/<!--buyer-->[\s\S]*?<!--endbuyer-->/g,'')
export function buyerPage(html,route,lang){
 const en=lang==='en',t=s=>s.split('|')[+en],prefix=en?'/en':''
 const wrap=s=>'<!--buyer-->'+s+'<!--endbuyer-->'
 const key=route.split('/')[2],row=examples[key]
 if(!row)return html
 const card=(label,copy,extra='')=>'<article class="card"><h3>'+t(label)+'</h3><p>'+t(copy)+extra+'</p></article>'
 const link=(href,label)=>'<a style="text-decoration:underline;font-weight:700" href="'+prefix+href+'">'+t(label)+' ↗</a>'
 const choices=key==='business-systems'?'<p>'+link('/products/','Template|Template')+' '+t('bisa menjadi pilihan jika cara kerjanya sudah sesuai. Cek apakah paketnya mencakup bantuan pemasangan. Jika ada kebutuhan khusus, bahas dulu bersama tim kami.|for standard workflows. Setup help depends on the package. For custom workflows, map requirements with the team.')+'</p>':''
 const panel='<div class="buyer-scope" style="margin-bottom:20px"><div class="intro"><h2>'+t('Apa yang memengaruhi biaya?|What affects the cost?')+'</h2><p>'+t(key==='business-systems'&&!en?'Dua contoh berikut menunjukkan bagaimana kebutuhan tiap usaha bisa berbeda. Pastikan rincian biaya tercantum dalam penawaran.':'Contoh untuk diskusi. Pastikan rincian dalam penawaran sebelum mulai.|Examples for discussion. Confirm the scope in the proposal before starting.')+'</p></div><div class="grid two">'+
  card(key==='business-systems'&&!en?'Gudang di satu lokasi':'Contoh sederhana|Simple example',row[0])+card(key==='business-systems'&&!en?'Produksi beberapa shift':'Contoh lebih kompleks|More complex example',row[1],(key==='business-systems'?' '+link('/insights/daily-production-yield/','Pelajari cara menghitung persentase produk baik di Excel|Calculate production yield in Excel'):''))+card(key==='business-systems'&&!en?'Biaya pembuatan sistem':'Pekerjaan awal|Initial work',row[2])+card(key==='business-systems'&&!en?'Biaya setelah sistem digunakan':'Biaya berjalan yang perlu dicek|Ongoing costs to check',row[3])+
  '</div><div class="card" style="margin-top:16px"><h3>'+t('Dari diskusi hingga serah terima|From discovery to handover')+'</h3><p>'+t(key==='business-systems'&&!en?'Kita bahas kebutuhan tim Anda dan sepakati penawarannya. Setelah itu, kami membuat, menguji, dan menyerahkan sistem sesuai kesepakatan.':'Bahas kebutuhan → sepakati penawaran → terapkan dan uji → serah terima.|Discuss needs → agree on a proposal → implement and test → hand over.')+'</p><p>'+t(row[4])+'</p>'+choices+
  (key.startsWith('website')?link(key==='website-development'?'/services/website-redesign/':'/services/website-development/',key==='website-development'?'Sudah punya website? Lihat opsi desain ulang|Already have a site? Explore redesign':'Belum punya website? Lihat opsi pembuatan|No site yet? Explore a new build'):link('/gethelp/#advisor','Petakan alur kerja Anda|Map your workflow'))+'</div></div>'
 const marker='<section class="section" id="inquiry">'
 if(!html.includes(marker))throw Error(route)
 return html.replace(marker,marker+wrap(panel)).replace(/(<a [^>]*href="#deliverables"[^>]*>)[\s\S]*?<\/a>/, (full,start)=>full+wrap(start.replace('#deliverables','#inquiry')+t('Cakupan &amp; biaya|Scope &amp; costs')+'</a>'))
}
