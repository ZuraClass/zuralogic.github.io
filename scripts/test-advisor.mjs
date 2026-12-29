import {strict as assert} from 'node:assert'
import {steps,assess,version,design,proposal} from '../assets/js/help/advisor-rules.js'
const small={goal:'repeat',sector:'retail',work:['sale'],deep:true,data:['product','ticket','line','payment'],users:'1',roles:['entry'],sites:'0',daily:'0',peak:'1',lines:'1',tools:['sheet'],access:['net'],link:'none',limits:['none']}
const fixtures=[
 ['existing',{}],['outline',{deep:false}],['clarify',{goal:'?'}],['clarify',{goal:'outside'}],
 ['clarify',{work:['other']}],['clarify',{users:undefined}],['clarify',{link:'?'}],
 ['pilot',{sites:'1',work:['stock','sale']}],['review',{sector:'factory',work:['batch','quality'],peak:'3'}],
 ['review',{sector:'transport',work:['ship'],access:['mobile','offline']}],
 ['review',{sector:'people',work:['time']}],['pilot',{sector:'online',work:['order'],roles:['approve']}],
 ['review',{sector:'mixed',work:['job'],limits:['secret']}],['review',{link:'sap',exchange:'?'}],
 ['review',{link:'oracle',exchange:'sync'}],['check',{daily:'2'}],['check',{access:['offline','net']}],
 ['review',{users:'3'}],['review',{lines:'3'}],['review',{limits:['law']}],['review',{roles:['partner']}]
]
for(const [route,patch] of fixtures){
 const a={...small,...patch}
 assert.equal(assess(a).route,route)
 assert.deepEqual(assess(a),assess(structuredClone(a)))
 console.log(JSON.stringify(patch),route)
}
assert.deepEqual(assess(small),assess({...small,exchange:'sync'}))
assert.equal(steps({...small,work:['stock']}).some(q=>q.id==='lines'),false)
let count=0
for(const sector of Object.keys(steps(small)[1].options)){
 for(const process of Object.keys(steps({...small,sector})[2].options)){
   for(const peak of ['0','1','2','3','?']){
     const a={...small,sector,work:[process],peak}
     const result=assess(a)
     assert.equal(result.tasks.length,process==='?'?0:1)
     if(peak==='?'||sector==='?'||process==='other')assert(!['existing','pilot'].includes(result.route))
     if(peak==='3'&&process!=='?')assert.equal(result.route,'review')
     count++
   }
 }
}
console.log(version,fixtures.length,'fixtures and',count,'variations passed')

const manufacturing={...small,sector:'factory',work:['batch','quality','stock'],data:['product','material','bom','production','lot','usage','output','vendor']}
const retail={...small,work:['sale','stock','returns']}
const hr={...small,sector:'people',work:['time','job']}
const options=a=>Object.keys(steps(a).find(q=>q.id==='data').options)
for(const [a,include,exclude] of [
 [manufacturing,'material bom lot vendor inspection count','clock ticket'],
 [retail,'ticket line payment move refund customer','lot shift'],
 [hr,'staff team clock leave shift approval service','product inspection'],
 [{...small,sector:'transport',work:['ship']},'order route proof parcel','clock'],
 [{...small,sector:'online',work:['order']},'channel order product','production']
]){
 const ids=options(a)
 for(const k of include.split(' '))assert.equal(ids.filter(x=>x===k).length,1)
 for(const k of exclude.split(' '))assert(!ids.includes(k))
 console.log(a.sector,ids.join(' '))
}
const first=a=>design(a).plans[0]
assert.deepEqual(first(manufacturing).gaps,[])
const evidence=first({...manufacturing,data:['files']})
assert.equal(evidence.gaps.length,7)
for(const key of ['start','features','extras'])assert.notDeepEqual(first(manufacturing)[key],evidence[key])
assert.deepEqual(design(manufacturing).shared,['product','vendor','lot'])
assert.equal(design(manufacturing).links.length,2)
assert.equal(design(retail).links.length,2)
assert(!design({...hr,data:['lot']}).selected.length)
assert.equal(design({...retail,sector:'people'}).plans.length,0)
for(const [patch,key] of [[{roles:['approve']},'finish'],[{sites:'1'},'bySite'],[{tools:['paper']},'start'],[{limits:['secret']},'safeguard'],[{access:['offline']},'safeguard']]){
 assert.notDeepEqual(first(small)[key],first({...small,...patch})[key])
}
for(const patch of [{link:'sap'},{link:'oracle'},{peak:'3'}])assert.equal(assess({...small,...patch}).route,'review')
assert.equal(assess({...small,data:undefined,tools:undefined}).route,'existing')
assert.equal(first({...small,data:undefined}).gaps.length,4)
console.log('PASS catalog separation, deduplication, dependencies, gaps, optional skip, record/source/site/access/role/volume/integration pairs')
assert.deepEqual(first(manufacturing).references,[['material','vendor']])
assert.deepEqual(first({...retail,data:['customer']}).references,[['ticket','customer']])
assert.deepEqual(first({...hr,data:['leave']}).references,[['shift','leave']])

