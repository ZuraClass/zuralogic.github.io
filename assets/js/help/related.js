// Loaded only on a precise miss. One curated topic at most, never a product endorsement.


function topic(words){
  const has=group=>group.split(' ').some(w=>words.has(w));
  if(has('bitcoin crypto saham forex market flight tiket refund warranty garansi') ||
     has('select union drop insert delete script alert onclick onerror'))return;
  if(has('erp sap oracle manufaktur manufacturing laundry konveksi garment factory pabrik klinik clinic medical healthcare cashflow') ||
     (has('kas cash')&&has('masuk keluar flow')) ||
     (has('jualan jual sell selling')&&has('online')))return 'scope';
  if(has('login signin password sandi') || (has('log sign')&&has('in')) ||
     (has('masuk akses')&&has('akun aplikasi')))return 'reach';
  if(has('printer printing struk receipt receipts'))return 'issues';
  if(has('web website site situs aplikasi app')&&has('harga biaya anggaran budget cost costs price much pricing'))return 'cost';
  if(has('absensi presensi kehadiran attendance') ||
     (has('employee employees team staff staf pegawai karyawan pekerja')&&has('telat terlambat jam time clock late shifts')))return 'attendance';
  if(has('invoice invoices faktur tagihan menagih') ||
     (has('pelanggan customer customers client clients')&&has('bayar unpaid paid overdue bills')))return 'invoice';
  if(has('laporan rekap reports report summaries')&&has('penjualan sales omzet revenue mingguan bulanan monthly weekly'))return 'report';
  if(has('stok gudang inventory stock')&&has('penjualan sales transaksi transactions'))return 'systems';
  if(has('kasir pos')||(has('cash')&&has('register')))return 'pos';
  if(has('stok gudang inventory kelontong grocery') || (has('barang items')&&has('hilang missing')))return 'inventory';
  if(has('berulang repetitive recurring')&&has('tugas pekerjaan manual administrasi work tasks task'))return 'automation';
  if(has('konsultasi consultation') || (has('bicara talk speak')&&has('tim team someone human person')))return 'contact';
  if(has('website situs web')&&has('usaha bisnis umkm toko company business build bikin buat'))return 'development';
}

export function related(index,raw,category,normalize,unsafe){
  if(unsafe(raw)||raw.length>120||!/^[\p{L}\p{N} ?!.,’'-]+$/u.test(raw))return [];
  const words=normalize(raw).split(' ');
  if(words.length>16)return [];
  const id=topic(new Set(words));
  const item=index.find(row=>row.item.id===id)?.item;
  return item&&(!category||item.category===category)?[item]:[];
}
