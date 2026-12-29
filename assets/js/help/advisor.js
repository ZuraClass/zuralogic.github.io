import {assess,steps,version} from './advisor-rules.js'
import {personalized} from '../website-studio/whatsapp.js'

const advice={
 clarify:'Perjelas dulu. Ambil satu contoh pekerjaan tanpa data pribadi. Catat siapa yang mulai, bagian yang sulit dan hasil yang diinginkan. Pilihan alat masih terbuka.|Clarify first. Take one anonymous example. Note who starts, where it gets difficult and the desired outcome. Keep tool choices open.',
 outline:'Mulai dengan menggambar alurnya bersama tim. Belum perlu memilih teknologi.|Map the steps with your team first. No technology choice is needed yet.',
 existing:'Coba alat yang ada atau satu spreadsheet bersama. Satu proses di satu lokasi dengan tim kecil bisa diuji tanpa aplikasi baru. Jika versi sering bentrok atau akses sulit dibatasi, tinjau lagi.|Try existing tools or one shared spreadsheet. A small team at one site can test one process without a new app. Reassess if versions conflict or access is hard to restrict.',
 pilot:'Bandingkan fitur alat saat ini dengan purwarupa low-code seperti AppSheet untuk formulir dan pembagian tugas. Uji izin, biaya lisensi dan kompatibilitas sumber data sebelum memilih. Pertahankan alat lama bila sudah cukup.|Compare current features with a low-code prototype such as AppSheet for forms and assignments. Check permissions, licensing cost and data compatibility before choosing. Keep current tools if sufficient.',
 check:'Ada jawaban yang bertentangan. Perbaiki dulu sebelum membandingkan alat.|Some answers conflict. Resolve them before comparing tools.',
 review:'Tinjau bersama pemilik proses dan tim teknis. Uji satu bagian terpisah dengan data tiruan sebelum mengubah sistem. Jangan pilih platform dulu.|Review with process owners and a technical specialist. Test one isolated step using synthetic data before changing systems. Defer platform selection.'
}

