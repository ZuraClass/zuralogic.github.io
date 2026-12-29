import {families, options, routes} from './config.js';
import {path, update, resolve, valid} from './engine.js';
import {copy, outcomes} from './copy.js';
import {destination} from '../website-studio/whatsapp.js';

const panel=document.querySelector('#assistant');
const entry=panel.querySelector('[data-entry]');
const view=panel.querySelector('[data-journey]');
const buttons=[...entry.querySelectorAll('[data-intent]')];
const icons=panel.querySelector('template').content.children;
const pageEnglish=document.documentElement.lang==='en';
let english=pageEnglish, intent, answers={}, index=0;
const t=key=>copy[key][Number(english)];
const node=(tag,text,cls)=>{
  const el=document.createElement(tag);
  if(text) el.textContent=text;
  if(cls) el.className=cls;
  return el;
};
function button(key,run){
  const el=node('button',t(key));
  el.type='button';
  el.dataset.action=key;
  el.addEventListener('click',run);
  return el;
}
function link(key,target){
  const el=node('a',t(key));
  if(target==='chat'){
    el.href=destination().href;
    el.rel='noreferrer';
  }else{
    if(!Object.hasOwn(routes,target)) throw Error('route');
    el.href=(english?'/en':'')+routes[target];
  }
  return el;
}
function restart(){
  const previous=intent;
  answers={};
  index=0;
  intent=null;
  english=pageEnglish;
  view.replaceChildren();
  view.hidden=true;
  panel.setAttribute('aria-labelledby','assistant-title');
  entry.hidden=false;
  (buttons.find(b=>b.dataset.intent===previous)||buttons[0]).focus();
}
function choices(id){
  const group=node('fieldset');
  group.append(node('legend',t(id==='pain'?'two':'one')));
  const alert=node('div');
  alert.setAttribute('role','alert');
  const selected=()=>[...group.querySelectorAll(':checked')].map(n=>n.value);
  for(const code of options[id]){
    const label=node('label'), input=node('input');
    input.type=id==='pain'?'checkbox':'radio';
    input.name=id;
    input.value=code;
    input.autocomplete='off';
    input.checked=[answers[id]].flat().includes(code);
    input.addEventListener('change',()=>{
      alert.textContent='';
      if(input.checked && id==='pain'){
        const exclusive=x=>['other','unsure'].includes(x);
        for(const item of group.querySelectorAll(':checked')){
          if(item!==input && (exclusive(code)||exclusive(item.value))) item.checked=false;
        }
        if(selected().length>2){
          input.checked=false;
          alert.textContent=t('tooMany');
        }
      }
      const value=id==='pain'?selected():code;
      if(value.length) answers=update(intent,answers,id,value);
      else delete answers[id];
      advance.textContent=t(index===path(intent,answers).length-1?'finish':'next');
    });
    label.append(input,node('span',t(code)));
    group.append(label);
  }
  group.append(alert);
  const advance=button('next',()=>{
    if(!valid(id,answers[id])||answers[id]==='skip'){
      alert.textContent=t('invalid');
      group.querySelector('input').focus();
      return;
    }
    index++;
    render();
  });
  advance.textContent=t(index===path(intent,answers).length-1?'finish':'next');
  const nav=node('div',null,'hc-controls');
  nav.append(button('back',()=>{if(!index) restart(); else {index--;render()} }));
  if(['readiness','urgency'].includes(id)) nav.append(button('skip',()=>{
    answers=update(intent,answers,id,'skip');
    index++;
    render();
  }));
  nav.append(advance);
  view.append(group,nav);
}
function result(kind,reasons=[],alternatives=[]){
  const text=outcomes[kind];
  const card=node('div',null,'hc-outcome');
  card.dataset.recommendation=kind;
  const heading=node('h2',text[Number(english)]);
  const symbol=families.includes(kind)?families.indexOf(kind):
    kind==='products'?4:kind==='support'?5:['video','reading'].includes(kind)?6:7;
  heading.prepend(icons[symbol].cloneNode(true));
  card.append(heading);
  if(reasons.length) card.append(node('p',t('because')+' · '+reasons.map(t).join(' · ')));
  card.append(node('p',text[2+Number(english)]));
  if(kind==='neutral'){
    const guide=node('a',english?'Map a task, such as recording orders':'Petakan satu tugas, misalnya mencatat pesanan');
    guide.href='#answer-map';
    guide.addEventListener('click',event=>{
      event.preventDefault();
      document.querySelector('#faq-business').open=true;
      const answer=document.querySelector('#answer-map');
      answer.open=true;
      answer.querySelector('summary').focus();
      answer.scrollIntoView({block:'center'});
    });
    card.append(guide);
  }
  const cta={DEV:'studio',PROD:'catalog',products:'catalog',video:'watch',reading:'read'}[kind];
  const target=kind==='DEV'?'studio':kind;
  if(Object.hasOwn(routes,target)){
    card.append(link(cta||'open',target));
    if(kind==='DEV') card.append(link('open','DEV'));
  }
  for(const alt of alternatives){
    card.append(node('h3',t('alternative')),linkTitle(alt),node('p',outcomes[alt][2+Number(english)]));
  }
  if(families.includes(kind)) card.append(node('small',t('disclaimer')));
  view.append(card);
  const preview=node('details',null,'hc-handover');
  preview.append(node('summary',english?'Prepare a WhatsApp message':'Siapkan pesan WhatsApp'));
  const language=english;
  preview.addEventListener('toggle',async()=>{
    try{
      const {handover}=await import('./handover.js');
      handover(preview,intent,kind,language,node);
    }catch{
      preview.replaceWith(node('p',language?'Use the direct WhatsApp link below.':'Gunakan tautan WhatsApp langsung di bawah.'));
    }
  },{once:true});
  view.append(preview);
}
function linkTitle(alt){
  const a=link('open',alt);
  a.textContent=outcomes[alt][Number(english)];
  return a;
}
function render(){
  entry.hidden=true;
  view.hidden=false;
  view.lang=english?'en':'id';
  view.replaceChildren();
  try{
    const steps=path(intent,answers);
    const id=steps[index];
    const bar=node('div',null,'hc-topline');
    const toggle=button('language',()=>{english=!english;render()});
    toggle.setAttribute('aria-label',t('local')+' · '+t('language'));
    bar.append(node('strong',id?t('step')+' '+(index+1):t('guide')),toggle);
    view.append(bar,node('small',t('warning')));
    if(id){
      view.append(node('h2',t(id)));
      choices(id);
    }else{
      const {kind,reasons,alternatives}=resolve(intent,answers);
      result(kind,reasons,alternatives);
    }
    const actions=node('div',null,'hc-controls');
    if(!id && steps.length) actions.append(button('edit',()=>{index=0;render()}));
    actions.append(button('reset',restart),link(!id&&!view.querySelector('.hc-outcome a')?'chat':'human','chat'));
    if(!id) actions.querySelector('a').textContent=english?'Open WhatsApp without a message':'Buka WhatsApp tanpa pesan';
    view.append(actions);
  }catch{
    view.replaceChildren();
    result('error');
    view.append(button('reset',restart),link('chat','chat'));
  }
  const heading=view.querySelector('h2');
  heading.id='journey-title';
  panel.setAttribute('aria-labelledby',heading.id);
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  panel.scrollIntoView({block:'start'});
}
for(const button of buttons){
  button.disabled=false;
  button.addEventListener('click',()=>{intent=button.dataset.intent;render()});
}

const start=document.querySelector('#plan button');
start.disabled=false;
start.onclick=async()=>{
  start.disabled=true;
  try{(await import('./advisor.js')).openPlan(start.parentNode,pageEnglish)}
  catch{start.disabled=false;start.textContent=pageEnglish?'Retry planner':'Coba lagi'}
};
