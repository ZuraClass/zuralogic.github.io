import {assess,steps,proposal,design,groups,recordName} from './advisor-rules.js'
import {personalized} from '../website-studio/whatsapp.js'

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
   const idea=q?null:proposal(a)
   const h=el(root,'h3',q?q.title:!idea?'Mari perjelas kebutuhan Anda|Let’s clarify your needs':idea.provisional?'Usulan untuk dikaji bersama|Proposal for review':'Rekomendasi solusi Zuralogic|Zuralogic solution proposal')
   if(q&&i>=3)el(root,'p',t('Fokus utama — |Primary focus — ')+t(path[2].options[a.work[0]]),'plan-tag')
   h.tabIndex=-1
   if(q)question(q)
   else result(path,idea)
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
   if(id==='goal'&&['website','outside'].some(k=>k===value||k===a.goal))a={}
   if(id==='link')delete a.exchange
   a[id]=value
 }
 function result(path,suggestion){
   const {tasks,goal,route,checks,missing,conflicts}=assess(a)
   root.dataset.route=route
   if(suggestion){
     const lead=el(root,'div','','solution')
     el(lead,'h4',suggestion.title,'plan-tag')
     el(lead,'p',suggestion.benefit)
     if(suggestion.tech)el(lead,'strong',suggestion.provisional?t('Opsi untuk diuji — |Option to test — ')+t(suggestion.tech):suggestion.tech)
     if(suggestion.why)el(lead,'p',suggestion.why)
   }else el(root,'p',a.goal==='outside'?goal[1]:'Pilih satu kegiatan yang ingin Anda pantau atau bahas satu contoh pekerjaan dengan tim kami.|Choose one activity to track or discuss a sample task with our team.')
   const {plans,shared,selected,links}=design(a)
   const names=ids=>ids.map(k=>t(recordName(k))).join(', ')
   if(a.goal==='outside')el(root,'a','Ke asisten cepat untuk website atau belajar|Quick help for websites or learning','primary').href='#assistant'
   const lines=[]
   if(suggestion){
     if(goal)lines.push(t('Kendala — |Challenge — ')+t(goal[0]))
     if(!suggestion.web&&path[1].options[a.sector]&&a.sector!=='?')lines.push(t('Bidang — |Sector — ')+t(path[1].options[a.sector]))
     for(const task of tasks.slice(0,3))lines.push(t('Proses — |Process — ')+t(task[0]))
     lines.push(t('Usulan — |Proposal — ')+t(suggestion.title)+'. '+t(suggestion.flow[0])+' '+t(suggestion.flow.at(-1)))
     if(suggestion.tech)lines.push(t('Opsi untuk dikaji — |Option to evaluate — ')+t(suggestion.tech))
   }
   consultation(lines,suggestion)
   if(suggestion){
     const service=el(root,'a',t(suggestion.label)+' →','offer')
     service.href=(en?'/en/':'/')+suggestion.path+'/'
     if(suggestion.source)el(root,'p',suggestion.source)
     if(a.sector==='factory'&&plans[0]?.id==='stock'){
       button(row(root),'Ingin memantau hasil atau pemakaian bahan? Ubah proses|Tracking production or material use? Edit processes',()=>go(2))
     }
     el(root,'strong','Usulan alur kerja|Suggested workflow')
     const stepsList=el(root,'ol','','digital')
     for(const step of suggestion.flow)el(stepsList,'li',step)
     if(suggestion.secondary?.length){
       const panel=el(root,'div','','additional')
       el(panel,'strong','Proses lain yang Anda pilih|Other selected processes')
       for(const item of suggestion.secondary)el(panel,'p',t(item.title)+' — '+t(item.outcome))
       for(const link of links)el(panel,'p',link,'plan-tag')
       el(panel,'p','Coba alur ini secara terpisah sebelum menghubungkan sistem.|Test these workflows separately before connecting systems.')
     }
     if(plans[0]?.id==='yield')el(root,'p','Contoh shift dengan 100 kg bahan, 90 unit baik dan 5 unit cacat. Pemakaian sekitar 1,11 kg per unit baik.|Example shift with 100 kg input, 90 good units and 5 rejects. Usage is about 1.11 kg per good unit.')

     if(route==='check'){
       for(const [id,message] of conflicts){
         el(root,'p',message,'warning')
         button(root,id==='peak'?'Ubah jumlah|Edit volume':'Ubah koneksi|Edit connectivity',()=>go(path.findIndex(q=>q.id===id)))
       }
     }
     if(suggestion.alternative){
       const compare=el(root,'details')
       el(compare,'summary','Syarat dan pilihan lain|Conditions and alternatives')
       el(compare,'p',suggestion.alternative)
       if(!suggestion.web&&suggestion.path.startsWith('products/'))el(compare,'a','Bahas sistem khusus|Explore custom systems').href=(en?'/en/':'/')+'services/business-systems/'
     }
   }else if(a.goal!=='outside'){
     el(root,'a','Jelajahi layanan Zuralogic|Explore Zuralogic services').href=en?'/en/services/':'/services/'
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
       c.open=false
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
     if(shared.length){
       const handoff=card('Pemeriksaan lintas proses|Cross-process checks')
       if(shared.length)el(handoff,'p',t('Samakan kode untuk — |Use common codes for — ')+names(shared))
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
   if(missing?.length){
     const pending=el(root,'details')
     el(pending,'summary','Asumsi untuk dikonfirmasi|Assumptions to confirm')
     const list=el(pending,'ul')
     for(const title of missing)el(list,'li',title)
   }
   el(row(root),'a','Baca Panduan Bisnis|Read Business Guides').href=en?'/en/insights/':'/insights/'

 }
 function consultation(lines,suggestion){
   const box=el(root,'details','','consult-box')
   el(box,'summary',suggestion?.production?'Konsultasi produksi gratis via WhatsApp|Free production consultation via WhatsApp':'Konsultasi gratis via WhatsApp|Free WhatsApp consultation','primary consult')
   const c=card('Pratinjau pesan|Message preview',box)
   el(c,'p','Diskusikan penerapannya dengan tim Zuralogic di +62 821-7775-5114.|Discuss implementation with the Zuralogic team at +62 821-7775-5114.')
   const base=t('Halo Zuralogic, saya ingin konsultasi gratis tentang kebutuhan proyek saya.|Hello Zuralogic, I would like a free consultation about my project needs.')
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