const titles=new Set()
for(const sector of ['retail','factory','people','transport','online','mixed']){
 for(const work of Object.keys(steps({...small,sector})[2].options)){
   const draft=proposal({goal:'blind',sector,work:[work]})
   if(work==='?'){assert.equal(draft,null);continue}
   assert.equal(draft.flow.length,work==="yield"?4:3)
   for(const text of [draft.title,draft.benefit,...draft.flow])assert.equal(text.split('|').filter(Boolean).length,2)
   titles.add(draft.title)
   console.log(sector,work,draft.title,...draft.flow)
 }
}
assert.equal(titles.size,16)
const stock={sector:'retail',work:['stock']}
assert.notEqual(proposal({...stock,goal:'errors'}).benefit,proposal({...stock,goal:'blind'}).benefit)
assert.equal(proposal({...stock,goal:'outside'}),null)
for(const volume of [false,true])for(const net of [false,true]){
 const r=assess({...small,daily:volume?'2':'0',access:net?['net','offline']:['net']})
 assert.deepEqual(r.conflicts.map(([id])=>id),[...(volume?['peak']:[]),...(net?['access']:[])])
 assert.equal(r.route==='check',volume||net)
 for(const [id,message] of r.conflicts){
   const [idText,enText]=message.split('|')
   assert.match(idText,id==='peak'?/tersibuk/:/koneksi/)
   assert.match(enText,id==='peak'?/Peak/:/connectivity/)
 }
 console.log('PASS volume',volume,'connectivity',net,r.conflicts)
}

