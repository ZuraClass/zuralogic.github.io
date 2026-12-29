import {strict as assert} from 'node:assert'
import {steps,assess,version} from '../assets/js/help/advisor-rules.js'
const small={goal:'repeat',sector:'retail',work:['sale'],deep:true,data:['events'],users:'1',roles:['entry'],sites:'0',daily:'0',peak:'1',lines:'1',tools:['sheet'],access:['net'],link:'none',limits:['none']}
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
