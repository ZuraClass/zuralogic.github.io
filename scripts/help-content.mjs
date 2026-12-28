// Public directory: stable ID, group, route, ID/EN title and summary, both-language aliases.
export const categories = {
  start:['Flag','Mulai di sini','Getting started'],
  web:['Globe','Website & desain ulang','Websites & redesign'],
  business:['Briefcase','Sistem & otomasi','Systems & automation'],
  digital:['Boxes','Produk digital','Digital products'],
  technical:['BookOpen','Belajar & alat','Learning & tools'],
  billing:['LifeBuoy','Bantuan & kontak','Support & contact']
};
const web='/services/website-development/';
export const directory=[
  ['development','web',web,'Pembuatan website','Website development','Pelajari pilihan situs perusahaan dan landing page.','Explore company websites and landing pages.','company website|website perusahaan|company profile|website development|pembuatan website|landing page'],
  ['studio','web',web+'#website-studio','Website Studio','Website Studio','Susun kebutuhan dan pratinjau website.','Plan and preview a website.','simulator|perencana website|website builder'],
  ['redesign','web','/services/website-redesign/','Desain ulang website','Website redesign','Tinjau navigasi, struktur, dan pengalaman seluler.','Review navigation, structure and the mobile experience.','website redesign|desain ulang website|revamp|modernisasi situs'],
  ['systems','business','/services/business-systems/','Sistem bisnis khusus','Custom business systems','Stok gudang dan penjualan tidak cocok? Petakan cara tim mencatat transaksi sebelum menghubungkan data.','Inventory and sales don’t match? Map how your team records transactions before connecting systems.','sistem bisnis|custom business system|aplikasi custom|dashboard|custom app|gudang|stok gudang|integrasi data|warehouse|inventory and sales|data integration|stok tidak sinkron dengan penjualan|inventory and sales do not match'],
  ['automation','business','/services/automation/','Otomasi bisnis','Business automation','Pelajari otomasi laporan dan pekerjaan berulang.','Explore reporting and repetitive workflow automation.','otomatisasi bisnis|otomasi bisnis|business automation|automate|otomatisasi|automation|how to automate manual reporting|saya ingin laporan otomatis'],
  ['catalog','digital','/products/','Katalog produk','Product catalog','Bandingkan aplikasi kasir dan pengelolaan toko.','Compare point-of-sale and store management apps.','katalog produk|product catalog|kasir|produk digital|digital products|POS|aplikasi toko'],
  ['insights','technical','/insights/','Insights','Insights','Baca panduan praktis untuk bisnis Anda.','Read practical guides for your business.','artikel|articles|guides|panduan'],
  ['channel','technical','/#channel','ZuraClass','ZuraClass','Tonton tutorial teknologi dan jelajahi playlist.','Watch technology tutorials and browse playlists.','tutorial video|technology videos|youtube|belajar teknologi|learn technology'],
  ['formula','technical','/resources/formula-library/','Pustaka rumus','Formula library','Cari contoh rumus AppSheet dan Google Sheets.','Find AppSheet and Google Sheets formulas.','rumus spreadsheet|formulas|fungsi|cheat sheet'],
  ['icons','technical','/resources/svg-iconpack-free/','Pustaka ikon SVG','SVG icon library','Jelajahi ikon antarmuka dan kode SVG.','Browse interface icons and SVG code.','svg icons|ikon svg|data uri'],
  ['assistant','start','#assistant','Asisten Pintar','Smart Assistance','Pilih tujuan untuk mendapat panduan awal.','Choose a goal to get initial guidance.','smart assistance|asisten pintar|rekomendasi|recommendations'],
  ['contact','billing','#consultation','Hubungi tim','Contact the team','Untuk pertanyaan umum atau biaya aplikasi, jelaskan kebutuhan Anda kepada tim lewat WhatsApp.','For general questions or app cost inquiries, describe your needs to the team on WhatsApp.','kontak tim|contact|whatsapp|konsultasi|human help|consultation|berapa biaya membuat aplikasi|app development cost']
];
// Insights titles, summaries and URLs come from the article registry.
export const guides={
  'website-brief-checklist':['brief','web','persiapan brief website|project brief|website checklist'],
  'website-redesign-checklist':['audit','web','website audit checklist|audit situs|redesign checklist'],
  'choose-business-app-platform':['platform','business','appsheet or apps script|pilih platform|app platform'],
  'business-automation-first-workflow':['workflow','business','laporan mingguan|weekly report|alur kerja|first workflow'],
  'pos-vs-store-management':['compare','digital','POS|stok toko|store management|kasir atau toko|point of sale']
};
// ID, related resource IDs (first is the principal source), paired questions and answers, optional aliases.
export const faq={
  start:[
    ['first',['assistant','insights'],'Harus mulai dari mana?','Where should I start?','Pilih tujuan di Asisten Pintar atau baca panduan di Insights. Anda juga bisa langsung mencari topik.','Choose a goal in Smart Assistance or read an Insights guide. You can also search by topic.'],
    ['choose',['development','systems'],'Apa bedanya website dan sistem bisnis?','How do websites and business systems differ?','Website memperkenalkan bisnis ke pengunjung. Sistem bisnis membantu tim mengelola proses dan data operasional.','A website introduces your business to visitors. A business system helps your team manage workflows and records.'],
    ['prepare',['brief'],'Apa yang perlu disiapkan sebelum meminta penawaran website?','What do I need before requesting a website quote?','Siapkan tujuan, materi, kisaran anggaran, dan kriteria penerimaan untuk dibahas bersama.','Prepare your goals, content, budget range and acceptance criteria for discussion.','project preparation|persiapan proyek'],
    ['privacy',['assistant'],'Apakah saya harus mengisi identitas?','Do I need to identify myself?','Pencarian dan Asisten Pintar tidak meminta nama atau kontak. Gunakan kata kunci tanpa informasi pribadi.','Search and Smart Assistance do not ask for your name or contact details. Keep personal information out of queries.']
  ],
  web:[
    ['studio-open',['studio'],'Bagaimana cara membuka Website Studio?','How do I open Website Studio?','Ikuti tautan Website Studio untuk langsung menuju perencana di halaman pembuatan website.','Follow the Website Studio link to the planner on the website development page.'],
    ['goal',['brief','development'],'Bagaimana menentukan tujuan website?','How do I define a website goal?','Pilih satu tindakan utama pengunjung, misalnya melihat katalog atau menghubungi tim. Gunakan tujuan ini untuk menyusun isi halaman.','Choose a main visitor action, such as viewing a catalog or contacting the team. Organize your content around it.'],
    ['when',['audit','redesign'],'Kapan perlu meninjau desain website?','When should I review my website design?','Uji apakah layanan mudah ditemukan dan navigasi nyaman di ponsel. Catat langkah yang membingungkan sebelum mengubah tampilan.','Check whether services are easy to find and navigation works on phones. Note confusing steps before changing the design.'],
    ['retain',['audit'],'Apa yang perlu diperiksa saat desain ulang?','What should I check during a redesign?','Catat URL, formulir, dan tautan penting. Uji kembali jalur tersebut sesudah perubahan.','List important URLs, forms and links. Retest those paths after the changes.','regression|regresi']
  ],
  business:[
    ['map',['platform','systems'],'Bagaimana memetakan proses bisnis?','How do I map a business process?','Catat siapa yang mengisi data, siapa yang menyetujui, dan laporan yang diperlukan.','List who enters data, who approves it and which reports are needed.'],
    ['stack',['platform'],'Bagaimana memilih platform aplikasi?','How do I choose an app platform?','Bandingkan kebutuhan akses, jumlah pengguna, integrasi, dan biaya pemeliharaan dengan alur kerja Anda.','Compare access needs, user counts, integrations and maintenance costs against your workflow.'],
    ['automate',['workflow','automation'],'Tugas apa yang cocok untuk otomasi pertama?','Which task should I automate first?','Mulai dari tugas rutin dengan aturan jelas dan kesalahan yang bisa diperbaiki, seperti rekap mingguan.','Start with a recurring task that has clear rules and recoverable errors, such as a weekly summary.'],
    ['report',['workflow'],'Bagaimana merancang laporan otomatis?','How do I plan an automated report?','Tentukan sumber data, aturan pengolahan, dan bentuk hasil. Tentukan juga tindakan ketika input tidak lengkap.','Define data sources, processing rules and output format. Decide how to handle missing inputs.']
  ],
  digital:[
    ['list',['catalog'],'Di mana saya dapat melihat produk?','Where can I browse products?','Buka katalog dan pilih halaman detail untuk meninjau fitur dan informasi produk.','Open the catalog and select a detail page to review features and product information.'],
    ['pos',['compare','catalog'],'Kapan perlu aplikasi kasir?','When should I consider a POS app?','Jika fokus Anda transaksi dan pencocokan kas saat tutup shift, bandingkan fungsi kasir terlebih dahulu.','If you focus on transactions and balancing cash at shift close, compare checkout features first.'],
    ['inventory',['compare'],'Bagaimana menilai kebutuhan manajemen toko?','How do I assess my store management needs?','Periksa apakah Anda juga perlu memantau stok dan laporan operasional di luar transaksi kasir.','Consider whether you need inventory tracking and operating reports in addition to checkout.','inventory tracking|persediaan'],
    ['trial',['compare','catalog','systems'],'Apa yang sebaiknya dibandingkan sebelum membeli?','What should I compare before buying?','Bandingkan fitur dan biaya produk siap pakai dengan kebutuhan toko Anda. Jika ada langkah penting yang belum tercakup, pelajari opsi sistem khusus.','Compare the features and costs of ready-made products with your store’s needs. If an essential step is missing, explore custom systems.','standar atau custom|siap pakai atau khusus|standard vs custom|ready-made vs custom']
  ],
  technical:[
    ['watch',['channel'],'Di mana saya bisa menonton tutorial?','Where can I watch tutorials?','Buka ZuraClass di beranda, lalu pilih video terbaru, populer, atau playlist.','Open ZuraClass on the homepage and choose the latest videos, popular videos or playlist.'],
    ['read',['insights'],'Di mana panduan tertulis tersedia?','Where are the written guides?','Insights memuat bacaan tentang website, aplikasi bisnis, dan otomasi.','Insights includes guides on websites, business apps and automation.'],
    ['sheets',['formula'],'Bagaimana menemukan contoh rumus?','How can I find formula examples?','Gunakan pustaka rumus untuk memeriksa sintaks dan contoh AppSheet atau Google Sheets.','Use the formula library to check syntax and examples for AppSheet or Google Sheets.'],
    ['svg',['icons'],'Di mana bisa mencari ikon antarmuka?','Where can I find interface icons?','Jelajahi pustaka ikon dan pilih format SVG atau Data URI.','Browse the icon library and choose SVG or Data URI format.']
  ],
  billing:[
    ['reach',['contact'],'Bagaimana cara menghubungi tim?','How can I contact the team?','Buka bagian konsultasi dan pilih WhatsApp. Anda sendiri yang menentukan isi dan mengirim pesan.','Open the consultation section and choose WhatsApp. You decide what to write and send.'],
    ['payment',['contact'],'Ke mana saya bisa bertanya tentang pembayaran?','Where can I get help with a payment?','Hubungi tim untuk menjelaskan kendala penagihan. Jangan kirim data kartu atau kode verifikasi.','Contact the team about the billing issue. Do not send card details or verification codes.','bantuan pembayaran|billing support|payment help|tagihan|payment issue'],
    ['issues',['contact','assistant'],'Bagaimana meminta bantuan teknis?','How do I request technical help?','Sebutkan produk dan kendalanya, misalnya struk tidak tercetak. Beri tahu tim langkah yang sudah dicoba tanpa menyertakan sandi atau data pelanggan.','Tell the team which product you use, what went wrong (for example, a receipt won’t print) and what you tried. Leave out passwords and customer details.','technical support|dukungan teknis|masalah produk|struk|cetak struk|print receipt|printing|cannot print|tidak bisa cetak'],
    ['send',['contact'],'Apakah WhatsApp langsung mengirim pesan saya?','Does WhatsApp send my message automatically?','Tidak. Jika Anda melanjutkan dengan pesan yang disiapkan, teksnya akan dibuka di WhatsApp. Anda bisa mengubahnya sebelum mengirim sendiri.','No. If you continue with a prepared message, the text opens in WhatsApp. You can edit it before sending it yourself.']
  ]
};