// Enumerate every active choice including unknown and every ordered two-process path.
const servicePaths=new Set()
let singles=0,pairs=0
function verifyOffer(a){
 const p=proposal(a)
 if(a.work[0]==='?'){assert.equal(p,null);return}
 assert.ok(p.path&&!p.path.includes('?'))
 servicePaths.add(p.path)
 for(const field of [p.title,p.benefit,p.label,p.why,...p.flow,p.tech,p.source,p.alternative].filter(Boolean)){
   if(field===p.tech&&['AppSheet + Google Sheets','Google Sheets + Apps Script','ZURA POS Lite','ZURA SM'].includes(field))continue
   const parts=field.split('|')
   assert.equal(parts.length,2,field)
   assert(parts.every(Boolean))
 }
 assert.equal(p.flow.length,a.work[0]==='yield'?4:3)
 assert.deepEqual(proposal(structuredClone(a)),p)
 if(a.goal==='?'||a.sector==='?'||a.work.includes('other'))assert.equal(p.tech,'')
 if(p.path.startsWith('products/'))assert(a.sector==='retail'&&a.work.every(x=>['sale','stock'].includes(x)))
 if(p.path.endsWith('/automation'))assert(['bill','report'].includes(a.work[0])&&['repeat','slow'].includes(a.goal)&&a.work.length===1)
 if(a.sector==='factory'&&a.work[0]==='stock')assert.match(p.title,/Factory inventory/)
 if(a.work[0]==='yield')assert.match(p.flow[2],/no good units yet, show a warning/)
}
for(const goal of Object.keys(steps({})[0].options)){
 if(goal==='outside'||goal==='website')continue
 for(const sector of Object.keys(steps({goal})[1].options)){
   const ids=Object.keys(steps({goal,sector})[2].options)
   for(const id of ids){
     const a={goal,sector,work:[id]}
     verifyOffer(a);singles++
     console.log('MAP',goal,sector,id,proposal(a)?.path||'clarify',proposal(a)?.tech||'consult')
     if(id==='?')continue
     for(const next of ids.filter(k=>k!==id&&k!=='?')){
       verifyOffer({...a,work:[id,next]});pairs++
     }
   }
 }
}
for(const siteType of ['new','existing','?']){
 const p=proposal({goal:'website',siteType})
 assert.equal(p.path,{new:'services/website-development',existing:'services/website-redesign','?':'services'}[siteType])
 servicePaths.add(p.path)
}
const {existsSync}=await import('node:fs')
for(const path of servicePaths)for(const locale of ['','en/'])assert(existsSync(locale+path+'/index.html'),path)
const manager={...small,goal:'blind',sector:'factory',work:['yield'],tools:['excel'],data:['product','production','material','shift','usage','output','reject']}
assert.equal(proposal(manager).tech,'AppSheet + Google Sheets')
assert.match(proposal(manager).source,/Excel copy/)
for(const patch of [{link:'sap'},{link:'oracle'},{peak:'3'},{access:['offline']},{roles:['partner']},{limits:['secret']},{users:'3'},{sites:'2'}]){
 const p=proposal({...manager,...patch})
 assert(p.provisional&&p.tech)
}
assert.equal(proposal({...manager,daily:'2'}).tech,'')
assert.equal(proposal({...manager,users:undefined}).tech,'')
assert.equal(proposal({...manager,work:['report'],goal:'repeat'}).tech,'Aplikasi web + impor tabel|Web app + table import')
assert.equal(proposal({...manager,work:['report'],goal:'repeat',tools:['sheet']}).tech,'Google Sheets + Apps Script')
assert.equal(proposal({...small,work:['stock']}).tech,'ZURA SM')
assert.equal(proposal(small).tech,'ZURA POS Lite')
console.log('PASS mappings',singles,'ordered pairs',pairs,'destinations',servicePaths.size*2)

