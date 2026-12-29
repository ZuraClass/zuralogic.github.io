// Each process owns its unit, data relationship and handoff. No throughput estimates.
export const version='advisor-1.1.1'
const processes={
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
 factory:['Manufaktur|Manufacturing','batch quality stock'],
 transport:['Distribusi dan logistik|Distribution and logistics','ship stock order'],
 people:['SDM atau jasa|HR or services','time job'],
 online:['Toko online|E-commerce','order returns ship stock'],
 mixed:['Lainnya atau lintas bidang|Other or cross-industry','stock sale batch quality ship time job order returns']
}
const goals={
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
 add('tools','Dari mana data berasal? Bisa lebih dari satu.|Where do records come from? Select all that apply.',{paper:'Kertas atau chat|Paper or chat',sheet:'Spreadsheet',app:'Aplikasi atau database|Application or database',none:'Mulai dari nol|Starting from scratch'},true)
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
 if(has('tools','sheet'))checks.push('Periksa rumus dan lindungi kolom acuan.|Check formulas and protect reference columns.')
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
 move:'Mutasi barang|Stock movements',count:'Hasil hitung fisik|Physical counts',ticket:'Nomor dan tanggal struk|Receipt header',line:'Rincian barang per struk|Receipt lines',payment:'Pembayaran|Payments',refund:'Retur dan kondisi barang|Returns and item condition',production:'Perintah produksi|Production orders',lot:'Batch produksi|Production batches',usage:'Pemakaian bahan|Material usage',output:'Hasil produksi|Production output',inspection:'Hasil inspeksi|Inspection results',order:'Pesanan|Orders',parcel:'Kiriman|Shipments',clock:'Kehadiran|Attendance',leave:'Izin dan cuti|Leave requests',approval:'Persetujuan|Approvals',job:'Penugasan dan hasil|Assignments and outcomes',invoice:'Tagihan dan jatuh tempo|Invoices and due dates',total:'Rekap per periode|Periodic totals',event:'Riwayat pekerjaan|Work history',
 proof:'Bukti terima|Proof of delivery',files:'Lampiran pendukung|Supporting attachments',extra:'Catatan lain|Other records'
}
export const groups=[
 ['Data acuan|Reference lists',Object.keys(records).slice(0,Object.keys(records).indexOf('move'))],
 ['Transaksi|Transactions',Object.keys(records).slice(Object.keys(records).indexOf('move'),-3)],
 ['Bukti dan lainnya|Evidence and other',['proof','files','extra','?']]
]
// minimum, optional, proposed actions, reviewed output
const specs={
 stock:['product site move count','vendor','Catat masuk dan keluar per kode|Log receipts and issues by code','Bandingkan saldo dengan hitung fisik|Compare balances with counts','Daftar selisih per lokasi|Variance list by site'],
 sale:['product ticket line payment','customer','Hubungkan tiap baris ke nomor struk|Link each line to a receipt number','Cocokkan subtotal dan pembayaran|Match subtotals to payments','Rekap kas per giliran|Cash summary per shift'],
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
   const start=a.deep&&gaps.length?'Tim mencari sumber untuk catatan yang belum dikonfirmasi|Team locates sources for unconfirmed records':has('tools','sheet')?'Admin memeriksa kode di salinan spreadsheet|Admin checks codes in a spreadsheet copy':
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
 stock:['Sistem stok digital|Digital stock tracking','Pantau stok per lokasi untuk tahu kapan perlu memesan lagi.|See stock by site to decide when to reorder.',
 'Catat barang masuk dan keluar di formulir digital.|Log incoming and outgoing goods in a digital form.',
 'Perbarui saldo tiap barang di setiap lokasi.|Update each item’s balance by site.',
 'Lihat stok menipis di dasbor. Cek selisih dengan hitung fisik.|See low stock on a dashboard. Check discrepancies with a physical count.'],
 sale:['Kasir digital|Digital checkout','Lihat penjualan dan selisih kas saat tutup giliran.|See sales and cash differences at shift close.',
 'Pilih produk dan jumlah di layar kasir.|Select products and quantities at checkout.',
 'Simpan rincian struk dan cara bayar.|Save receipt lines and payment method.',
 'Bandingkan rekap per giliran dengan uang yang diterima.|Compare shift totals with money received.'],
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
export function proposal(a){
 const id=design(a).plans[0]?.id
 if(!id)return null
 const [title,benefit,...flow]=solutions[id]
 const emphasis={
  errors:id==='stock'?'Telusuri selisih stok ke catatan keluar masuk sebelum mengoreksi saldo.|Trace stock mismatches to movement records before correcting balances.':'Cocokkan hasil dengan sumber untuk menemukan selisih.|Match outcomes to source records to spot mismatches.',
  slow:'Tampilkan siapa yang perlu meninjau agar keputusan tidak tertahan.|Show who needs to review each item to avoid approval delays.',
  repeat:'Gunakan kembali catatan awal agar tim tidak mengetik ulang.|Reuse the original entry to avoid retyping.'
 }
 return {title,flow,benefit:emphasis[a.goal]||benefit}
}
