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
export const unsafe=raw=>typeof raw!=='string'||/[<>=;]|--|javascript\s*:|:\/\//i.test(raw.normalize('NFKC'));
export function search(index,raw,category=''){
  if(unsafe(raw))return [];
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

function init(){
  const root=document.querySelector('#discovery');
  const input=root.querySelector('input');
  const panel=root.querySelector('#matches');
  const category=panel.querySelector('select');
  const status=panel.querySelector('[role=status]');
  const list=panel.querySelector('#match-list');
  const more=panel.querySelector('#more-search');
  const empty=panel.querySelector('#no-match');
  const t=(id,en)=>document.documentElement.lang==='en'?en:id;
  const types={faq:'FAQ',resource:t('Sumber','Resource'),article:t('Artikel','Article')};
  let index,timer,results=[];
  const batch=5;
  function element(tag,text){
    const el=document.createElement(tag);
    el.textContent=text;
    return el;
  }
  function append(){
    const from=list.childElementCount;
    for(const item of results.slice(from,from+batch)){
      const a=element('a','');
      a.href=item.href;
      a.append(element('small',types[item.type]+' · '+item.label),element('strong',item.title),element('span',item.summary));
      list.append(a);
    }
    more.hidden=list.childElementCount>=results.length;
    if(from)list.children[from]?.focus();
  }
  let revision=0;
  async function show(){
    const current=++revision;
    clearTimeout(timer);
    list.replaceChildren();
    if(!input.value.trim()){
      panel.hidden=true;
      category.value='';
      status.textContent='';
      return;
    }
    index??=prepare(JSON.parse(document.querySelector('#help-index').textContent));
    results=search(index,input.value,category.value);
    panel.hidden=false;
    empty.hidden=results.length>0;
    status.textContent=results.length?results.length+t(' hasil',results.length===1?' result':' results'):
      t('Tidak ada hasil yang cocok','No matching results');
    append();
    if(results.length||unsafe(input.value))return;
    const module=await import('./related.js').catch(()=>null);
    if(!module||current!==revision)return;
    results=module.related(index,input.value,category.value,normalize,unsafe);
    if(results.length){
      status.textContent=t('Tidak ada hasil persis. Topik terkait, kecocokan perlu dicek:','No exact match. Related topic only, fit unconfirmed:');
      append();
    }
  }
  function clear(){
    input.value='';
    show();
    input.focus();
  }
  input.addEventListener('input',()=>{
    clearTimeout(timer);
    revision++;
    timer=setTimeout(show,220);
  });
  input.addEventListener('keydown',async event=>{
    if(event.key==='Escape'){event.preventDefault();clear()}
    if(event.key==='Enter'&&!event.isComposing){event.preventDefault();await show();if(document.activeElement===input)list.firstElementChild?.focus()}
  });
  root.querySelector('#clear-search').addEventListener('click',clear);
  category.addEventListener('change',show);
  more.addEventListener('click',append);

  // Keep an in-progress journey in its current document when following a resource.
  for(const region of [root,document.querySelector('#knowledge'),document.querySelector('#resources')]){
    region.addEventListener('click',e=>{
      const link=e.target.closest('a');
      if(!link)return;
      const href=link.getAttribute('href');
      if(href.startsWith('#')){
        const target=document.getElementById(href.slice(1));
        if(!target)return;
        e.preventDefault();
        if(target.matches('details')){
          target.parentElement.closest('details').open=true;
          target.open=true;
          target.querySelector('summary').focus({preventScroll:true});
        }else target.focus({preventScroll:true});
        target.scrollIntoView({block:'start'});
      }
    });
    const syncLinks=()=>{
      const active=!document.querySelector('[data-journey]').hidden;
      for(const a of region.querySelectorAll('a[href^="/"]')){
        if(active){
          a.target='_blank';
          a.rel='noopener noreferrer';
          a.title=t('Buka di tab baru','Open in new tab');
        }else{
          a.removeAttribute('target');
          a.removeAttribute('title');
        }
      }
    };
    const observer=new MutationObserver(syncLinks);
    observer.observe(document.querySelector('[data-journey]'),{attributes:true,attributeFilter:['hidden']});
    if(region===root)observer.observe(list,{childList:true});
  }
  window.addEventListener("pagehide",()=>{input.value="";show()});
  input.disabled=false;
  root.querySelector('#clear-search').disabled=false;
}
if(typeof document!=='undefined')init();
