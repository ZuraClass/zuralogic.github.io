import fs from 'node:fs';
import assert from 'node:assert/strict';
import {prepare,search,normalize,unsafe} from '../assets/js/help/search.js';
const fixtures=fs.readFileSync('scripts/fixtures/related.txt','utf8').trim().split('\n');
const indexes=['id','en'].map((lang,i)=>prepare(JSON.parse(fs.readFileSync((i?'en/':'')+'gethelp/index.html','utf8').split('id="help-index">')[1].split('</script>')[0])));
const baseline=process.argv.includes('--baseline');
const match=baseline?()=>[]:(await import('../assets/js/help/related.js')).related;
const fallback=(index,q,category='')=>match(index,q,category,normalize,unsafe);
let misses=0;
for(const row of fixtures){
 const [lang,want,q]=row.split('|'),index=indexes[Number(lang==='en')];
 const direct=search(index,q),items=direct.length?direct:fallback(index,q);
 const ok=want==='-'?!items.length:items.some(x=>x.id===want);
 if(!ok)misses++;
 console.log(row,direct.length?'precise':items.length?'related':'none',items.map(x=>x.id).join(','),ok?'PASS':'MISS');
 if(!direct.length)for(const category of new Set(index.map(x=>x.item.category)))
   assert.deepEqual(fallback(index,q,category),items.filter(x=>x.category===category));
}
if(!baseline)assert.equal(misses,0);
if(!baseline){
 const times=[];
 for(let n=0;n<32;n++)for(const row of fixtures){
  const [lang,,q]=row.split('|'),index=indexes[Number(lang==='en')];
  const start=performance.now();
  if(!search(index,q).length)fallback(index,q);
  if(n>=2)times.push(performance.now()-start);
 }
 console.log('Warm combined search and topic lookup p95 ms',times.sort((a,b)=>a-b)[Math.ceil(times.length*.95)-1]);
}
