import {assess,steps,design,groups,recordName} from './advisor-rules.js'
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
   el(root,'div',q?(en?'Step ':'Langkah ')+(i+1)+' / '+path.length+(a.deep?t(' · menyesuaikan jawaban| · adapts to answers'):''):'','plan-tag')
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
   const legend=el(f,'legend',id==='data'?'Lewati bila belum tahu. Jangan isi data asli.|Skip if unsure. Do not enter actual records.':multi?'Urutan pilihan menentukan prioritas.|Selection order sets priority.':'Pilih satu atau lewati.|Choose one or skip.')
   legend.id='plan-instruction'
   root.querySelector('h3').id='plan-question'
   f.setAttribute('aria-labelledby','plan-question plan-instruction')
   const sections=id==='data'?groups:[['',Object.keys(q.options)]]
   for(const [name,items] of sections){
    if(name)el(f,'h4',name)
    const grid=el(f,'div','','plan-grid')
    for(const k of items){
     const title=q.options[k]
     if(!title)continue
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
       if(multi)for(const b of f.querySelectorAll('input'))b.checked=value.includes(b.value)
       update()
     }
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
   const {plans,shared,selected,links}=design(a)
   const names=ids=>ids.map(k=>t(recordName(k))).join(', ')
   if(a.goal==='outside')el(root,'a','Ke asisten cepat untuk website atau belajar|Quick help for websites or learning','primary').href='#assistant'
   if(tasks.length){
     el(root,'p',t('Uji pertama — |First trial — ')+t(tasks[0][0]),'plan-tag')
     const compare=el(root,'details')
     el(compare,'summary','Kapan perlu alat baru?|When is a new tool worth it?')
     el(compare,'p','Pertahankan alat lama jika satu tim bisa menjaga satu versi data. Periksa ulang bila hak akses bercampur.|Keep current tools if one team can maintain one version. Reassess if permissions overlap.')
     el(compare,'p','Uji low-code untuk formulir dan persetujuan berulang. Tunda jika hak akses, koneksi atau lisensi belum sesuai.|Try low-code for repeated forms and approvals. Wait if access, connectivity or licensing is unsuitable.')
     el(compare,'p','Pertimbangkan aplikasi khusus atau penghubung hanya bila uji alur, beban atau pertukaran data menunjukkan celah. Pastikan ada pengelola.|Consider custom software or integration only for demonstrated workflow, load or exchange gaps. Confirm a maintenance owner.')
   }
   const nav=row(root)
   if(tasks.length&&!a.deep&&a.goal!=='outside')button(nav,'Tambah detail & bandingkan pilihan|Add detail & compare options',()=>{a.deep=true;go(3)},'primary')
   button(nav,'Kembali|Back',()=>go(path.length-1))
   const edit=el(root,'details','', 'plan-edit')
   el(edit,'summary','Lihat atau ubah jawaban|Review or edit answers')
   for(const [idx,q] of path.entries()){
     const values=[a[q.id]].flat().filter(Boolean)
     button(row(edit),t(q.title)+' — '+(values.map(k=>t(q.options[k])).join(', ')||t('Dilewati|Skipped')),()=>go(idx))
   }
   if(tasks.length){
     el(root,'h4','Usulan per proses|Process proposals')
     if(a.deep)el(root,'p',t('Tersedia menurut pilihan Anda — |Available per your selection — ')+(names(selected)||t('belum diketahui|unknown')))
     tasks.forEach(([title,,relation,flow],idx)=>{
       const plan=plans[idx]
       const c=el(root,'details','','plan-card process')
       c.open=idx===0
       el(c,'summary',(idx+1)+'. '+t(title))
       const list=el(c,'ul')
       for(const feature of plan.features)el(list,'li',feature)
       el(c,'strong','Contoh hubungan data|Sample data links')
       el(c,'p',relation,'plan-tag')
       for(const [source,extra] of plan.references)el(c,'p',t(recordName(source))+' ↔ '+t(recordName(extra)))
       el(c,'p',t('Minimum usulan — |Proposed minimum — ')+names(plan.minimum))
       if(a.deep&&plan.gaps.length)el(c,'p',t('Belum dikonfirmasi. Periksa sumber atau siapkan contoh untuk — |Unconfirmed. Check the source or prepare samples for — ')+names(plan.gaps))
       el(c,'strong','Contoh alur kerja|Sample workflow')
       const ol=el(c,'ol')
       el(ol,'li',t(plan.start)+' — '+names((a.deep&&plan.gaps.length?plan.gaps:plan.minimum).slice(0,2))+'.')
       el(ol,'li',t(flow)+' '+t(plan.safeguard))
       if(plan.extras.length)el(ol,'li',t('Pelaksana mencocokkan referensi dengan transaksi — |Operator matches references against the event — ')+names(plan.extras))
       el(ol,'li',t(plan.finish)+(plan.bySite?t(' per lokasi| by site'):'')+' — '+t(plan.output)+'.')
     })
     if(shared.length||links.length){
       const handoff=card('Pemeriksaan lintas proses|Cross-process checks')
       if(shared.length)el(handoff,'p',t('Samakan kode untuk — |Use common codes for — ')+names(shared))
       for(const link of links)el(handoff,'p',link)
       el(handoff,'p','Coba secara manual dulu. Koneksi otomatis belum dipastikan.|Try this manually first. Automatic integration is unconfirmed.')
     }
   }
   if(route==='review'||route==='pilot'){
     const fields=path.filter(q=>['users','sites','peak','link','limits'].includes(q.id)&&a[q.id]&&a[q.id][0]!=='?')
     const ul=el(card('Dasar pertimbangan|What informed this plan'),'ul')
     for(const q of fields)el(ul,'li',t(q.title)+' — '+[a[q.id]].flat().map(k=>t(q.options[k])).join(', '))
   }
   if(checks.length){
     const ul=el(card('Yang perlu diuji|What to verify'),'ul')
     for(const s of checks)el(ul,'li',s)
   }
   if(custom)el(root,'p','Jika alat yang ada gagal dalam uji ini, pertimbangkan aplikasi khusus atau layanan penghubung. Fleksibilitas tambahan memerlukan pemeliharaan dan pengamanan.|If existing tools fail these tests, evaluate a custom app or integration service. Added flexibility requires maintenance and security work.')
   if(missing?.length){
     const pending=el(root,'details')
     el(pending,'summary','Asumsi untuk dikonfirmasi|Assumptions to confirm')
     const list=el(pending,'ul')
     for(const title of missing)el(list,'li',title)
   }
   el(row(root),'a','Baca Panduan Bisnis|Read Business Guides').href=en?'/en/insights/':'/insights/'
   const lines=[]
   if(tasks.length){
     if(goal)lines.push(t('Kendala — |Challenge — ')+t(goal[0]))
     if(path[1].options[a.sector]&&a.sector!=='?')lines.push(t('Bidang — |Sector — ')+t(path[1].options[a.sector]))
     for(const task of tasks.slice(0,3))lines.push(t('Proses — |Process — ')+t(task[0]))
     const next=['review','check','clarify'].includes(route)?'Tinjau kebutuhan sebelum memilih alat.|Review requirements before choosing tools.':'Uji satu alur dengan data contoh.|Test one workflow with sample records.'
     lines.push(t('Usulan — |Proposal — ')+t(next))
   }
   consultation(lines)
 }
 function consultation(lines){
   const c=card('Diskusikan Kebutuhan Proyek|Discuss your project needs')
   const base=t('Halo Zuralogic, saya ingin membahas kebutuhan proyek saya.|Hello Zuralogic, I would like to discuss my project needs.')
   const controls=[]
   if(lines.length){
     const f=el(c,'fieldset')
     el(f,'legend','Pilih baris yang ingin dibagikan (opsional, hingga tiga proses pertama).|Choose lines to share (optional, up to the first three processes).')
     for(const line of lines){
       const label=el(f,'label')
       const input=el(label,'input')
       input.type='checkbox'
       input.checked=false
       input.onchange=update
       controls.push(input)
       el(label,'span',line)
     }
   }
   el(c,'p','Hanya pesan berikut yang diteruskan saat Anda lanjut. Anda memilih sendiri apakah akan mengirimnya di WhatsApp.|Only the message below is passed on when you continue. You decide whether to send it in WhatsApp.')
   const preview=el(c,'p')
   preview.setAttribute('role','status')
   const chat=el(c,'a','Lanjut ke WhatsApp|Continue to WhatsApp','primary')
   chat.target='_blank'
   chat.rel='noopener noreferrer'
   function update(){
     const message=[base,...lines.filter((_,i)=>controls[i].checked)].join('\n')
     preview.textContent=message
     chat.href=personalized(message)
   }
   update()
 }
 window.addEventListener('pagehide',()=>{a={};root.replaceChildren();button(root,'Mulai lagi|Start again',reset,'primary')})
 go(0)
}
