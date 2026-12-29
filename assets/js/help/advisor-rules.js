// Each process owns its unit, data relationship and handoff. No throughput estimates.
export const version='advisor-1.2.2'
const processes={
 yield:['Pemakaian bahan per unit jadi (yield)|Material use per finished unit (yield)','perintah produksi|work orders','Perintah produksi → pemakaian bahan → hasil baik dan cacat → rasio|Work order → material usage → good and rejected output → ratio','Operator mencatat bahan dan hasil per shift. Pengawas memeriksa satuan dan memisahkan hasil nol sebelum menghitung rasio.|Operators log inputs and output by shift. Supervisors check units and separate zero output before calculating ratios.'],
 output:['Hasil produksi per shift atau perintah kerja|Output by shift or work order','perintah produksi|work orders','Produk → perintah kerja → shift → hasil baik|Product → work order → shift → good output','Ketua tim mencatat target. Operator melaporkan hasil baik. Pengawas meninjau selisih per shift.|Team leads enter targets. Operators report good units. Supervisors check shift variances.'],
 scrap:['Barang cacat dan sisa bahan|Rejects and scrap','kejadian cacat atau sisa|reject or scrap events','Batch → jenis kerugian → jumlah dan satuan → tindakan|Batch → loss type → quantity and unit → action','Operator memisahkan barang cacat dari sisa bahan. Pemeriksa memverifikasi alasan dan penanggung jawab perbaikan.|Operators separate rejects from scrap. Inspectors verify reasons and corrective owners.'],
 stock:['Cocokkan stok|Reconcile stock','perpindahan stok|stock movements','Barang + lokasi → mutasi → saldo per lokasi|Item + location → movement → balance by site','Petugas gudang mencatat barang masuk dan keluar. Pengawas memeriksa selisih fisik.|Warehouse staff log receipts and issues. A supervisor checks physical discrepancies.'],
 sale:['Catat penjualan kasir|Record checkout sales','struk|receipts','Nomor struk → baris produk → pembayaran|Receipt header → product line → payment','Kasir mencatat rincian penjualan. Penanggung jawab mencocokkan total dengan pembayaran.|The cashier records sale lines. A lead reconciles totals with payments.'],
 batch:['Produksi per batch dan resep bahan (BOM)|Production batches and bills of materials','batch|batches','Kode produk → baris bahan resep → perintah produksi → pemakaian per batch → hasil|Product ID → BOM rows → production order → batch usage → output','Perencana menetapkan resep. Operator mencatat pemakaian dan hasil tiap tahap. Pengawas meninjau susut.|The planner sets a recipe. Operators log inputs and outputs per stage. A supervisor reviews losses.'],
 quality:['Periksa mutu|Inspect quality','inspeksi|inspections','Standar + batch → pemeriksaan → keputusan|Standard + batch → inspection → decision','Pemeriksa mencatat temuan. Penanggung jawab memutuskan rilis atau perbaikan.|An inspector records findings. A lead decides on release or rework.'],
 ship:['Pantau pengiriman|Track deliveries','kiriman|shipments','Rute + pesanan → kiriman → bukti terima|Route + order → shipment → delivery record','Koordinator menetapkan rute. Kurir memperbarui status. Admin menelusuri keterlambatan.|A dispatcher assigns routes. Couriers update status. Admin staff investigate delays.'],
 time:['Kehadiran dan izin|Attendance and leave','catatan kehadiran atau izin|attendance or leave entries','Pegawai + tim → jadwal → kehadiran → persetujuan|Employee + team → shift → attendance → approval','Staf mencatat kehadiran. Atasan memeriksa pengecualian. HR membatasi akses per tim.|Staff record attendance. Managers check exceptions. HR restricts access by team.'],
 job:['Jadwalkan layanan|Schedule service jobs','pekerjaan|jobs','Layanan + tim → penugasan → hasil|Service + team → assignment → result','Admin menjadwalkan pekerjaan. Pelaksana mencatat hasil. Koordinator memeriksa penyelesaian.|Admin staff schedule work. The operator records outcomes. A coordinator checks completion.'],
 order:['Kelola pesanan online|Manage online orders','pesanan|orders','Produk + kanal → pesanan → status pemenuhan|Product + channel → order → fulfillment status','Admin memeriksa pesanan ganda. Tim gudang menyiapkan barang dan memperbarui status.|Admin staff check duplicates. Warehouse staff prepare items and update status.'],
 returns:['Pantau retur|Track returns','retur|returns','Baris penjualan → retur → hasil pemeriksaan|Sale line → return → inspection result','Staf mencocokkan barang dengan transaksi asal. Pengawas memeriksa kondisi sebelum stok berubah.|Staff match items to the original sale. A supervisor checks condition before stock changes.'],
 bill:['Pantau tagihan|Track invoices','tagihan|invoices','Pelanggan → tagihan → pembayaran|Customer → invoice → payment','Admin menandai jatuh tempo. Keuangan mencocokkan pembayaran sebelum tindak lanjut.|Admin staff flag due dates. Finance reconciles payments before follow-up.'],
 report:['Rangkum laporan|Consolidate reports','laporan|reports','Indikator + periode → rekap → selisih|Metric + period → summary → variance','Pemilik data menyepakati definisi angka. Analis membandingkan rekap dengan sumber.|Data owners agree on metric definitions. An analyst compares totals to source records.'],
 other:['Proses lain|Other process','kejadian|events','Jenis pekerjaan → kejadian → hasil|Work type → event → outcome','Pelaksana menunjukkan satu contoh tanpa data pribadi. Penanggung jawab menunjukkan bagian yang tersendat.|An operator walks through one anonymous example. A lead identifies the bottleneck.']
}
const sectors={
 retail:['Toko atau kasir|Retail or POS','stock sale returns'],
 factory:['Manufaktur|Manufacturing','output yield scrap batch quality stock'],
 transport:['Distribusi dan logistik|Distribution and logistics','ship stock order'],
 people:['SDM atau jasa|HR or services','time job'],
 online:['Toko online|E-commerce','order returns ship stock'],
 mixed:['Lainnya atau lintas bidang|Other or cross-industry','stock sale output yield scrap batch quality ship time job order returns']
}
const goals={
 website:['Website untuk menarik calon pelanggan|Website for new inquiries','Tentukan tindakan pengunjung.|Choose the visitor action.'],
 errors:['Angka sering berbeda|Records disagree','Cocokkan satu transaksi dengan sumbernya sebelum mengubah saldo.|Match one event to its source before adjusting balances.'],
 repeat:['Pekerjaan berulang|Repetitive work','Cari satu data yang diketik dua kali dan tentukan sumber utamanya.|Find one value entered twice and choose its source of truth.'],
 slow:['Persetujuan lambat|Slow approvals','Tetapkan siapa yang memutuskan dan kapan pekerjaan bisa lanjut.|Name the decision maker and define when work can proceed.'],
 blind:['Sulit memantau hasil|Poor visibility','Sepakati satu indikator dan siapa yang memperbaruinya.|Agree on one metric and who keeps it current.'],
 outside:['Bukan masalah operasional|Non-operational need','Gunakan asisten cepat untuk menjelajahi layanan, produk atau materi belajar.|Use quick assistance to explore services, products or learning resources.']
}
const range=['1–10','11–100','101–1,000','1,001+']
const keys=s=>s.split(' ')
const labels=obj=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,v[0]]))
const choices=(arr)=>Object.fromEntries(arr.map((x,i)=>[i,x]))
const known=x=>x && x!=='?'
export function steps(a){
 const list=[]
 const add=(id,title,options,multi=false)=>list.push({id,title,options:{...options,'?':'Belum yakin|Not sure'},multi})
 add('goal','Apa kendala utama Anda?|What gets in the way most?',labels(goals))
 if(a.goal==='website'){
   add('siteType','Sudah punya website untuk calon pelanggan?|Already have a website for prospective customers?',{new:'Belum, perlu website baru|No, I need a new site',existing:'Sudah, ingin memperbaikinya|Yes, I want to improve it'})
   return list
 }
 if(a.goal==='outside')return list
 add('sector','Di bidang apa Anda bekerja?|Which field do you work in?',labels(sectors))
 const ids=keys((sectors[a.sector]||sectors.mixed)[1]+' bill report other')
 add('work','Proses mana yang perlu diperbaiki? Pilih satu atau lebih.|Which processes need improvement? Select one or more.',Object.fromEntries(ids.map(k=>[k,processes[k][0]])),true)
 const main=processes[a.work?.[0]]
 if(!main||!a.deep)return list
 add('data','Catatan apa yang sudah tersedia? Pilih jenisnya saja.|Which records are available? Select types only.',catalog(a.work.filter(k=>ids.includes(k))),true)
 add('users','Berapa orang yang akan memakai sistem?|How many people will use it?',choices(['1','2–10','11–50','51+']))
 add('roles','Siapa yang terlibat? Bisa lebih dari satu.|Who is involved? Select all that apply.',{entry:'Pelaksana|Operators',approve:'Penyetuju|Approvers',view:'Pembaca laporan|Report viewers',partner:'Mitra luar|External partners'},true)
 add('sites','Berapa lokasi kerja?|How many sites?',choices(['1','2–5','6+']))
 const [id,en]=main[1].split('|')
 add('daily',`Jumlah ${id} per hari biasa di semua lokasi?|Daily ${en} across all sites on a typical day?`,choices(range))
 add('peak',`Jumlah ${id} pada hari tersibuk di semua lokasi?|Daily ${en} across all sites on the busiest day?`,choices(range))
 if(keys('order sale batch ship bill returns').includes(a.work[0]))add('lines',`Berapa baris item per transaksi (${id})?|How many item lines per event (${en})?`,choices(['1','2–10','11–50','51+']))
 add('tools','Dari mana data berasal? Bisa lebih dari satu.|Where do records come from? Select all that apply.',{paper:'Kertas atau chat|Paper or chat',excel:'Microsoft Excel',sheet:'Spreadsheet lain|Other spreadsheets',app:'Aplikasi atau database|Application or database',none:'Mulai dari nol|Starting from scratch'},true)
 add('access','Bagaimana tim bekerja? Bisa lebih dari satu.|How does the team work? Select all that apply.',{net:'Selalu terhubung|Always online',mobile:'Ponsel|Mobile',offline:'Perlu bekerja tanpa internet|Offline work needed'},true)
 add('link','Perlu terhubung ke sistem lain?|Need to connect another system?',{none:'Tidak|No',sap:'SAP',oracle:'Oracle',other:'Sistem lain|Another system'})
 if(known(a.link)&&a.link!=='none')add('exchange','Bagaimana data perlu berpindah?|How should records move?',{file:'Berkas berkala|Periodic files',read:'Baca saja|Read only',sync:'Dua arah|Two-way sync'})
 add('limits','Apa batasannya? Bisa lebih dari satu.|Which constraints apply? Select all that apply.',{none:'Tidak ada yang diketahui|None known',keep:'Sistem lama harus tetap dipakai|Keep existing systems',secret:'Data sensitif atau akses terbatas|Sensitive data or restricted access',law:'Aturan khusus atau audit|Regulatory or audit requirements'},true)
 return list
}
export function assess(a){
 const active=steps(a)
 const work=(a.work||[]).filter(k=>processes[k]&&active[2]?.options[k])
 const tasks=work.map(k=>processes[k])
 const goal=goals[a.goal]
 const base={tasks,goal,checks:[]}
 if(!work.length)return {...base,route:'clarify'}
 const uncertain=!goal||!sectors[a.sector]||work.includes('other')
 if(!a.deep)return {...base,route:uncertain?'clarify':'outline'}
 const checks=base.checks
 const has=(field,key)=>a[field]?.includes(key)
 const integration=known(a.link)&&a.link!=='none'
 const volume=known(a.daily)&&known(a.peak)&&+a.daily>+a.peak
 const connectivity=has('access','net')&&has('access','offline')
 const conflicts=[]
 if(volume)conflicts.push(['peak','Jumlah pada hari tersibuk lebih kecil dari hari biasa. Periksa kedua jumlah.|Peak volume is below typical volume. Check both counts.'])
 if(connectivity)conflicts.push(['access','Anda memilih selalu terhubung dan perlu bekerja tanpa internet. Periksa kebutuhan koneksi.|You selected both always online and offline work. Check connectivity needs.'])
 const conflict=conflicts.length>0
 const guarded=work.includes('time')||has('roles','partner')||has('limits','secret')||has('limits','law')
 const scale=[a.daily,a.peak,a.lines,a.users].includes('3')||a.sites==='2'
 const offline=has('access','offline')
 if(work.length>3)checks.push('Batasi uji pertama pada satu proses dan petakan ketergantungannya.|Limit the first trial to one process and map dependencies.')
 if(+a.users>1)checks.push('Uji pembagian akses bersama perwakilan tiap peran.|Test access with representatives of each role.')
 if(+a.lines>1)checks.push('Uji koreksi pada transaksi dengan banyak baris.|Test corrections on events with many lines.')
 if(integration)checks.push(({file:'Sepakati format dan periksa berkas ganda.|Agree on formats and check duplicate files.',read:'Minta izin baca minimum dan uji data yang kedaluwarsa.|Confirm minimum read permissions and test stale records.',sync:'Tentukan pihak yang boleh menulis dan cara menangani pembaruan ganda.|Define write ownership and resolve duplicate updates.'})[a.exchange]||'Tentukan arah pertukaran data.|Confirm exchange direction.',
 'Minta pemilik sistem memverifikasi antarmuka, izin dan biaya. Dukungan integrasi belum dipastikan.|Have the system owner verify interfaces, permissions and cost. Integration support is unconfirmed.')
 if(guarded)checks.push('Pisahkan hak lihat, ubah dan setujui. Tinjau aturan penyimpanan dan jejak audit sebelum memakai data nyata.|Separate view, edit and approval access. Review retention and audit trails before using real data.')
 if(scale||+a.peak>+a.daily)checks.push('Uji beban pada jam sibuk dengan contoh tiruan. Jumlah harian bukan jumlah pengguna serentak.|Test busy periods with synthetic examples. Daily counts do not measure concurrent users.')
 if(offline)checks.push('Uji kehilangan koneksi, penyimpanan aman dan konflik saat tersambung kembali.|Test connection loss, secure storage and conflicting updates on reconnect.')
 if(has('access','mobile'))checks.push('Coba input dan koreksi di layar ponsel.|Try entry and corrections on a phone.')
 if(+a.sites>0)checks.push('Gunakan kode lokasi dan periksa akses antar cabang.|Use site codes and check cross-branch access.')
 if(has('data','files'))checks.push('Batasi akses dan masa simpan lampiran.|Limit attachment access and retention.')
 if(a.data?.some(k=>groups[0][1].includes(k)))checks.push('Bersihkan daftar acuan dan beri kode unik.|Deduplicate master lists and assign unique codes.')
 if(a.data?.some(k=>groups[1][1].includes(k)))checks.push('Simpan waktu, status dan rujukan transaksi asal.|Keep timestamps, status and original transaction references.')
 if(has('tools','paper'))checks.push('Samakan format catatan sebelum memindahkan data.|Standardize notes before migrating records.')
 if((has('tools','sheet')||has('tools','excel')))checks.push('Periksa rumus dan lindungi kolom acuan.|Check formulas and protect reference columns.')
 if(has('tools','app')||has('limits','keep'))checks.push('Periksa fitur dan ekspor yang sudah ada sebelum mengganti alat.|Check existing features and exports before replacing tools.')
 if(has('roles','approve'))checks.push('Pisahkan pembuat dan pemeriksa saat memungkinkan.|Separate entry and review where feasible.')
 if(has('roles','view'))checks.push('Berikan akses baca saja untuk laporan.|Use read-only access for reporting.')
 const missing=active.filter(q=>!['tools','data'].includes(q.id)&&!known(q.multi?a[q.id]?.[0]:a[q.id])).map(q=>q.title)
 const simple=work.length===1&&+a.users<=1&&a.sites==='0'&&+a.peak<=1&&!(+a.lines>1)&&!has('roles','approve')&&!has('limits','keep')
 const route=conflict?'check':integration||guarded||scale||offline||work.length>3?'review':missing.length||uncertain?'clarify':simple?'existing':'pilot'
 return {...base,route,missing,conflicts,custom:!conflict&&(integration||scale||offline)}
}