export function openPlan(root,en){
 let a={},i=0
 const t=s=>s.split('|')[+!!en]||s.split('|')[0]
 function el(parent,tag,text='',cls=''){
   const n=document.createElement(tag)
   n.className=cls
   n.textContent=t(text)
   parent.append(n)
   return n
 }
 function button(parent,text,fn,cls=''){
   const b=el(parent,'button',text,cls)
   b.type='button'
   b.onclick=fn
   return b
 }
 const row=p=>el(p,'div','','plan-row')
 const card=(title,p=root)=>{
   const c=el(p,'div','','plan-card')
   el(c,'h4',title)
   return c
 }
 function go(index){
   i=index
   root.replaceChildren()
   delete root.dataset.route
   const path=steps(a)
   const q=path[i]
   el(root,'div',q?(en?'Step ':'Langkah ')+(i+1)+' / '+path.length+(a.deep?t(' · menyesuaikan jawaban| · adapts to answers'):''):version,'plan-tag')
   const h=el(root,'h3',q?q.title:'Rencana awal Anda|Your first plan')
   if(q&&i>=3)el(root,'p',t('Fokus utama — |Primary focus — ')+t(path[2].options[a.work[0]]),'plan-tag')
   h.tabIndex=-1
   if(q)question(q)
   else result(path)
   button(row(root),'Hapus semua jawaban|Clear all answers',reset)
   h.focus({preventScroll:true})
   root.scrollIntoView({behavior:'instant',block:'start'})
 }
 function reset(){a={};go(0)}
 function question(q){
   const {id,multi}=q
   const f=el(root,'fieldset')
   const legend=el(f,'legend',multi?'Urutan pilihan menentukan prioritas.|Selection order sets priority.':'Pilih satu atau lewati.|Choose one or skip.')
   legend.id='plan-instruction'
   root.querySelector('h3').id='plan-question'
   f.setAttribute('aria-labelledby','plan-question plan-instruction')
   const grid=el(f,'div','','plan-grid')
   for(const [k,title] of Object.entries(q.options)){
     const label=el(grid,'label')
     const input=el(label,'input')
     input.type=multi?'checkbox':'radio'
     input.name=id
     input.value=k
     input.checked=multi?!!a[id]?.includes(k):a[id]===k
     el(label,'span',title)
     input.onchange=()=>{
       const exclusive=x=>x==='?'||x==='none'
       const rest=Array.isArray(a[id])?a[id].filter(x=>!exclusive(x)&&x!==k):[]
       const value=multi?(input.checked?(exclusive(k)?[k]:[...rest,k]):rest):k
       change(id,value)
       if(multi)for(const b of grid.querySelectorAll('input'))b.checked=value.includes(b.value)
       update()
     }
   }
   if(['sector','work','link'].includes(id))el(root,'p','Mengubah pilihan menghapus jawaban lanjutan yang terkait.|Changes clear dependent answers.')
   const nav=row(root)
   const next=button(nav,'',()=>go(i+1),'primary')
   function update(){
     const count=steps(a).length
     root.firstChild.textContent=(en?'Step ':'Langkah ')+(i+1)+' / '+count
     next.textContent=t(i+1===count?'Lihat rencana|View plan':'Lanjut|Next')
   }
   update()
   if(i)button(nav,'Kembali|Back',()=>go(i-1))
   button(nav,'Lewati|Skip',()=>{change(id,undefined);go(i+1)})
   if(i>=3)button(nav,'Lihat sementara|Preview now',()=>go(steps(a).length))
 }
 function change(id,value){
   if(JSON.stringify(a[id])===JSON.stringify(value))return
   if(id==='sector'||id==='work')a={goal:a.goal,sector:a.sector}
   if(id==='goal'&&value==='outside')a={}
   if(id==='link')delete a.exchange
   a[id]=value
 }
 function result(path){
   const {tasks,goal,route,checks,missing,custom}=assess(a)
   root.dataset.route=route
   if(goal){el(root,'strong',goal[0]);el(root,'p',goal[1])}
   el(root,'p',advice[route])
   const nav=row(root)
   if(tasks.length&&!a.deep&&a.goal!=='outside')button(nav,'Tambah detail & bandingkan pilihan|Add detail & compare options',()=>{a.deep=true;go(3)},'primary')
   button(nav,'Kembali|Back',()=>go(path.length-1))
   const edit=el(root,'details')
   el(edit,'summary','Lihat atau ubah jawaban|Review or edit answers')
   for(const [idx,q] of path.entries()){
     const values=[a[q.id]].flat().filter(Boolean)
     button(row(edit),t(q.title)+' — '+(values.map(k=>t(q.options[k])).join(', ')||t('Dilewati|Skipped')),()=>go(idx))
   }
   if(route==='review'||route==='pilot'){
     const fields=path.filter(q=>['users','sites','peak','link','limits'].includes(q.id)&&a[q.id]&&a[q.id][0]!=='?')
     const ul=el(card('Dasar pertimbangan|What informed this plan'),'ul')
     for(const q of fields)el(ul,'li',t(q.title)+' — '+[a[q.id]].flat().map(k=>t(q.options[k])).join(', '))
   }
   if(tasks.length){
     if(path[1]?.options[a.sector])el(root,'p',path[1].options[a.sector],'plan-tag')
     el(root,'h4','Urutan uji coba dan contoh hubungan data|Pilot priorities and sample data links')
     el(root,'p','Mulai dari pilihan pertama. Ini contoh untuk dibahas, bukan rancangan basis data final.|Start with your first selection. These are examples to discuss, not a final database design.')
     tasks.forEach(([title,,relation,flow],idx)=>{
       const c=card((idx+1)+'. '+t(title))
       el(c,'p',relation,'plan-tag')
       el(c,'p',flow)
     })
     el(root,'p','Terakhir, bandingkan hasil dengan cara lama. Perbaiki selisih sebelum memperluas uji coba.|Finally, compare results with the current process. Resolve differences before expanding.')
   }
   if(checks.length){
     const ul=el(card('Yang perlu diuji|What to verify'),'ul')
     for(const s of checks)el(ul,'li',s)
   }
   if(custom)el(root,'p','Jika alat yang ada gagal dalam uji ini, pertimbangkan aplikasi khusus atau layanan penghubung. Fleksibilitas tambahan memerlukan pemeliharaan dan pengamanan.|If existing tools fail these tests, evaluate a custom app or integration service. Added flexibility requires maintenance and security work.')
   if(missing?.length)el(root,'p',t('Konfirmasi dulu — |Confirm first — ')+missing.map(t).join(' '))
   el(row(root),'a','Baca Panduan Bisnis|Read Business Guides').href=en?'/en/insights/':'/insights/'
   consultation(tasks.filter(task=>task[1]!=='kejadian|events'))
 }
 function consultation(tasks){
   const c=card('Diskusikan Kebutuhan Proyek|Discuss your project needs')
   const base=t('Halo Zuralogic, saya ingin membahas kebutuhan proyek saya.|Hello Zuralogic, I would like to discuss my project needs.')
   const label=el(c,'label')
   const consent=el(label,'input')
   consent.type='checkbox'
   consent.checked=false
   el(label,'span','Sertakan satu topik pilihan saya|Include one topic I choose')
   const topic=el(c,'select')
   topic.setAttribute('aria-label',t('Topik diskusi|Discussion topic'))
   for(const [title] of tasks)el(topic,'option',title)
   if(!tasks.length){label.remove();topic.remove()}
   el(c,'p','Hanya pesan berikut yang diteruskan saat Anda lanjut. Anda memilih sendiri apakah akan mengirimnya di WhatsApp.|Only the message below is passed on when you continue. You decide whether to send it in WhatsApp.')
   const preview=el(c,'p')
   preview.setAttribute('role','status')
   const chat=el(c,'a','Lanjut ke WhatsApp|Continue to WhatsApp','primary')
   chat.target='_blank'
   chat.rel='noopener noreferrer'
   function update(){
     topic.hidden=!consent.checked
     preview.textContent=base+(consent.checked?t(' Topik — | Topic — ')+topic.value:'')
     chat.href=personalized(preview.textContent)
   }
   consent.onchange=topic.onchange=update
   update()
 }
 window.addEventListener('pagehide',()=>{a={};root.replaceChildren();button(root,'Mulai lagi|Start again',reset,'primary')})
 go(0)
}
