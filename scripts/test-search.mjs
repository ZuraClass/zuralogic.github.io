import fs from 'node:fs';
import assert from 'node:assert/strict';
import {prepare,search} from '../assets/js/help/search.js';
const fixtures=fs.readFileSync('scripts/fixtures/search.txt','utf8').trimEnd().split(/\r?\n/);
const results=[['locale','case','query','expected','top3','outcome']];
let failures=0;
for(const lang of ['id','en']){
  const html=fs.readFileSync((lang==='id'?'':'en/')+'gethelp/index.html','utf8');
  const data=JSON.parse(html.match(/id="help-index">([\s\S]*?)<\/script>/)[1]);
  const index=prepare(data);
  assert.equal(new Set(data.map(x=>x.id)).size,data.length);
  assert.equal(data.filter(x=>x.type==='faq').length,24);
  for(const x of data){
    assert.ok(x.title.trim()&&x.summary.trim()&&x.aliases[0].trim());
    assert.match(x.href,/^(?:\/[a-z0-9/-]*\/|\/)?(?:#[a-z0-9-]+)?$/);
    assert.ok(!x.href.includes('//'));
    const [path,anchor]=x.href.split('#');
    const target=path?fs.readFileSync('.'+path+'index.html','utf8'):html;
    if(anchor)assert.ok(target.includes('id="'+anchor+'"'),x.href);
    assert.equal(search(index,x.title)[0]?.id,x.id);
    assert.ok(x.related.every(k=>data.some(r=>r.id===k)));
  }
  const inputs=[];
  for(const f of fixtures){
    const [locale,type,raw,want]=f.split('|');
    if(locale!==lang)continue;
    const q=type==='long'?(raw+' ').repeat(200):raw.replace('<spaces>','   ');
    inputs.push(q);
    const ids=search(index,q).map(x=>x.id);
    assert.deepEqual(ids,search(index,q).map(x=>x.id));
    assert.equal(ids.length,new Set(ids).size);
    const ok=want==='-'?!ids.length:ids.slice(0,type==='exact'?1:3).includes(want);
    if(!ok){console.log('MISS',lang,q.slice(0,40),want,ids.slice(0,3));failures++}
    results.push([lang,type,raw,want,ids.slice(0,3).join(' '),ok?'PASS':'FAIL']);
  }
  const times=[];
  for(let n=0;n<32;n++)for(const q of inputs){
    const start=performance.now();
    search(index,q);
    if(n>=2)times.push(performance.now()-start);
  }
  console.log(lang,data.length,'records, exact self-test PASS, n',times.length,'p95 ms',times.sort((a,b)=>a-b)[Math.ceil(times.length*.95)-1]);
}
if(process.env.SEARCH_REPORT)fs.writeFileSync(process.env.SEARCH_REPORT,results.map(r=>r.map(s=>'"'+s.replaceAll('"','""')+'"').join(',')).join('\n')+'\n');
console.log(results.length-1,'scenarios',failures,'misses');
assert.equal(failures,0);
