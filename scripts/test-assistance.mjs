import assert from 'node:assert/strict';
import fs from 'node:fs';
import {journeys,options,families,weights,matrix,limits,routes,version} from '../assets/js/help/config.js';
import {resolve,update,path,score,rank,valid,summary,eligibility} from '../assets/js/help/engine.js';
import {copy,outcomes} from '../assets/js/help/copy.js';
import {destination} from '../assets/js/website-studio/whatsapp.js';

const fixtures=JSON.parse(fs.readFileSync('scripts/fixtures/help-cases.json'));
assert.equal(destination().href,'https://wa.me/6282177755114');
assert.deepEqual(Object.keys(journeys),['grow','solution','products','support','learn','talk']);
assert.deepEqual(Object.keys(options),[...Object.keys(weights),'topic','learning']);
assert.deepEqual(families,['DEV','RED','SYS','AUT','PROD']);
assert.deepEqual(Object.values(weights),[35,30,20,10,5]);
assert.ok(100>=limits.primary&&limits.primary>limits.alternative&&limits.alternative>0);
assert.ok(limits.gap>limits.ambiguous&&limits.ambiguous>0&&limits.minimum===65);
for(const ids of Object.values(journeys)){
  assert.equal(new Set(ids).size,ids.length);
  for(const key of ids) assert.ok(options[key]&&copy[key]);
}
for(const [id,values] of Object.entries(options)){
  assert.equal(new Set(values).size,values.length);
  for(const key of values){
    assert.ok(valid(id,key)&&copy[key]);
    if(weights[id]&&!['unsure','other','outside','limited'].includes(key)){
      assert.equal(matrix[key].length,5);
      assert.ok(matrix[key].every(x=>[0,1,2].includes(x)));
    }
  }
}
assert.equal(Object.keys(matrix).length,20);
for(const row of Object.values(copy)) assert.ok(row.length===2&&row.every(Boolean));
for(const row of Object.values(outcomes)) assert.ok(row.length===4&&row.every(Boolean));
for(const route of Object.values(routes)){
  const [pathname,fragment]=route.split('#');
  for(const prefix of ['.','./en']){
    const html=fs.readFileSync(prefix+pathname+'index.html','utf8');
    if(fragment)assert.ok(html.includes('id="'+fragment+'"'));
  }
}
console.log('PASS config, paths, bilingual strings, destination files and anchors',version);
const actual=[],covered=new Set();
for(const [name,intent,input,expected,reason] of fixtures){
  const a={};
  for(const token of input.split(' ').filter(Boolean)){
    const value=token.split('+');
    const id=Object.keys(options).find(k=>options[k].includes(value[0])&&!Object.hasOwn(a,k));
    assert.ok(id,token);
    a[id]=id==='pain'?value:token;
  }
  for(const k of Object.keys(a)) if(!path(intent,a).includes(k))delete a[k];
  const r=resolve(intent,a);
  assert.deepEqual(resolve(intent,structuredClone(a)),r);
  assert.equal(r.kind,expected,name);
  covered.add(r.kind);
  actual.push([name,intent,input,expected,r.kind,reason,'PASS']);
  console.log('PASS',name,r.kind);
}
if(process.env.CASE_CSV)fs.writeFileSync(process.env.CASE_CSV,
  [['scenario','intent','input','expected','actual','rationale','status'],...actual].map(row=>row.map(x=>JSON.stringify(x)).join(',')).join('\n')+'\n');
