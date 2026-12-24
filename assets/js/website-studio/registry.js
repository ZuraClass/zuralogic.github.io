// Declaration order is display order. IDs are shared by both locales.
export const steps = ['business','structure','features','design','review'];
function list(rows) {
  return Object.fromEntries(rows.map(([id, idText, enText, idNote='', enNote='', meta={}]) =>
    [id, { label:{id:idText,en:enText}, note:{id:idNote,en:enNote}, ...meta }]));
}
export const industry = list([
  ['corporate','Perusahaan & jasa bisnis','Corporate & business services','Layanan, profil dan klien','Services, company and clients'],
  ['fnb','Makanan & minuman','Food & beverage','Menu, galeri dan reservasi','Menus, galleries and reservations'],
  ['hospitality','Hotel & akomodasi','Hotel & hospitality','Kamar, fasilitas dan pemesanan','Rooms, facilities and booking'],
  ['retail','Ritel & perdagangan','Retail & commerce','Produk, kategori dan penawaran','Products, categories and offers'],
  ['property','Properti & real estat','Property & real estate','Daftar properti, fasilitas dan pertanyaan','Listings, facilities and inquiries'],
  ['health','Kesehatan & kebugaran','Health & wellness','Layanan, praktisi dan janji temu','Services, practitioners and appointments'],
  ['education','Pendidikan & pelatihan','Education & training','Program, kursus dan pendaftaran','Programs, courses and registration'],
  ['manufacturing','Manufaktur & industri','Manufacturing & industrial','Keahlian, produk dan sertifikasi','Capabilities, products and certifications'],
  ['creative','Kreatif & profesional','Creative & professional','Portofolio, layanan dan proyek','Portfolio, services and projects'],
  ['logistics','Logistik & distribusi','Logistics & distribution','Jangkauan, layanan dan penawaran harga','Coverage, services and quotations'],
  ['other','Industri lain','Other industry','Informasi bisnis','Business information']
]);
export const primaryObjective = list([
  ['credibility','Meningkatkan kredibilitas','Build credibility'],
  ['lead_generation','Mendapatkan calon pelanggan','Generate leads'],
  ['product_showcase','Menampilkan produk','Showcase products'],
  ['online_sales','Menjual produk online','Sell products online'],
  ['reservation','Menerima reservasi','Accept reservations'],
  ['education','Berbagi informasi dan edukasi','Publish information'],
  ['personal_brand','Membangun personal branding','Build personal brand'],
  ['undecided','Belum yakin','Not sure yet']
]);
export const type = list([
  ['company_profile','Profil perusahaan','Company profile','Perkenalkan bisnis dan layanan','Introduce the business and services'],
  ['landing_page','Halaman promosi','Landing page','Satu halaman dengan tautan antarbagian','One page with section links'],
  ['product_catalog','Katalog produk','Product catalog','Tampilkan produk dan terima pertanyaan','Show products and receive inquiries'],
  ['ecommerce','Toko online','E-commerce','Rencanakan alur belanja','Plan a shopping journey'],
  ['portfolio','Portofolio','Portfolio website','Tampilkan karya pilihan','Show selected work'],
  ['content','Blog & konten','Blog & content website','Terbitkan artikel','Publish articles'],
  ['booking','Pemesanan & reservasi','Booking & reservation','Tawarkan jadwal dan layanan','Offer appointments and services'],
  ['custom','Website khusus','Custom website','Jelaskan kebutuhan khusus','Describe specific requirements'],
  ['undecided','Bantu saya memilih','Help me choose','Gunakan saran berdasarkan tujuan','Use a suggestion based on your goal']
]);
export const navigation = list([
  ['simple','Sederhana','Simple','Tautan langsung','Direct links'],
  ['dropdown','Menu tarik turun','Dropdown','Satu tingkat submenu','One submenu level'],
  ['nested','Menu bertingkat','Nested dropdown','Beberapa tingkat submenu','Multiple submenu levels'],
  ['mega','Menu besar','Mega menu','Kelompok tautan dalam kolom','Grouped links in columns']
]);
export const pages = list([
  ['home','Beranda','Home'],['about','Tentang kami','About us'],['services','Layanan','Services'],
  ['service_detail','Detail layanan','Service detail'],['products','Produk','Products'],
  ['product_detail','Detail produk','Product detail'],['portfolio','Portofolio','Portfolio'],
  ['case_studies','Studi kasus','Case studies'],['blog','Blog & wawasan','Blog & insights'],
  ['article_detail','Detail artikel','Article detail'],['team','Tim','Team'],['gallery','Galeri','Gallery'],
  ['pricing','Harga','Pricing'],['testimonials','Testimoni','Testimonials'],['faq','Tanya jawab','FAQ'],
  ['careers','Karier','Careers'],['contact','Kontak','Contact'],['booking','Pemesanan','Booking'],
  ['custom_page','Halaman khusus','Custom page']
]);
export const sections = list([
  ['hero','Banner utama','Hero banner'],['about_intro','Pengantar bisnis','Business introduction'],
  ['benefits','Keunggulan','Benefits'],['services_grid','Ringkasan layanan','Services overview'],
  ['products_grid','Etalase produk','Product showcase'],['featured_offer','Promo pilihan','Featured offer'],
  ['portfolio_grid','Galeri karya','Portfolio showcase'],['statistics','Statistik','Statistics'],
  ['process','Cara kerja','Process'],['team_grid','Perkenalan tim','Team introduction'],
  ['testimonials','Testimoni','Testimonials'],['gallery','Galeri foto','Image gallery'],
  ['pricing','Paket harga','Pricing plans'],['latest_articles','Artikel terbaru','Latest articles'],
  ['faq','Pertanyaan umum','FAQ'],['contact_form','Formulir kontak','Contact form'],
  ['map','Lokasi bisnis','Business location'],['booking_form','Formulir reservasi','Booking form'],
  ['cta_banner','Banner ajakan','Call to action'],['footer','Kaki halaman','Footer']
]);
export const groups = list([
  ['leads','Calon pelanggan','Lead generation'],['content','Pengelolaan konten','Content management'],
  ['commerce','Produk & perdagangan','Products & commerce'],['booking','Pemesanan & reservasi','Booking & reservation'],
  ['experience','Pengalaman pelanggan','Customer experience'],['integration','Integrasi bisnis','Business integration'],
  ['marketing','Pemasaran & analitik','Marketing & analytics']
]);
const group = (key, rows) => rows.map(([id, local, english, kind, requires=[]]) =>
  [id,local,english,'','',{group:key,kind,requires}]);
