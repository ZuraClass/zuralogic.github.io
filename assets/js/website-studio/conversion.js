import { budgets, choices, defaults, requirements, serialize } from './brief.js';
import { snapshot } from './store.js';
import { destination, personalized } from './whatsapp.js';

function node(tag,text='',className='') {
  const el=document.createElement(tag);
  el.textContent=text;
  if (className) el.className=className;
  return el;
}

export function review(root,store,t,schedule,track) {
  const opened=new Set(Array.from(root.querySelectorAll('details[open]'),el=>el.dataset.group));
  root.replaceChildren();
  root.dataset.step='review';
  function disclosure(key) {
    const panel=node('details');
    panel.dataset.group=key;
    panel.open=opened.has(key);
    panel.append(node('summary',t[key]));
    return panel;
  }
  const summary=disclosure('requirements');
  const optional=disclosure('optional');
  const controls=new Map();
  const read=key=>key==='name'?store.current.business.name:store.current.brief[key];
  function field(parent,key) {
    const wrap=node('div','','ws-field');
    const label=node('label',key==='name'?t.businessName:t[key]);
    const ids=key==='budget'?budgets:choices[key];
    const input=node(ids?'select':key==='notes'?'textarea':'input');
    const error=node('span','','ws-error');
    input.id=label.htmlFor='ws-'+key;
    error.id=input.id+'-error';
    input.autocomplete='off';
    input.spellcheck=false;
    input.required=key==='name'||key==='contactName';
    input.setAttribute('aria-describedby',error.id);
    input.dir='auto';
    if (ids) for (const id of ids) input.add(new Option(t[id],id));
    if (key==='targetLaunch') wrap.append(node('p',t.launchHint,'ws-hint'));
    if (key==='budget') {
      wrap.append(node('p',t.planning,'ws-hint'));
    }
    if (key.endsWith('Website')) input.placeholder='https://';
    if (key==='notes') input.placeholder=t.max500;
    if (input.required) input.placeholder=t.max80;
    input.value=read(key);
    wrap.append(label,input,error);
    parent.append(wrap);
    controls.set(key,{wrap,input,error});
    input.addEventListener(ids?'change':'input',()=>{
      store.change(key,input.value,true);
      refresh(key==='name');
      if (key==='name') schedule();
    });
  }
  root.append(summary,node('h4',t.contact));
  field(root,'contactName');
  field(root,'name');
  root.append(optional);
  for (const key of Object.keys(defaults).slice(1)) field(optional,key);

  const label=node('label',t.message);
  const output=node('textarea');
  output.id=label.htmlFor='ws-message';
  output.readOnly=true;
  output.rows=12;
  output.spellcheck=false;
  const hint=node('p',t.missing,'ws-tip');
  const status=node('p','','ws-tip');
  status.setAttribute('role','status');
  status.setAttribute('aria-atomic','true');
  const proceed=node('button',t.proceed,'ws-proceed');
  const copy=node('button',t.copyBrief,'ws-copy');
  const direct=node('a',t.direct,'ws-direct');
  direct.href=destination().href;
  direct.target='_blank';
  direct.rel='noopener noreferrer';
  root.append(label,hint,output,node('p',t.privacy,'ws-hint'),proceed,status,copy,direct,node('p',t.legal,'ws-hint'));

  let attempted=false,groups;
  function refresh(rebuild) {
    const data=snapshot(store.current);
    if (rebuild) {
      groups=requirements(data);
      summary.replaceChildren(node('summary',t.requirements));
      for (const {step,rows} of groups) {
        const edit=node('button',t.edit+' · '+t[step]);
        edit.dataset.action='edit';
        edit.dataset.step=step;
        const list=node('dl');
        for (const [key,value] of rows) list.append(node('dt',key),node('dd',value));
        summary.append(edit,list);
      }
    }
    controls.get('customBudget').wrap.hidden=data.brief.budget!=='custom';
    for (const [key,{input,error}] of controls) {
      const issue=data.validation.issues.review[key];
      const show=Boolean(issue && (attempted || issue!=='required'));
      input.setAttribute('aria-invalid',String(show));
      error.textContent=show?t[issue]:'';
      error.hidden=!show;
    }
    const message=serialize(data,groups);
    if (message) track('complete',{page_count:data.structure.pages.length,feature_count:data.features.selected.length});
    if (output.value!==message) output.value=message;
    output.hidden=label.hidden=copy.hidden=!message;
    hint.hidden=Boolean(message);
    status.textContent='';
    status.classList.add('ws-sr');
    return message;
  }
  function feedback(text) {
    status.classList.remove('ws-sr');
    status.textContent=text;
  }
  proceed.onclick=()=>{
    attempted=true;
    const message=refresh(true);
    if (!message) {
      track('error',{error_code:'invalid_brief'});
      const first=root.querySelector('[aria-invalid=true]');
      if (optional.contains(first)) optional.open=true;
      first?.focus();
      return;
    }
    const url=personalized(message);
    feedback(url?t.paste:t.long+' '+t.paste);
    if (url) {
      track('whatsapp_click',{cta_location:'brief'});
      try { window.open(url,'_blank','noopener,noreferrer'); }
      catch { track('error',{error_code:'popup'}); feedback(t.paste); }
    } else track('error',{error_code:'too_long'});
  };
  direct.onclick=()=>track('whatsapp_click',{cta_location:'direct'});
  copy.onclick=async()=>{
    const message=output.value;
    if (!message) return;
    const current=()=>output.isConnected && output.value===message;
    try {
      await navigator.clipboard.writeText(message);
      if (current()) { feedback(t.copied); track('brief_copy'); }
    } catch {
      if (!current()) return;
      track('error',{error_code:'clipboard'});
      output.focus();
      output.select();
      feedback(t.manual);
    }
  };
  refresh(true);
}
