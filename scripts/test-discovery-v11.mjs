import fs from 'node:fs';
import {prepare,search} from '../assets/js/help/search.js';
const fixtures=fs.readFileSync('scripts/fixtures/discovery-v11.txt','utf8').trim().split('\n');
for(const [i,lang] of ['id','en'].entries()){
  const page=fs.readFileSync((i?'en/':'')+'gethelp/index.html','utf8');
  const index=prepare(JSON.parse(page.match(/id="help-index">([\s\S]*?)<\/script>/)[1]));
  let hits=0,safe=0,total=0;
  for(const line of fixtures){
    const [targets,...q]=line.split('|');
    const ids=search(index,q[i]).slice(0,3).map(x=>x.id);
    const uncertain=['scope','first,scope','first','-'].includes(targets);
    const ok=targets==='-'?!ids.length:ids.some(x=>targets.split(',').includes(x));
    if(uncertain) safe+=Number(ok);
    else {total++;hits+=Number(ok)}
    console.log(lang,q[i],targets,ids.join(','),ok?'PASS':'MISS');
  }
  console.log(lang,{hits,total,safe,uncertain:fixtures.length-total});
  if(hits/total<.9||safe!==fixtures.length-total)process.exitCode=1;
}