// Catalog keys are shared across processes. Required records are planning assumptions.
const records={
 product:'Produk dan kode barang|Products and item codes',material:'Bahan dan satuan|Materials and units',vendor:'Pemasok|Suppliers',bom:'Resep dan jumlah bahan per produk|Bill of materials and quantities',site:'Lokasi penyimpanan|Storage sites',standard:'Standar mutu|Quality criteria',customer:'Pelanggan bila diperlukan|Customers if needed',team:'Tim|Teams',staff:'Pegawai|Employees',shift:'Jadwal kerja|Shifts',service:'Jenis layanan|Service types',channel:'Kanal penjualan|Sales channels',route:'Rute|Routes',metric:'Definisi indikator|Metric definitions',kind:'Jenis pekerjaan|Work types',
 move:'Mutasi barang|Stock movements',target:'Target per shift|Shift targets',reject:'Barang cacat|Rejected units',waste:'Sisa bahan dan satuan|Scrap and unit',reason:'Alasan dan tindakan|Reason and action',count:'Hasil hitung fisik|Physical counts',ticket:'Nomor dan tanggal struk|Receipt header',line:'Rincian barang per struk|Receipt lines',payment:'Pembayaran|Payments',refund:'Retur dan kondisi barang|Returns and item condition',production:'Perintah produksi|Production orders',lot:'Batch produksi|Production batches',usage:'Pemakaian bahan|Material usage',output:'Hasil produksi|Production output',inspection:'Hasil inspeksi|Inspection results',order:'Pesanan|Orders',parcel:'Kiriman|Shipments',clock:'Kehadiran|Attendance',leave:'Izin dan cuti|Leave requests',approval:'Persetujuan|Approvals',job:'Penugasan dan hasil|Assignments and outcomes',invoice:'Tagihan dan jatuh tempo|Invoices and due dates',total:'Rekap per periode|Periodic totals',event:'Riwayat pekerjaan|Work history',
 proof:'Bukti terima|Proof of delivery',files:'Lampiran pendukung|Supporting attachments',extra:'Catatan lain|Other records'
}
export const groups=[
 ['Data acuan|Reference lists',Object.keys(records).slice(0,Object.keys(records).indexOf('move'))],
 ['Transaksi|Transactions',Object.keys(records).slice(Object.keys(records).indexOf('move'),-3)],
 ['Bukti dan lainnya|Evidence and other',['proof','files','extra','?']]
]
// minimum, optional, proposed actions, reviewed output
const specs={
 yield:['product material production shift usage output reject','bom lot waste','Pisahkan pemakaian menurut bahan dan satuan|Group usage by material and unit','Tandai hasil nol untuk ditinjau|Flag zero output for review','Pemakaian per unit baik per shift|Usage per good unit by shift'],
 output:['product production shift target output','lot reject','Catat target dan realisasi|Record planned and actual output','Bandingkan shift untuk produk yang sama|Compare shifts for the same product','Selisih terhadap target|Variance from target'],
 scrap:['product lot reject waste reason','shift material','Pisahkan jumlah cacat dan berat sisa|Separate reject counts from scrap weights','Kelompokkan penyebab per batch|Group causes by batch','Daftar penyebab dan tindakan|Causes and action list'],
 stock:['product site move count','vendor','Catat masuk dan keluar per kode|Log receipts and issues by code','Bandingkan saldo dengan hitung fisik|Compare balances with counts','Daftar selisih per lokasi|Variance list by site'],
 sale:['product ticket line payment','customer','Hubungkan tiap baris ke nomor struk|Link each line to a receipt number','Cocokkan subtotal dan pembayaran|Match subtotals to payments','Rekap kas per shift|Cash summary per shift'],
 batch:['product material bom production lot usage output','vendor','Turunkan kebutuhan bahan dari resep|Derive material needs from the recipe','Bandingkan pemakaian dan hasil tiap batch|Compare usage and yield per batch','Selisih hasil per perintah produksi|Yield variance per production order'],
 quality:['lot standard inspection','approval','Catat uji per standar|Log tests by criterion','Pisahkan batch yang perlu diperiksa ulang|Flag batches for reinspection','Daftar batch yang ditahan atau dirilis|Held or released batches'],
 ship:['route order parcel proof','customer','Kelompokkan kiriman per rute|Group shipments by route','Tandai bukti terima yang belum ada|Flag missing delivery records','Kiriman yang perlu ditelusuri|Shipments to investigate'],
 time:['team staff shift clock approval','leave','Bandingkan jam masuk dengan jadwal|Compare clock-in with shifts','Arahkan pengecualian ke atasan|Route exceptions to managers','Rekap kehadiran terbatas per tim|Restricted attendance report by team'],
 job:['service team job','customer staff shift','Alokasikan jadwal per tim|Allocate time by team','Tandai pekerjaan yang belum selesai|Flag unfinished jobs','Antrean tindak lanjut|Follow-up queue'],
 order:['product channel order','customer payment','Periksa nomor pesanan per kanal|Check order numbers by channel','Pantau barang yang belum disiapkan|Track unprepared items','Daftar siap kirim|Dispatch list'],
 returns:['product line refund','ticket payment','Cari baris penjualan asal|Locate the original sale line','Pisahkan barang rusak|Separate damaged items','Daftar barang layak kembali ke stok|Items eligible for restocking'],
 bill:['customer invoice payment','order','Urutkan tagihan menurut jatuh tempo|Sort invoices by due date','Kurangi saldo dengan pembayaran tercatat|Deduct recorded payments','Daftar tagihan terbuka|Open invoices'],
 report:['metric total','approval','Samakan periode rekap|Align reporting periods','Tandai angka yang berbeda dari sumber|Flag differences from source totals','Rekap yang sudah diperiksa|Reviewed summary'],
 other:['kind event','team','Petakan urutan kerja|Map the sequence','Tandai titik tunggu|Mark waiting points','Satu hambatan untuk diuji|One bottleneck to test']
}
function catalog(ids){
 const unique=new Set(ids.flatMap(k=>keys(specs[k].slice(0,2).join(' '))))
 return Object.fromEntries([...unique,'files','extra'].map(k=>[k,records[k]]))
}
const links=[
 ['yield','output','Cocokkan jumlah produk baik pada perintah dan shift yang sama.|Match good units for the same work order and shift.'],
 ['yield','scrap','Periksa jumlah cacat dan sisa bahan secara terpisah untuk setiap batch.|Check rejects and material waste separately per batch.'],
 ['yield','stock','Cocokkan bahan yang dipakai dengan mutasi keluar untuk perintah yang sama.|Match usage to stock issues for the same work order.'],
 ['output','stock','Cocokkan hasil yang diterima gudang dengan hasil baik.|Reconcile warehouse receipts with good output.'],
 ['sale','stock','Cocokkan barang di struk dengan mutasi keluar.|Match receipt items with stock issues.'],
 ['batch','stock','Cocokkan hasil batch dengan mutasi masuk.|Match batch output with stock receipts.'],
 ['batch','quality','Gunakan nomor batch untuk memeriksa status mutu sebelum rilis.|Check quality status by batch number before release.'],
 ['returns','stock','Periksa kondisi retur sebelum mencatat mutasi masuk.|Check returned items before recording receipts.'],
 ['order','ship','Cocokkan nomor pesanan dengan bukti terima.|Match order numbers with delivery records.'],
 ['time','job','Cek jadwal tim sebelum membagi tugas.|Check team shifts before assigning jobs.']
]
export function design(a){
 const allowed=steps(a)[2]?.options
 const ids=(a.work||[]).filter(k=>allowed?.[k]&&specs[k])
 const selected=a.deep?(a.data||[]).filter(k=>catalog(ids)[k]):[]
 const has=(field,key)=>a.deep&&a[field]?.includes(key)
 const plans=ids.map(id=>{
   const [min,extra,first,second,output]=specs[id]
   const minimum=keys(min)
   const gaps=minimum.filter(k=>!selected.includes(k))
   const extras=keys(extra+' files').filter(k=>selected.includes(k))
   const features=[first,second]
   if(extras.includes('vendor'))features.push('Telusuri pemasok dari kode barang masuk|Trace suppliers by incoming item code')
   else if(extras.includes('leave'))features.push('Cek izin sebelum menandai ketidakhadiran|Check leave before flagging absences')
   else if(extras.includes('customer'))features.push('Cari riwayat lewat kode pelanggan bila diizinkan|Look up history by customer code when authorized')
   else if(extras.includes('files'))features.push('Batasi akses bukti per transaksi|Restrict evidence access per transaction')
   else if(extras.length)features.push('Tautkan catatan tambahan ke transaksi asal|Link extra records to their source event')
   if(has('roles','approve'))features.push('Pisahkan input dan persetujuan|Separate entry from approval')
   const start=a.deep&&gaps.length?'Tim mencari sumber untuk catatan yang belum dikonfirmasi|Team locates sources for unconfirmed records':(has('tools','sheet')||has('tools','excel'))?'Admin memeriksa kode di salinan spreadsheet|Admin checks codes in a spreadsheet copy':
     has('tools','app')?'Admin memeriksa pemetaan kolom aplikasi|Admin checks application field mapping':
     has('tools','paper')?'Admin menyalin satu contoh anonim dari catatan|Admin transcribes one anonymous example':
     'Tim menyiapkan satu contoh tiruan|Team prepares one synthetic example'
   const finish=has('roles','approve')?'Penyetuju memeriksa sebelum rilis|Approver checks before release':'Penanggung jawab meninjau hasil|Lead reviews the outcome'
   const safeguard=has('limits','secret')||has('limits','law')||id==='time'?'Gunakan contoh anonim dan batasi akses menurut peran.|Use anonymous examples and restrict access by role.':
     has('access','offline')?'Uji pencatatan tanpa jaringan lalu cek duplikat saat tersambung.|Test offline entry and check duplicates after reconnecting.':''
   const references=extras.map(key=>{
     const source={vendor:id==='batch'?'material':'product',customer:id==='sale'?'ticket':minimum.at(-1),
       leave:'shift',payment:id==='returns'?'refund':'order',ticket:'line',approval:minimum.at(-1),
       order:'invoice',staff:'team',shift:'job'}[key]||minimum.at(-1)
     return [source,key]
   })
   return {id,minimum,gaps,extras,references,features,start,finish,output,safeguard,bySite:a.deep&&+a.sites>0}
 })
 const shared=Object.keys(records).filter(k=>plans.filter(p=>p.minimum.includes(k)||p.extras.includes(k)).length>1)
 return {plans,selected,shared,links:links.filter(([x,y])=>ids.includes(x)&&ids.includes(y)).map(x=>x[2])}
}
export const recordName=k=>records[k]