export const selected = list([
  ...group('leads',[
    ['whatsapp','Tombol WhatsApp','WhatsApp button','visual'],
    ['contact_form','Formulir kontak','Contact form','functional'],
    ['quotation','Permintaan penawaran','Request quotation','functional'],
    ['floating_cta','Tombol melayang','Floating CTA','visual']
  ]),
  ...group('content',[
    ['cms','Panel admin / CMS','CMS / admin panel','advanced'],
    ['blog','Blog & artikel','Blog & articles','functional'],
    ['gallery','Galeri gambar','Image gallery','visual'],
    ['video','Integrasi video','Video integration','integration']
  ]),
  ...group('commerce',[
    ['product_catalog','Katalog produk','Product catalog','functional'],
    ['product_search','Pencarian produk','Product search','functional',['product_catalog']],
    ['category_filter','Filter kategori','Category filter','functional',['product_catalog']],
    ['cart','Keranjang belanja','Shopping cart','functional',['product_catalog']],
    ['checkout','Proses pemesanan','Checkout','functional',['cart']],
    ['payment_gateway','Gerbang pembayaran','Payment gateway','integration',['checkout']]
  ]),
  ...group('booking',[
    ['booking_form','Formulir pemesanan','Booking form','functional'],
    ['calendar','Kalender janji temu','Appointment calendar','functional',['booking_form']],
    ['availability','Pengelolaan ketersediaan','Availability management','advanced',['booking_form']]
  ]),
  ...group('experience',[
    ['multilingual','Multibahasa','Multilingual','functional'],['dark_mode','Mode gelap','Dark mode','visual'],
    ['live_chat','Obrolan langsung','Live chat','integration'],['login','Login pelanggan','Customer login','advanced']
  ]),
  ...group('integration',[
    ['maps','Google Maps','Google Maps','integration'],['social','Media sosial','Social media','integration'],
    ['api','API pihak ketiga','Third-party API','advanced'],['dashboard','Dasbor bisnis','Business dashboard','advanced']
  ]),
  ...group('marketing',[
    ['analytics','Google Analytics','Google Analytics','integration'],
    ['tracking','Pelacakan konversi','Conversion tracking','integration'],['seo','SEO lanjutan','Advanced SEO','advanced']
  ])
]);
export const style = list([
  ['minimal','Minimalis','Minimal','Ruang lapang dan tipografi bersih','White space and clean type'],
  ['corporate','Profesional','Corporate','Tata letak terstruktur','Structured layout'],
  ['futuristic','Futuristik','Futuristic','Gradasi modern','Modern gradients'],
  ['elegant','Elegan','Elegant','Huruf serif dan jarak luas','Serif type and generous spacing'],
  ['creative','Kreatif','Creative','Aksen warna berani','Bold accents'],
  ['natural','Alami','Natural','Warna bumi yang hangat','Warm earth tones']
]);
export const theme = list([['light','Terang','Light'],['dark','Gelap','Dark']]);
export const colors = ['#4F46E5','#0284C7','#00856A','#F59E0B','#E44336','#C02685'];
export const options = {industry,primaryObjective,additionalObjectives:primaryObjective,type,navigation,pages,sections,selected,style,theme};
export const required = {pages:['home'],sections:['hero','footer']};
export const defaults = {
  company_profile:[['about','services','contact'],['about_intro','services_grid','benefits','cta_banner']],
  landing_page:[[],['benefits','featured_offer','faq','cta_banner']],
  product_catalog:[['products','product_detail','contact'],['products_grid','contact_form']],
  ecommerce:[['products','product_detail'],['products_grid','featured_offer','cta_banner']],
  portfolio:[['about','portfolio','contact'],['portfolio_grid','about_intro','cta_banner']],
  content:[['blog','article_detail','about'],['latest_articles']],
  booking:[['services','booking','contact'],['services_grid','booking_form','faq']],
  custom:[[],['about_intro','cta_banner']]
};
