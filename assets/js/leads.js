/* Pure helpers for an inquiry prepared locally, not a server submission. */
(function(){
  'use strict';
  const types=['business-systems','automation','appsheet','script','webapp','website','redesign','learn','training','setup','other'];
  const hints={
    'business-systems':['Proses yang ingin diperbaiki, siapa yang terlibat, dan kendala saat ini.','Which process needs improvement, who is involved, and what gets in the way?'],
    automation:['Tugas yang sering diulang, seberapa sering, dan hasil yang diinginkan.','Which task repeats, how often, and what outcome would help?'],
    website:['Jenis website, tujuan, dan konten yang tersedia.','Website type, goals, and available content.'],
    redesign:['URL website, kendala utama, dan fitur yang perlu dipertahankan.','Website URL, main issues, and features to retain.'],
    webapp:['Alur kerja, pengguna, sumber data, dan hasil yang diinginkan.','Workflow, users, data sources, and desired outcome.'],
    appsheet:['Proses operasional, jumlah pengguna, dan data yang tersedia.','Operational process, number of users, and available data.'],
    script:['Tugas berulang, frekuensi, sumber data, dan hasil yang diharapkan.','Recurring task, frequency, data sources, and expected result.'],
    learn:['Topik yang ingin dipelajari dan tingkat pengalaman.','Learning topic and experience level.'],
    training:['Organisasi, peserta, dan tujuan pelatihan.','Organization, audience, and training goals.'],
    setup:['Nama produk dan penyesuaian yang dibutuhkan.','Product name and required customization.'],
    other:['Ceritakan masalah utama dan hasil yang ingin dicapai.','Describe the main problem and desired outcome.']
  };
  const sources={'website-development':'website','website-redesign':'redesign','business-systems':'business-systems','automation':'automation','services':'other'};
  function prefill(search){const p=new URLSearchParams(search);const source=p.get('service');return Object.prototype.hasOwnProperty.call(sources,source)?sources[source]:null;}
  function hint(type,lang){return (hints[types.includes(type)?type:'other'])[lang==='en'?1:0];}
  function compose(v,lang){
    const en=lang==='en',clean=x=>String(x||'').trim();
    const lines=[en?"Hi Zuralogic, I'm "+clean(v.name)+".":"Halo Zuralogic, saya "+clean(v.name)+".",(en?'Need: ':'Kebutuhan: ')+clean(v.type)];
    if(clean(v.business))lines.push((en?'Business / organization: ':'Bisnis / organisasi: ')+clean(v.business));
    if(clean(v.stage))lines.push((en?'Project stage: ':'Tahap proyek: ')+clean(v.stage));
    if(clean(v.timeline))lines.push((en?'Target timeline: ':'Target waktu: ')+clean(v.timeline));
    lines.push('',clean(v.message));
    return lines.join('\n');
  }
  window.zlLead={prefill,hint,compose};
})();
