// Local discovery only. No dependency on the recommendation engine.
const forms=new Map(Object.entries({
  websites:'website',systems:'system',businesses:'business',products:'product',
  services:'service',articles:'article',apps:'app',icons:'icon',videos:'video',
  formulas:'formula',guides:'guide',catalogue:'catalog',payments:'payment'
}));
export function normalize(s){
  return s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
    .split(/ +/).map(w=>forms.get(w)||w).join(' ');
}
function terms(text){
  return [...new Set(normalize(text).split(' ').filter(w=>w.length>=3))];
}
// One insertion, deletion, substitution or adjacent swap. Never fuzzy-match acronyms.
function near(a,b){
  if(Math.min(a.length,b.length)<6||Math.abs(a.length-b.length)>1)return false;
  if(a.length<b.length)return near(b,a);
  let i=0;
  while(i<b.length&&a[i]===b[i])i++;
  if(a.length!==b.length)return a.slice(i+1)===b.slice(i);
  return a.slice(i+1)===b.slice(i+1)||
    (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}
export function prepare(records){
  return records.map(item=>{
    const title=normalize(item.title);
    const aliases=item.aliases.map(normalize);
    const weights=new Map();
    for(const [field,value] of [[title,8],[aliases.join(' '),6],[item.label,4],[item.summary,1]])
      for(const term of terms(field)) if(!weights.has(term))weights.set(term,value);
    return {item,title,aliases,weights};
  });
}
function match(word,weights){
  if(weights.has(word))return weights.get(word);
  if(word.length<4)return 0;
  for(const [term,w] of weights)if(w>=6&&term.startsWith(word))return 3;
  for(const [term,w] of weights)if(w>=6&&near(word,term))return 2;
  return 0;
}
export function search(index,raw,category=''){
  if(typeof raw!=='string'||/[<>]|javascript\s*:/i.test(raw))return [];
  const text=normalize(raw.slice(0,120)), words=terms(text).slice(0,10);
  if(!words.length)return [];
  const hits=[];
  for(const {item,title,aliases,weights} of index){
    if(category&&category!==item.category)continue;
    const scores=words.map(w=>match(w,weights));
    if(scores.includes(0))continue;
    const phrase=title===text?400:(' '+title+' ').includes(' '+text+' ')?300:
      aliases.includes(text)?200:0;
    hits.push({item,score:phrase+scores.reduce((a,b)=>a+b,0)});
  }
  return hits.sort((a,b)=>b.score-a.score||(a.item.id<b.item.id?-1:1)).map(h=>h.item);
}
