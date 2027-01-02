(() => {
  'use strict';
  const el = key => document.getElementById('bs-' + key);
  const t = (id,en) => document.documentElement.lang.startsWith('en') ? en : id;
  const format = new Intl.NumberFormat(t('id-ID','en-US'), {maximumFractionDigits:2});
  const n = value => format.format(value);
  const money = value => t('Rp','IDR ') + n(value);
  function percent(amount,total){
    const ratio = amount * 100 / total;
    if(amount && ratio < 0.01) return '<' + n(0.01) + '%';
    if(amount < total && ratio > 99.99) return '>' + n(99.99) + '%';
    return n(ratio) + '%';
  }
  function node(tag,text){
    const item = document.createElement(tag);
    item.textContent = text;
    return item;
  }
  function row(label,value){
    const item = node('div',label);
    item.append(node('strong',value));
    return item;
  }
  function production([raw,good,reject]){
    const gap = raw-good-reject;
    if(!raw) return {bad:[0],error:t('Berat bahan baku harus lebih dari 0 kg.','Enter more than 0 kg of material.')};
    if(gap<0) return {bad:[0,1,2],error:t('Total berat produk melebihi berat bahan baku sebanyak ','Outputs exceed input by ')+n(-gap/100)+' kg. '+t('Periksa kembali angkanya. Gunakan kg untuk semua berat.','Check weights and units.')};
    const bar = node('div','');
    bar.className='bs-bar';
    for(const part of [good,reject,gap]){
      const segment=node('span','');
      segment.style.flexGrow=String(part);
      bar.append(segment);
    }
    const kg = x => n(x/100)+' kg';
    return [row(kg(raw)+t(' → Produk baik (%)',' input → Yield'),percent(good,raw)),bar,
      row(t('Berat produk baik','Good output'),kg(good)),
      row(t('Produk ditolak','Rejected'),kg(reject)+' · '+percent(reject,raw)),
      row(t('Selisih yang belum tercatat','Unaccounted'),kg(gap)),
      node('small',gap?t('Cek apakah ada bahan tersisa atau hasil produksi yang belum dicatat.','Check for leftover material or missing entries.'):t('Semua bahan sudah tercatat. Coba bandingkan hasilnya dengan shift lain.','Mass balances. Compare shifts.'))];
  }
  function inventory([start,received,issued,count,min]){
    const stock=start+received-issued;
    if(stock<0) return {bad:[2],error:t('Barang keluar tidak boleh melebihi jumlah yang tersedia, yaitu ','Maximum issue is ')+n(start+received)+'.'};
    const delta=count-stock;
    return [row(t('Stok sesuai catatan','Book stock'),n(stock)),
      row(t('Awal + masuk − keluar','Movements'),n(start)+' + '+n(received)+' − '+n(issued)),
      row(t('Selisih (fisik − catatan)','Physical − book'),(delta>0?'+':'')+n(delta)),
      node('small',(delta?t('Cek dulu selisihnya dengan menghitung ulang stok fisik. ','Check the discrepancy first. '):'')+
        (stock<=min?t('Stok tercatat sudah rendah. Periksa apakah perlu memesan lagi.','Low book stock. Review replenishment.'):t('Stok tercatat masih di atas batas pesan ulang.','Book stock exceeds the reorder level.')))];
  }
  function sales([a,p,b,q]){
    if(a>12 || b>8) return {bad:[...(a>12?[0]:[]),...(b>8?[2]:[])],error:t('Jumlah yang dijual melebihi stok. Tersedia 12 bungkus kopi dan 8 bungkus teh.','Quantity exceeds stock. Maximum 12 coffee and 8 tea.')};
    return [row(t('Total belanja','Sample total'),money(a*p+b*q)),
      row(t('Kopi × ','Coffee × ')+a,money(a*p)),row(t('Teh × ','Tea × ')+b,money(b*q)),
      node('small',t('Jumlah terjual: ','Sold ')+(a+b)+t(' · Sisa stok: kopi ',' · Coffee left ')+(12-a)+t(', teh ',', tea ')+(8-b))];
  }
  function inspection(values){
    const actions=[t('Periksa kebersihan filter.','Check filter cleanliness.'),t('Minta teknisi memeriksa keausan sabuk.','Ask a technician to check belt wear.'),t('Tinjau jadwal pelumasan.','Review lubrication schedule.')].filter((_,i)=>values[i]!=='ok');
    return [row(t('Perlu dicek','Needs review'),actions.length+' / 3'),
      ...actions.map(action=>node('div','• '+action)),
      node('small',actions.length?t('Tunjuk petugas untuk menindaklanjuti temuan, lalu periksa kembali.','Assign an owner and recheck.'):t('Tidak ada bagian yang ditandai. Jadwalkan pemeriksaan berikutnya.','No sample findings. Schedule the next check.'))];
  }
  const dialog=el('dialog'), topic=el('topic'), ok=el('ok'), send=el('send'), preview=el('preview');
  const target=new URL(el('direct').href);
  const messages=Array.from(topic.options,o=>dialog.dataset.message+(o.dataset.goal?' '+o.textContent+' — '+o.dataset.goal:''));
  function change(){
    ok.checked=false;
    send.disabled=true;
    preview.textContent=messages[topic.selectedIndex] || '';
  }
  function open(index){
    topic.selectedIndex=index;
    change();
    dialog.showModal();
  }
  const canPreview=typeof dialog.showModal==='function' && target.origin==='https://wa.me' && target.pathname==='/6282177755114';
  if(canPreview){
    el('direct').onclick=e=>{e.preventDefault();open(0);};
    topic.onchange=change;
    ok.onchange=()=>{send.disabled=!ok.checked;};
    el('close').onclick=()=>dialog.close();
    dialog.onclose=()=>{topic.selectedIndex=0;change();};
    send.onclick=e=>{
      const message=messages[topic.selectedIndex];
      if(!e.isTrusted || !dialog.open || !ok.checked || !message || preview.textContent!==message) return;
      const url=new URL(target.pathname,target.origin);
      url.searchParams.set('text',message);
      window.open(url.href,'_blank','noopener,noreferrer');
      dialog.close();
    };
  }
  const resets=[production,inventory,sales,inspection].map((calculate,i)=>{
    const panel=document.getElementById('demo-'+i);
    const inputs=Array.from(panel.querySelectorAll('input,select'));
    const result=panel.querySelector('.bs-result'), reader=panel.querySelector('.bs-reader'), error=el('errors-'+i);
    let timer;
    function update(announce=true){
      const bad=[];
      const values=inputs.map(({value,id},j)=>{
        if(i===3) return value;
        const price=id.startsWith('bs-price');
        const pattern=i===0?/^\d{1,6}(?:[.,]\d{1,2})?$/:price?/^\d{1,9}$/:/^\d{1,6}$/;
        if(!pattern.test(value)) bad.push(j);
        return i===0?Math.round(Number(value.replace(',','.'))*100):Number(value);
      });
      const out=bad.length?{bad,error:i===0?t('Masukkan berat dari 0 sampai 999.999,99 kg tanpa pemisah ribuan. Gunakan maksimal dua angka di belakang koma.','Enter 0–999999.99 kg with at most two decimals.'):t('Masukkan angka sesuai batas di atas, tanpa titik, koma, atau tanda minus.','Enter whole numbers within limits, without separators.')}:calculate(values);
      inputs.forEach((input,j)=>input.setAttribute('aria-invalid',String(!!out.bad?.includes(j))));
      error.hidden=!out.error;
      error.textContent=out.error||'';
      result.hidden=!!out.error;
      result.replaceChildren(...(out.error?[]:out));
      clearTimeout(timer);
      if(announce) timer=setTimeout(()=>{reader.textContent=out.error||result.innerText;},450);
    }
    function reset(announce=false){
      inputs.forEach(input=>{
        if(input.options) input.selectedIndex=Array.from(input.options).findIndex(o=>o.defaultSelected);
        else input.value=input.defaultValue;
        if(input.selectedIndex===-1) input.selectedIndex=0;
      });
      reader.textContent='';
      update(announce);
    }
    panel.oninput=()=>update();
    panel.querySelector('.bs-reset').onclick=()=>reset(true);
    const talk=panel.querySelector('.bs-talk');
    talk.hidden=!canPreview;
    talk.onclick=()=>open(i+1);
    reset();
    return reset;
  });
  addEventListener('pagehide',()=>{
    if(dialog.open) dialog.close();
    change();
    resets.forEach(reset=>reset());
  });
  // Keep scenario switching available if the shared navigation script fails.
  const tabs=Array.from(el('live').querySelectorAll('[data-demo-tab]'));
  tabs.forEach(tab=>tab.addEventListener('click',()=>{
    if(tab.getAttribute('aria-pressed')==='true') return;
    for(const button of tabs){
      button.setAttribute('aria-pressed',String(button===tab));
      document.getElementById(button.getAttribute('aria-controls')).hidden=button!==tab;
    }
  }));
  el('live').hidden=false;
  el('fallback').hidden=true;
})();