// Expected business outcome, error check, approval object and reusable input.
// Check the changed step itself, so unrelated copy elsewhere cannot satisfy it.
const expectations={
 yield:['accepted unit','shift records','approve the summary','material list'],
 output:['behind target','duplicate reports','return the output report','product targets'],
 scrap:['causes of rejects','reject counts','corrective action','defect reasons'],
 stock:['stock|physical','missing movements','balance adjustments','item code'],
 sale:['cash differences','payment method','closing the register','basket'],
 batch:['more material','recipe by material','recipe version','saved product recipe'],
 quality:['reinspection','incorrect units','release approval','inspection template'],
 ship:['outstanding deliveries','destination mismatches','dispatcher approval','existing orders'],
 time:['spot gaps','off-shift','leave requests','shift roster'],
 job:['available teams','conflicting appointments','coordinator approval','service template'],
 order:['need packing','original order','warehouse approval','order lines'],
 returns:['resalable','returned quantities','approve returns','copy items'],
 bill:['invoices','duplicate payments','finance approval','outstanding balances'],
 report:['compare periods','chart totals','data-owner approval','recurring charts'],
 other:['delays','records first diverge','who decides','retyped']
}
for(const sector of Object.keys(steps({goal:'blind'})[1].options)){
 for(const id of Object.keys(steps({sector,goal:'blind'})[2].options)){
  if(id==='?')continue
  const offer=goal=>proposal({goal,sector,work:[id]})
  const base=offer('blind')
  for(const [i,goal] of ['blind','errors','slow','repeat'].entries()){
   const p=offer(goal)
   const changed=p.flow.filter((s,j)=>s!==base.flow[j])
   if(i)assert.equal(changed.length,1)
   const step=i?changed[0]:p.benefit
   const [outcome]=expectations[id]
   assert.match(p.benefit,new RegExp(outcome,'i'))
   assert.match(step.split('|')[1],new RegExp(expectations[id][i],'i'))
   assert(step.split('|')[0].length>10)
   console.log('SEMANTIC',JSON.stringify({sector,id,goal,expected:expectations[id][i],benefit:p.benefit,step}))
  }
 }
}
const sample=(sector,goal,...work)=>proposal({sector,goal,work})
for(const [sector,id,idText,enText] of [
 ['factory','yield',/menyetujui rekap/,/approve the summary/],
 ['transport','ship',/sebelum berangkat/,/before departure/],
 ['retail','sale',/tutup kas|menutup kas/,/closing the register/]
]){
 const p=sample(sector,'slow',id)
 assert.match(p.flow.join(' '),idText);assert.match(p.flow.join(' '),enText)
 assert.doesNotMatch(p.benefit,/pending approval|menunggu persetujuan/i)
}
assert.match(sample('factory','errors','scrap').benefit,/penyebab barang cacat.*causes of rejects/)
assert.match(sample('mixed','repeat','report').why,/grafik di Google Sheets.*Apps Script.*jadwal.*charts in Google Sheets.*Apps Script.*schedule/)
const hrPilot=sample('people','blind','time')
assert(hrPilot.provisional&&hrPilot.tech==='AppSheet + Google Sheets')
assert.match(hrPilot.why,/data tiruan.*akses per peran.*synthetic data/)
assert.match(sample('factory','slow','yield','scrap').secondary[0].outcome,/tindakan perbaikan.*corrective action/)
for(const patch of [{tools:['app']},{limits:['keep']},{limits:['secret']},{access:['offline']},{link:'sap'},{goal:'?'}]){
 const p=proposal({...manager,...patch})
 assert(p.provisional&&(patch.goal==='?'?!p.tech:!!p.tech))
}
console.log('PASS semantic checks')

// A known process can have an option to test without confirming feasibility.
for(const [patch,option,condition] of [
 [{link:'sap',exchange:'read'},/API connector/,/permissions.*unverified/],
 [{link:'oracle',exchange:'file'},/file import/,/format and export rights/],
 [{access:['offline']},/AppSheet/,/conflicting changes on reconnect/],
 [{limits:['secret']},/database/,/owner review/],
 [{sector:'people',work:['time'],limits:['law']},/database/,/synthetic data/],
 [{tools:['app'],limits:['keep']},/phased import/,/without changing/],
 [{users:'3'},/database/,/peak load/],
 [{work:['report'],goal:'repeat'},/table import/,/charts from an Excel copy/]
]){
 const p=proposal({...manager,...patch})
 assert(p.provisional&&p.path==='services/business-systems')
 assert.match(p.tech,option)
 assert.match(p.why,condition)
 assert.doesNotMatch(p.tech,/SAP|Oracle|offline|secret|Excel|restricted/i)
}
const joint=proposal({...manager,link:'sap',exchange:'sync',access:['offline'],limits:['keep','secret'],peak:'3',work:['yield','scrap']})
assert.match(joint.tech,/API connector/)
assert.match(joint.why,/synthetic data/)
assert.match(joint.alternative,/reconnect.*peak load.*export rights/)
assert.match(joint.secondary[0].outcome,/rejects/)
assert.equal(proposal({...manager,link:'sap',access:['net','offline']}).tech,'')
assert.equal(proposal({...manager,link:'?'}).tech,'')
console.log('PASS conditional technology and combined safeguards')