const base={pain:['fragmented'],objective:'integrate',maturity:'spreadsheets'};
const result=changes=>resolve('grow',{...base,...changes});
const mixed={pain:['fragmented','repetitive'],readiness:'custom',urgency:'now'};
const guard=(id,ok)=>{assert.ok(ok,'guard '+id);console.log('PASS guard',id)};
guard(1,result({pain:['slow_site'],objective:'improve',maturity:'offline'}).kind==='conflict');
guard(2,options.topic.every(topic=>resolve('support',{topic}).kind==='support'));
guard(3,!Object.values(routes).some(x=>x.startsWith('/products/')&&x!=='/products/'));
guard(4,result({objective:'ready'}).kind==='conflict' && routes.PROD==='/products/');
guard(5,resolve('grow',{readiness:'custom'}).kind==='neutral');
guard(6,eligibility({...base,pain:['invisible'],urgency:'now'})==='conflict' && result({urgency:'now'}).kind==='SYS');
guard(7,result({pain:['unsure']}).kind==='error' && resolve('grow',{}).kind==='neutral');
guard(8,result({pain:['cashier'],objective:'ready',readiness:'custom'}).kind==='conflict');
guard(9,resolve('grow',{objective:'outside'}).kind==='outside');
guard(10,!/guarantee|jamin|ROI|revenue|omzet|ranking|%/i.test(JSON.stringify(outcomes)));
guard(11,result(mixed).alternatives.join()==='AUT'&&result({}).alternatives.length===0);
guard(12,!path('talk').length&&resolve('talk').kind==='talk');
guard(13,resolve('support',{topic:'billing',objective:'ready'}).kind==='error');
guard(14,!/refund|lisensi|SLA\b|\$\d|Rp\d/i.test(JSON.stringify(outcomes)));
assert.equal(score('SYS',base).points,100);
assert.equal(score('SYS',{...base,urgency:'skip'}).points,100);
assert.equal(score('SYS',{...base,...mixed}).fit.pain,1.5);
assert.throws(()=>score('SYS',{pain:['fragmented','fragmented']}));
assert.deepEqual(rank(['AUT','SYS'].map(family=>({family,points:80,fit:{}}))).map(x=>x.family),['SYS','AUT']);
assert.equal(result({objective:'save_time'}).kind,'neutral');
for(const invalid of [null,{},'__proto__',[],['store','unsure'],['constructor'],['cashier','store','fragmented']])
  assert.equal(valid('pain',invalid),false);
assert.equal(resolve('__proto__').kind,'error');
assert.equal(summary('grow',{junk:'a'}),null);
const changed=update('solution',{...base,...mixed},'objective','outside');
assert.deepEqual(Object.keys(changed),['pain','objective']);
assert.deepEqual(changed.pain,mixed.pain);
for(const x of [{},{urgency:'now'},{readiness:'custom'},{pain:['repetitive']},{maturity:'connected'},{urgency:'skip',readiness:'skip'},mixed]){
  const r=result(x);
  console.log('Sensitivity',JSON.stringify(x),r.kind,r.alternatives,score('SYS',{...base,...x}).points);
}
let count=0;
function walk(intent,a){
  const steps=path(intent,a);
  assert.ok(steps.length<=5&&new Set(steps).size===steps.length);
  const key=steps.find(k=>!Object.hasOwn(a,k));
  if(key){
    const choices=[...options[key]];
    if(['readiness','urgency'].includes(key))choices.push('skip');
    if(key==='pain')for(const x of choices.slice(0,6))for(const y of options.pain.slice(0,6))if(x<y)choices.push([x,y]);
    for(const value of choices)walk(intent,update(intent,a,key,value));
    return;
  }
  const r=resolve(intent,a);
  assert.ok(r.kind!=='error'&&outcomes[r.kind],JSON.stringify(a));
  covered.add(r.kind);
  if(families.includes(r.kind)){
    const allowed=eligibility(a);
    assert.ok([r.kind,...r.alternatives].every(k=>allowed.includes(k)));
    assert.ok(r.alternatives.length<=2);
    if(r.kind==='RED')assert.equal(a.maturity,'existing_site');
    assert.ok(score(r.kind,a).points>=limits.primary);
    if(r.alternatives.length)assert.ok(r.alternatives.every(k=>score(k,a).points>=limits.alternative));
  }
  count++;
}
for(const intent of Object.keys(journeys))walk(intent,{});
assert.deepEqual(Object.keys(outcomes).filter(x=>!covered.has(x)),['error']);
console.log('PASS terminal paths',count);
// Optional factors can withhold advice, but must not flip a clear core recommendation.
let comparisons=0;
for(const pain of options.pain.slice(0,6))for(const objective of options.objective.slice(0,5))
for(const maturity of options.maturity.slice(0,4)){
  const core={pain:[pain],objective,maturity};
  const choice=resolve('solution',core).kind;
  if(!families.includes(choice))continue;
  for(const readiness of options.readiness)for(const urgency of options.urgency){
    const input={...core,readiness,urgency};
    const selected=Object.fromEntries(path('solution',input).map(k=>[k,input[k]]));
    const r=resolve('solution',selected);
    assert.notEqual(r.kind,'error');
    assert.ok(!families.includes(r.kind)||r.kind===choice);
    comparisons++;
  }
}
console.log('PASS no commercial substitution from readiness or urgency',comparisons);