// Proposed workflows describe a possible pilot, independent of vendor selection.
export const solutions={
 yield:['Sistem pemantauan produksi|Production monitoring system','Lihat berapa bahan yang terpakai untuk setiap unit jadi yang lolos pemeriksaan.|See how much material goes into each accepted unit.',
 'Catat bahan per jenis, satuan dan perintah kerja.|Record material by type, unit and work order.',
 'Pisahkan hasil baik, barang cacat dan sisa per shift.|Separate good output, rejects and scrap by shift.',
 'Hitung bahan per unit baik. Jika belum ada hasil baik, tampilkan peringatan tanpa rasio.|Calculate material per good unit. If there are no good units yet, show a warning instead of a ratio.',
 'Bandingkan rasio untuk produk dan satuan yang sama di dasbor shift.|Compare ratios for the same product and units on a shift dashboard.'],
 output:['Dasbor hasil produksi|Production output dashboard','Temukan shift yang tertinggal dari target produksi.|Find shifts falling behind target.',
 'Masukkan target per produk dan perintah kerja.|Enter targets by product and work order.',
 'Catat hasil baik dan cacat saat shift selesai.|Log good and rejected units at shift end.',
 'Bandingkan realisasi dengan target di dasbor per shift.|Compare actual output against targets on the shift dashboard.'],
 scrap:['Pelacakan barang cacat dan sisa|Reject and scrap tracking','Temukan penyebab barang cacat dan sisa bahan per tahap produksi.|Find the causes of rejects and scrap at each production stage.',
 'Tandai batch dan tahap saat masalah muncul.|Tag the batch and stage where a problem appears.',
 'Catat jumlah cacat terpisah dari berat sisa bahan.|Log rejected counts separately from scrap weight.',
 'Urutkan penyebab di laporan dan tetapkan tindak lanjut.|Rank causes in a report and assign follow-up.'],
 stock:['Sistem stok digital|Digital stock tracking','Pantau stok per lokasi untuk tahu kapan perlu memesan lagi.|See stock by site to decide when to reorder.',
 'Catat barang masuk dan keluar di formulir digital.|Log incoming and outgoing goods in a digital form.',
 'Perbarui saldo tiap barang di setiap lokasi.|Update each item’s balance by site.',
 'Lihat stok menipis di dasbor. Cek selisih dengan hitung fisik.|See low stock on a dashboard. Check discrepancies with a physical count.'],
 sale:['Kasir digital|Digital checkout','Lihat penjualan dan selisih kas saat tutup shift.|See sales and cash differences at shift close.',
 'Pilih produk dan jumlah di layar kasir.|Select products and quantities at checkout.',
 'Simpan rincian struk dan cara bayar.|Save receipt lines and payment method.',
 'Bandingkan rekap per shift dengan uang yang diterima.|Compare shift totals with money received.'],
 batch:['Pelacakan produksi per batch|Batch production tracking','Temukan tahap yang memakai bahan melebihi rencana.|Spot stages using more material than planned.',
 'Pilih resep digital untuk perintah produksi.|Choose a digital recipe for the production order.',
 'Catat pemakaian bahan dan hasil dengan nomor batch.|Log materials and output under the batch number.',
 'Bandingkan hasil dengan target di laporan selisih.|Compare output with targets in a variance report.'],
 quality:['Inspeksi mutu digital|Digital quality checks','Ketahui batch mana yang perlu diperiksa ulang.|See which batches need reinspection.',
 'Buka daftar uji sesuai nomor batch.|Open the test checklist for the batch.',
 'Masukkan hasil tiap uji dan tandai yang di luar batas.|Record each result and flag outliers.',
 'Kirim daftar temuan ke pemeriksa untuk keputusan rilis.|Route findings to a reviewer for release decisions.'],
 ship:['Papan status pengiriman|Delivery status board','Temukan kiriman yang belum sampai tanpa mencari riwayat chat.|Spot outstanding deliveries without searching chats.',
 'Kelompokkan pesanan per rute di papan digital.|Group orders by route on the board.',
 'Kurir memperbarui status dan mencatat bukti terima.|Couriers update status and log delivery evidence.',
 'Tinjau daftar terlambat untuk menentukan tindak lanjut.|Review delays to decide which deliveries to follow up.'],
 time:['Absensi dan izin digital|Digital attendance and leave','Lihat kekosongan jadwal tanpa membuka data seluruh tim.|Spot gaps without exposing everyone’s records.',
 'Staf mencatat kehadiran atau izin di formulir.|Staff record attendance or leave in a form.',
 'Bandingkan dengan jadwal dan teruskan pengecualian ke atasan.|Compare entries with shifts and route exceptions to managers.',
 'Tampilkan rekap hanya untuk pihak berwenang.|Show a summary only to authorized viewers.'],
 job:['Kalender layanan bersama|Shared service calendar','Lihat tim yang tersedia dan pekerjaan yang masih tertunda.|Find available teams and outstanding jobs.',
 'Masukkan permintaan di kalender digital.|Add the request to a digital calendar.',
 'Pilih slot kosong dan tetapkan pelaksana.|Choose a free slot and assign an operator.',
 'Perbarui hasil agar sisa pekerjaan terlihat di antrean.|Update outcomes to show remaining work in a queue.'],
 order:['Papan pesanan online|Online order board','Pisahkan pesanan yang perlu dikemas dari yang siap dikirim.|See which orders need packing and which can ship.',
 'Masukkan nomor pesanan dan kanal penjualan.|Enter order numbers and sales channels.',
 'Cek duplikat sebelum membuat daftar kemas digital.|Check for duplicates before creating a digital packing list.',
 'Tandai paket selesai agar muncul di daftar siap kirim.|Mark packed orders for the dispatch list.'],
 returns:['Pelacakan retur digital|Digital returns tracking','Bedakan barang yang bisa dijual kembali dari barang rusak.|Separate resalable items from damaged goods.',
 'Cari transaksi asal lewat nomor struk.|Look up the original receipt number.',
 'Catat kondisi barang pada formulir retur.|Log item condition in the return form.',
 'Tampilkan daftar yang disetujui untuk kembali ke stok.|List approved items for restocking.'],
 bill:['Pemantauan tagihan digital|Digital invoice tracking','Ketahui tagihan yang perlu ditindaklanjuti hari ini.|See which invoices need follow-up today.',
 'Catat nomor tagihan, nilai dan jatuh tempo.|Record invoice numbers, amounts and due dates.',
 'Cocokkan pembayaran dengan nomor tagihan.|Match payments to invoices.',
 'Urutkan sisa tagihan di dasbor berdasarkan keterlambatan.|Sort outstanding balances by days overdue on the dashboard.'],
 report:['Dasbor laporan berkala|Periodic reporting dashboard','Lihat perubahan angka antarperiode dari satu tampilan.|Compare periods in one view.',
 'Tentukan ukuran dan sumber angka di tabel bersama.|Define metrics and sources in a shared table.',
 'Kelompokkan catatan menurut periode yang sama.|Group entries into comparable periods.',
 'Sorot perubahan pada grafik lalu periksa sumbernya.|Highlight changes on a chart and check their sources.'],
 other:['Contoh papan kerja digital|Example digital task board','Coba satu pekerjaan untuk mencari titik tunggu.|Try one task to locate delays.',
 'Buat kartu digital untuk satu contoh anonim.|Create a digital card for one anonymous example.',
 'Tandai penanggung jawab dan status tiap tahap.|Mark the owner and status at each stage.',
 'Tinjau antrean yang tertahan sebelum memilih solusi.|Review stalled items before choosing a solution.']
}
// Named routes mirror published services, product pages and the platform selection guide.
const systems='services/business-systems', automation='services/automation'
const productPaths={
 pos:'products/zura-pos-lite-aplikasi-kasir-siap-pakai-untuk-usaha-kecil',
 store:'products/zura-sm-aplikasi-manajemen-toko-berbasis-web'
}
const production=['yield','output','scrap','batch','quality']
function website(kind){
 const redesign=kind==='existing'
 const unknown=!['existing','new'].includes(kind)
 return {
  web:true, provisional:unknown,
  title:unknown?'Konsultasi website bisnis|Business website consultation':redesign?'Perbaikan website untuk menjaring pelanggan|Website redesign for inquiries':'Halaman penawaran bisnis|Business landing page',
  benefit:unknown?'Apakah Anda perlu halaman baru atau ingin memperbaiki halaman yang ada?|Do you need a new page or improvements to an existing one?':'Bantu calon pelanggan memahami penawaran dan menghubungi Anda.|Help prospects understand the offer and get in touch.',
  tech:unknown?'':redesign?'Website responsif|Responsive website':'Landing page',
  why:redesign?'Periksa navigasi dan tombol kontak di ponsel sebelum mengubah desain.|Check mobile navigation and contact buttons before redesigning.':'Fokuskan satu halaman responsif pada satu penawaran dan satu jalur kontak.|Focus one responsive page on one offer and a single contact path.',
  path:unknown?'services':redesign?'services/website-redesign':'services/website-development',
  label:unknown?'Jelajahi layanan website|Explore website services':redesign?'Lihat layanan redesign|Explore redesign':'Lihat pembuatan website|Explore website development',
  flow:[redesign?'Tinjau halaman yang sulit dipahami.|Review confusing pages.':'Tentukan pelanggan yang dituju.|Identify your audience.','Tampilkan penawaran dan contoh pekerjaan.|Present the offer and work examples.','Uji tombol konsultasi di ponsel.|Test the consultation button on mobile.']
 }
}
function technology(a,ids,state){
 const main=ids[0]
 const result={path:systems,label:'Lihat layanan sistem bisnis|Explore business systems'}
 const has=(key,value)=>a.deep&&a[key]?.includes(value)
 const integrated=a.deep&&known(a.link)&&a.link!=='none'
 const restricted=has('roles','partner')||has('limits','secret')||has('limits','law')
 const offline=has('access','offline')
 const scaled=a.deep&&([a.users,a.daily,a.peak,a.lines].includes('3')||a.sites==='2'||ids.length>3)
 const recurring=['bill','report'].includes(main)&&a.goal==='repeat'
 const review=why=>({...result,provisional:true,tech:'',why})
 if(state.route==='check')return review('Perbaiki jawaban di bawah sebelum memilih teknologi.|Correct the answers below before choosing technology.')
 if(!known(a.goal)||!known(a.sector)||ids.includes('other'))return review('Diskusikan satu contoh dengan Zuralogic. Siapa mencatat dan siapa memeriksa hasilnya?|Discuss one example with Zuralogic. Who enters and reviews it?')
 const keep=has('limits','keep')||has('tools','app')
 const staff=ids.includes('time')
 const evaluate=(tech,why,alternative)=>({...result,tech,why,alternative,provisional:true})
 const web='Aplikasi web + basis data|Web app + database'
 const access='Gunakan data tiruan dan batasi akses sesuai tugas. Minta pemilik data memeriksa izin sebelum uji nyata.|Use synthetic data and grant only the access each role needs. Require owner review before a live trial.'
 const sync='Uji penyimpanan aman tanpa internet dan perubahan ganda saat tersambung kembali.|Test secure offline storage and conflicting changes on reconnect.'
 const load='Uji beban jam sibuk dan akses antarunit dengan data tiruan sebelum menentukan kapasitas.|Test peak load and cross-team access with synthetic data before sizing.'
 const existing='Periksa izin ekspor dan format sumber. Coba satu tahap tanpa mengubah sistem lama.|Check export rights and source formats. Trial one stage without changing the existing system.'
 const combine=parts=>[0,1].map(i=>parts.filter(Boolean).map(x=>x.split('|')[i]).join(' ')).join('|')
 const guard=combine([(restricted||staff)&&access,offline&&sync,scaled&&load,keep&&existing])
 if(integrated){
   const file=a.exchange==='file'
   const tech=file?'Aplikasi web + impor berkas|Web app + file import':'Aplikasi web + penghubung API|Web app + API connector'
   const why=file?'Uji impor contoh berkas untuk alur ini. Pemilik sistem perlu memastikan format dan izin ekspor.|Trial a sample file import for this workflow. The system owner must confirm format and export rights.':
     'Kaji pertukaran data untuk alur ini. Pastikan API, izin dan arah data bersama pemilik sistem. Koneksi belum terverifikasi.|Assess data exchange for this workflow. Confirm APIs, permissions and direction with the system owner. Connectivity is unverified.'
   return evaluate(tech,combine([why,(restricted||staff)&&access]),combine([offline&&sync,scaled&&load,keep&&existing,
     file?'Untuk berkas yang cocok di Google Workspace, kaji Apps Script untuk impor berkala setelah izin disetujui.|For compatible Google Workspace files, evaluate Apps Script for scheduled imports after authorization.':
     'Jika API tidak tersedia, periksa apakah pertukaran berkas diizinkan.|If APIs are unavailable, check whether file exchange is permitted.']))
 }
 if(a.deep&&state.missing?.length)return review('Konfirmasi skala kerja, akses dan integrasi yang belum diketahui sebelum memilih alat.|Confirm unknown workload, permissions and integration requirements before choosing tools.')
 if(scaled||keep||restricted||(staff&&main!=='time')){
   const tech=keep&&!scaled&&!restricted?'Aplikasi web + impor bertahap|Web app + phased import':web
   return evaluate(tech,combine([main==='report'?'Uji grafik dari salinan tabel sumber.|Trial charts from a copy of the source table.':
     main==='yield'?'Uji pencatatan bahan dan rekap hasil per shift.|Trial material entry and shift yield reports.':
     'Uji alur di bawah dengan contoh tiruan.|Trial the workflow below with synthetic examples.',guard]),
     'Lanjutkan hanya jika uji akses, keamanan dan kebutuhan operasional terpenuhi.|Proceed only if access, security and operational checks pass.')
 }
 if(offline)return evaluate('AppSheet + Google Sheets',combine([sync,staff&&access]),
   'Jika uji gagal, kaji aplikasi khusus dengan penyimpanan lokal yang aman.|If testing fails, assess a custom app with secure local storage.')
 if(recurring&&has('tools','excel'))return evaluate('Aplikasi web + impor tabel|Web app + table import',
   main==='report'?'Uji grafik berkala dari salinan Excel. Periksa format dan izin sebelum menjadwalkan pembaruan.|Trial recurring charts from an Excel copy. Check format and permissions before scheduling updates.':
   'Uji daftar jatuh tempo dari salinan Excel. Periksa izin sebelum memperbarui saldo.|Trial a due list from an Excel copy. Check permissions before updating balances.',
   'Jika tabel boleh dipindah ke Google Workspace, kaji Google Sheets untuk tampilan dan Apps Script untuk pembaruan berkala.|If migration to Google Workspace is authorized, assess Google Sheets for display and Apps Script for scheduled updates.')
 if(main==='time')return {...result,provisional:true,tech:'AppSheet + Google Sheets',
   why:'Uji formulir absensi di AppSheet dan rekap terbatas di Google Sheets dengan data tiruan. Verifikasi akses per peran sebelum memakai data staf.|Pilot attendance forms in AppSheet and a restricted Google Sheets summary with synthetic data. Verify role access before using staff records.',
   alternative:'Jika izin per tim tidak dapat dibatasi, hentikan uji dan tinjau rancangan akses bersama pemilik data.|If team access cannot be restricted, stop the pilot and review permissions with the data owner.'}
 if(ids.includes('time'))return review('Pisahkan akses data staf dari proses utama. Uji pembagian peran dengan data tiruan sebelum menghubungkan keduanya.|Separate staff access from the main process. Test roles with synthetic data before linking the two.')
 if(a.sector==='retail'&&ids.every(k=>['stock','sale'].includes(k))&&a.goal!=='slow'&&(!a.deep||(a.sites==='0'&&+a.users<=1&&!has('roles','approve')))){
   const simple=main==='sale'&&ids.length===1
   return {...result,path:simple?productPaths.pos:productPaths.store,tech:simple?'ZURA POS Lite':'ZURA SM',
    label:simple?'Periksa fitur ZURA POS Lite|Check ZURA POS Lite features':'Periksa fitur ZURA SM|Check ZURA SM features',
    why:simple?'Uji pencatatan penjualan, pembayaran dan tutup kas untuk satu toko.|Try recording sales, payments and cash closing for one shop.':'Untuk satu toko, cocokkan penerimaan barang dan penjualan dengan stok fisik.|For one store, reconcile receipts and sales against physical stock.',
    alternative:'Periksa batas lisensi dan kebutuhan per cabang. Jika alur standar tidak cocok, bahas sistem khusus.|Check licensing and branch requirements. Discuss a custom system if standard workflows do not fit.'}
 }
 if(recurring&&ids.length===1&&!has('tools','excel')){
   return {...result,path:automation,label:'Lihat otomasi bisnis|Explore business automation',tech:'Google Sheets + Apps Script',
    why:main==='bill'?'Jika memakai Google Workspace, tampilkan saldo di Google Sheets. Apps Script memperbarui daftar jatuh tempo sesuai jadwal.|In Google Workspace, show balances in Google Sheets. Apps Script refreshes the due list on schedule.':'Jika memakai Google Workspace, tampilkan tabel dan grafik di Google Sheets. Apps Script memperbarui rekap sesuai jadwal.|In Google Workspace, display tables and charts in Google Sheets. Apps Script refreshes the summary on schedule.',
    alternative:'Jika sumber di luar Google, periksa akses dan format ekspor sebelum memilih otomasi.|For non-Google sources, check access and export formats before selecting automation.'}
 }
 const purpose={
   sale:'Uji formulir tutup kas di AppSheet dan rekap selisih per shift di Google Sheets.|Test an AppSheet cash closing form and shift variances in Google Sheets.',
   stock:'Uji formulir mutasi di AppSheet dan rekap selisih di Google Sheets untuk tim kecil.|For a small team, try AppSheet movement forms and Google Sheets variance reports.',
   ship:'Uji pembaruan status kurir di AppSheet dan rekap rute di Google Sheets.|Try courier status updates in AppSheet and route summaries in Google Sheets.',
   order:'Uji antrean pesanan di AppSheet dengan rekap per kanal di Google Sheets.|Try an AppSheet order queue with channel summaries in Google Sheets.',
   job:'Uji jadwal bersama di AppSheet dan daftar tugas tim di Google Sheets.|Try shared scheduling in AppSheet and a team task list in Google Sheets.',
   bill:'Uji input pembayaran di AppSheet dan rekap jatuh tempo di Google Sheets.|Try AppSheet payment entries and due-date summaries in Google Sheets.',
   report:'Uji pengumpulan angka di AppSheet dan perbandingan periode di Google Sheets.|Try AppSheet data collection and Google Sheets period comparisons.',
   returns:'Uji formulir retur di AppSheet dengan riwayat kondisi barang di Google Sheets.|Try AppSheet return forms with condition history in Google Sheets.'
 }
 return {...result,tech:'AppSheet + Google Sheets',
  why:production.includes(main)?'Uji formulir operator di AppSheet dan rekap per shift di Google Sheets untuk tim kecil.|Pilot operator forms in AppSheet and shift summaries in Google Sheets for a small team.':
  purpose[main]||'Untuk tim kecil, uji input lewat AppSheet dan rekap di Google Sheets.|For a small team, try AppSheet for entry and Google Sheets for summaries.',
  alternative:a.goal==='repeat'?'Jika rekap harus berjalan terjadwal di Google Workspace, evaluasi Google Apps Script setelah memeriksa izin.|For scheduled Google Workspace summaries, assess Google Apps Script after checking permissions.':'Periksa lisensi dan izin Google. Jika pemisahan akses atau beban serentak tidak terpenuhi, evaluasi aplikasi web dengan basis data.|Check Google licenses and permissions. If access separation or concurrency needs are unmet, evaluate a web app with a database.'}
}
// One targeted step per goal. Keep the process outcome and other steps intact.
const actions={
 yield:{
  errors:[1,'Cocokkan unit baik dan cacat dengan catatan shift. Pisahkan sisa bahan.|Check good and rejected counts against shift records. Separate scrap.'],
  slow:[3,'Tampilkan rasio per shift untuk produk dan satuan yang sama. Minta pengawas menyetujui rekap sebelum terbit.|Show shift ratios for the same product and units. Ask a supervisor to approve the summary before release.'],
  repeat:[0,'Ambil daftar bahan dari perintah kerja. Isi hanya pemakaian aktual dan satuannya.|Load the material list from the work order. Enter only actual usage and units.']
 },
 output:{
  errors:[1,'Cari laporan ganda untuk shift dan perintah yang sama sebelum menjumlahkan unit baik.|Check duplicate reports for the same shift and order before totaling good units.'],
  slow:[2,'Tampilkan selisih target per shift agar pengawas dapat menyetujui atau mengembalikan laporan hasil.|Show target gaps by shift so a supervisor can approve or return the output report.'],
  repeat:[0,'Salin target produk dari perintah kerja ke formulir shift.|Copy product targets from the work order into the shift form.']
 },
 scrap:{
  errors:[1,'Cek ulang jumlah unit cacat per batch dan timbang sisa bahan secara terpisah.|Recheck reject counts by batch and weigh scrap separately.'],
  slow:[2,'Urutkan penyebab cacat dan minta persetujuan pengawas atas tindakan perbaikan.|Rank reject causes and request supervisor approval for corrective action.'],
  repeat:[0,'Pilih batch dan gunakan kembali daftar penyebab cacat per tahap.|Select the batch and reuse defect reasons by stage.']
 },
 stock:{
  errors:[2,'Telusuri selisih hitung fisik ke mutasi ganda atau terlewat sebelum koreksi.|Trace physical count mismatches to duplicate or missing movements before correction.'],
  slow:[2,'Kirim selisih hitung fisik ke kepala gudang untuk persetujuan koreksi saldo.|Send count discrepancies to the warehouse lead for approval of balance adjustments.'],
  repeat:[0,'Pilih kode barang sekali agar nama dan satuan terisi saat mencatat masuk atau keluar.|Select an item code once to fill its name and unit for receipts or issues.']
 },
 sale:{
  errors:[2,'Cocokkan struk per metode bayar dengan uang masuk dan tandai selisih kas.|Match receipts by payment method to money received and flag cash discrepancies.'],
  slow:[2,'Tampilkan selisih kas per shift. Minta persetujuan penyelia sebelum menutup kas.|Show cash discrepancies by shift. Request supervisor approval before closing the register.'],
  repeat:[1,'Gunakan keranjang yang sama untuk membuat struk dan mencatat pembayaran.|Reuse the basket to create the receipt and record payment.']
 },
 batch:{
  errors:[2,'Telusuri selisih pemakaian terhadap resep menurut bahan dan tahap produksi.|Trace usage differences against the recipe by material and production stage.'],
  slow:[0,'Minta kepala produksi menyetujui versi resep sebelum membuka batch digital.|Ask the production lead to approve the recipe version before opening the digital batch.'],
  repeat:[0,'Isi daftar bahan batch dari resep yang tersimpan untuk produk tersebut.|Populate the batch material list from the saved product recipe.']
 },
 quality:{
  errors:[1,'Bandingkan hasil uji dengan batas standar dan tandai satuan yang keliru.|Compare test results to standard limits and flag incorrect units.'],
  slow:[2,'Tampilkan batch yang menunggu persetujuan rilis beserta temuan untuk pemeriksa.|Show batches awaiting release approval with findings for the inspector.'],
  repeat:[0,'Buka ulang templat inspeksi produk untuk batch berikutnya.|Reuse the product inspection template for the next batch.']
 },
 ship:{
  errors:[1,'Cocokkan nomor kiriman dengan bukti terima dan tandai tujuan yang berbeda.|Match shipment IDs to delivery receipts and flag destination mismatches.'],
  slow:[0,'Ajukan daftar muatan per rute di papan digital. Tunggu persetujuan koordinator sebelum berangkat.|Submit each route manifest on the board. Wait for dispatcher approval before departure.'],
  repeat:[0,'Buat daftar kiriman dari pesanan yang sudah dicatat, dikelompokkan per rute.|Build the dispatch list from existing orders grouped by route.']
 },
 time:{
  errors:[1,'Tandai jam masuk ganda atau tidak sesuai shift untuk diperiksa atasan.|Flag duplicate or off-shift clock-ins for manager review.'],
  slow:[1,'Tampilkan permintaan izin yang menunggu persetujuan atasan bersama jadwal shift.|Show leave requests awaiting manager approval alongside shift schedules.'],
  repeat:[0,'Isi jadwal dari daftar shift agar staf cukup mengonfirmasi kehadiran atau izin.|Prefill the shift roster so staff only confirm attendance or leave.']
 },
 job:{
  errors:[1,'Tandai jadwal yang bentrok sebelum menugaskan tim.|Flag conflicting appointments before assigning the team.'],
  slow:[1,'Ajukan slot dan tim untuk persetujuan koordinator sebelum mengunci jadwal.|Submit a slot and team for coordinator approval before booking.'],
  repeat:[0,'Gunakan templat layanan untuk menjadwalkan pekerjaan rutin.|Use a service template to schedule recurring jobs.']
 },
 order:{
  errors:[1,'Cocokkan produk dan jumlah dengan pesanan asal sebelum mencetak daftar kemas.|Match items and quantities to the original order before printing a packing list.'],
  slow:[2,'Tampilkan paket yang menunggu persetujuan tim gudang sebelum masuk daftar kirim.|Show parcels awaiting warehouse approval before adding them to dispatch.'],
  repeat:[1,'Gunakan rincian pesanan untuk membuat daftar kemas tanpa mengetik ulang.|Reuse order lines to generate the packing list without retyping.']
 },
 returns:{
  errors:[1,'Cek jumlah dan kondisi barang retur terhadap baris struk asal.|Check returned quantities and condition against original receipt lines.'],
  slow:[2,'Minta pengawas menyetujui barang retur yang boleh kembali ke stok.|Ask the supervisor to approve returns eligible for restocking.'],
  repeat:[0,'Pilih struk untuk menyalin rincian barang ke formulir retur.|Select the receipt to copy items into the return form.']
 },
 bill:{
  errors:[1,'Periksa pembayaran ganda dan selisih nominal per nomor tagihan.|Check duplicate payments and amount mismatches by invoice number.'],
  slow:[2,'Tampilkan saldo jatuh tempo untuk persetujuan keuangan sebelum pengingat dikirim.|Show overdue balances for finance approval before any reminder is sent.'],
  repeat:[2,'Perbarui daftar jatuh tempo dari saldo terbuka setiap hari tanpa menyalin ulang.|Refresh the daily due list from outstanding balances without copying entries.']
 },
 report:{
  errors:[2,'Bandingkan total grafik dengan tabel sumber dan tandai periode yang tidak cocok.|Compare chart totals to the source table and flag mismatched periods.'],
  slow:[2,'Tampilkan grafik untuk persetujuan pemilik data sebelum membagikan laporan.|Present the chart for data-owner approval before sharing the report.'],
  repeat:[2,'Perbarui grafik berkala dari tabel tanpa menyalin ulang angka.|Refresh recurring charts from the table without copying figures.']
 },
 other:{
  errors:[1,'Di tahap mana catatan pekerjaan mulai berbeda?|Where do work records first diverge?'],
  slow:[1,'Tahap mana yang perlu persetujuan dan siapa yang memutuskan?|Which step needs approval and who decides?'],
  repeat:[1,'Di tahap mana informasi yang sama diketik ulang?|Where is the same information retyped?']
 }
}
export function proposal(a){
 if(a.goal==='website')return website(a.siteType)
 const ids=design(a).plans.map(p=>p.id)
 const id=ids[0]
 if(!id)return null
 const tech=technology(a,ids,assess(a))
 let [title,benefit,...flow]=solutions[id]
 if(id==='stock'&&(a.sector!=='retail'||tech.path===productPaths.store||a.goal==='slow'||ids.length>1)){
   title=a.sector==='factory'?'Pencocokan stok pabrik|Factory inventory reconciliation':'Pencocokan persediaan|Inventory reconciliation'
   benefit='Temukan selisih antara catatan dan jumlah fisik per barang.|Spot mismatches between recorded and physical quantities by item.'
   flow=[a.sector==='factory'?'Catat penerimaan dan pengeluaran bahan atau barang jadi.|Record receipts and issues of materials or finished goods.':'Catat barang masuk dan keluar.|Record stock receipts and issues.',
    'Bandingkan saldo tercatat dengan hitung fisik.|Compare recorded balances with physical counts.',
    'Telusuri selisih sebelum menyetujui koreksi.|Trace mismatches before approving adjustments.']
 }
 if(id==='stock'&&a.goal==='errors')benefit='Cari penyebab selisih antara catatan barang dan hitung fisik.|Trace mismatches between stock records and physical counts.'
 const action=actions[id][a.goal]
 if(action)flow[action[0]]=action[1]
 const secondary=ids.slice(1).map(key=>({
   title:key==='stock'?'Pencocokan stok|Stock reconciliation':solutions[key][0],
   outcome:actions[key][a.goal]?.[1]||(key==='stock'?'Bandingkan mutasi dengan hitung fisik.|Compare movements against physical counts.':solutions[key][1])
 }))
 const excel=a.deep&&a.tools?.includes('excel')
 return {...tech,title,benefit,flow,secondary,production:production.includes(id),
 source:excel?'Jadikan salinan Excel sebagai titik awal. Periksa kolom, satuan dan izin tanpa mengubah berkas asli.|Start from an Excel copy. Check columns, units and permissions without changing the original.':
 production.includes(id)?'Sudah memakai Excel? Mulai dari salinan data yang diperiksa.|Already using Excel? Start with a checked copy.':''}
}
