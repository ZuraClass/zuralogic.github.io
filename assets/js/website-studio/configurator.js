import { options, groups, colors, required } from './registry.js';
import { suggestedType, effectiveType, suggestions } from './recommendations.js';
import { limits, foreground } from './rules.js';


function element(tag,text,cls) {
  const node=document.createElement(tag);
  if (text) node.textContent=text;
  if (cls) node.className=cls;
  return node;
}
export function paintColor(root,value) {
  const chip=root.querySelector('.ws-chip');
  if (!chip) return;
  const ink=foreground(value);
  const picker=root.querySelector('#ws-primaryColor');
  if (ink && picker.value!==value.toLowerCase()) picker.value=value;
  for (const button of root.querySelectorAll('[data-color]')) {
    button.setAttribute('aria-pressed',String(button.dataset.color===value.toUpperCase()));
  }
  chip.style.backgroundColor=ink?value:'transparent';
  chip.style.color=ink||'inherit';
  chip.textContent=ink?value.toUpperCase():'—';
}

export function errors(root,state,t) {
  const {step,attempted}=state.ui;
  const issues=state.validation.issues[step];
  for (const el of root.querySelectorAll('[data-error]')) {
    const key=el.dataset.error;
    const issue=issues[key];
    const visible=issue && (attempted.includes(step)||key==='primaryColor'||key==='languageText');
    el.hidden=!visible;
    el.textContent=visible?t[issue]:'';
    for (const control of root.querySelectorAll('[data-field="'+key+'"]')) {
      control.setAttribute('aria-invalid', String(Boolean(visible)));
    }
  }
}

// An independent checkbox change already has native focus and checked state.
// Rebuild only when related controls, warnings or a confirmation may change.
export function refreshFeature(input,state,t) {
  if (input.dataset.field!=='selected') return false;
  const id=input.value;
  if (id==='multilingual' || options.selected[id].kind==='advanced') return false;
  const panel=input.closest('details');
  panel.querySelector('summary b').textContent=String(state.features.selected.filter(key=>
    options.selected[key].group===panel.dataset.group).length);
  const hint=input.parentElement.querySelector('.ws-reason');
  const reason=suggestions(state)['selected.'+id];
  hint.textContent=reason ? (reason==='industry'?t.forIndustry:t.forType) : '';
  return true;
}

export function configure(root,state,t) {
  const {business:b,structure:s,features:f,design:d,ui}=state;
  const locale=ui.locale;
  const reasons=suggestions(state);
  const label=(key,id)=>options[key][id].label[locale];
  const value=key=>[b,s,f,d].find(part=>Object.hasOwn(part,key))[key];
  const open=new Set([...root.querySelectorAll('details[open]')].map(el=>el.dataset.group));
  const previous=root.dataset.step;
  root.dataset.step=ui.step;
  root.replaceChildren();

  function field(key, parent=root) {
    const group=element('div',null,'ws-field');
    const title=element('label',t[key]);
    title.htmlFor='ws-'+key;
    const error=element('span',null,'ws-error');
    error.id='ws-error-'+key;
    error.dataset.error=key;
    error.setAttribute('role','alert');
    group.append(title,error);
    parent.append(group);
    return group;
  }
  function bind(input,key,id='') {
    input.dataset.field=key;
    input.id='ws-'+key+(id?'-'+id:'');
    input.setAttribute('aria-describedby','ws-error-'+key);
  }
  function text(key) {
    const wrap=field(key);
    const input=element(limits[key]>100?'textarea':'input');
    input.value=value(key);

    input.autocomplete='off';
    if (input.tagName==='INPUT') input.type='text';
    input.spellcheck=false;
    input.dir='auto';
    if (key==='name') input.placeholder=t.hint;
    if (key==='languageText') input.placeholder=locale==='id'?'Indonesia, Inggris':'Indonesian, English';
    bind(input,key);
    wrap.append(input);
  }
  function select(key) {
    const wrap=field(key);
    const input=element('select');
    bind(input,key);
    input.required=true;
    if (!value(key)) input.add(new Option(t.choose,''));
    for (const id of Object.keys(options[key])) input.add(new Option(label(key,id),id));
    input.value=value(key);
    wrap.append(input);
    if (value(key) && options[key][value(key)].note[locale]) {
      wrap.append(element('p',options[key][value(key)].note[locale],'ws-hint'));
    }
  }
  function details(key,title,count,expanded=false) {
    const panel=element('details');
    panel.dataset.group=key;
    panel.open=previous===ui.step?open.has(key):expanded;
    const summary=element('summary',title);
    summary.append(element('b',String(count)));
    panel.append(summary);
    root.append(panel);
    return panel;
  }
  function choices(key,parent,ids) {
    const multi=Array.isArray(value(key));
    const group=element('fieldset');
    const legend=element('legend',t[key]);
    if (parent!==root) legend.className='ws-sr';
    group.append(legend);
    const error=element('span',null,'ws-error');
    error.id='ws-error-'+key;
    error.dataset.error=key;
    error.setAttribute('role','alert');
    if (!root.querySelector('#'+error.id)) group.append(error);
    for (const id of ids || Object.keys(options[key])) {
      const entry=options[key][id];
      const card=element('label',null,'ws-choice');
      const input=element('input');
      input.type=multi?'checkbox':'radio';
      input.name='ws-'+key;
      input.value=id;
      bind(input,key,id);
      input.checked=multi?value(key).includes(id):value(key)===id;
      input.disabled=!!required[key]?.includes(id);
      const desc=element('span',label(key,id));
      const info=[];
      if (input.disabled) info.push(t.required);
      if (entry.note[locale]) info.push(entry.note[locale]);
      if (entry.kind) info.push(t[entry.kind]);
      if (entry.requires?.length) info.push(t.needs+' '+entry.requires.map(x=>label('selected',x)).join(', '));
      if (key==='selected' && id==='blog') info.push(t.blogRule);
      const reason=reasons[key+'.'+id];
      if (info.length) desc.append(element('span',info.join(' · '),'ws-hint'));
      if (reason || key==='selected') {
        const text=reason ? (reason==='industry'?t.forIndustry:t.forType) : '';
        desc.append(element('span',text,'ws-hint ws-reason'));
      }
      card.append(input,desc);
      group.append(card);
    }
    parent.append(group);
  }
  switch (ui.step) {
    case 'business':
      text('name');
      select('industry');
      if (b.industry==='other') text('customIndustry');
      select('primaryObjective');
      choices('additionalObjectives',details('extra',t.additionalObjectives,b.additionalObjectives.length),
        Object.keys(options.primaryObjective).filter(id=>id!==b.primaryObjective));
      break;
    case 'structure':
      root.append(element('p',t.forGoal+' · '+label('type',suggestedType(state)),'ws-tip'));
      select('type');
      if (s.type==='custom') text('customRequirements');
      if (s.type) {
        select('navigation');
        if (effectiveType(state)==='landing_page') root.append(element('p',t.anchors,'ws-tip'));
        else choices('pages',details('pages',t.pages,s.pages.length));
        if (s.pages.includes('custom_page')) text('customPage');
        choices('sections',details('sections',t.sections,s.sections.length));
      }
      break;
    case 'features':
      for (const [id,group] of Object.entries(groups)) {
        const ids=Object.keys(options.selected).filter(key=>options.selected[key].group===id);
        const panel=details(id,group.label[locale],ids.filter(key=>f.selected.includes(key)).length,id==='leads');
        choices('selected',panel,ids);
      }
      if (f.selected.includes('multilingual')) text('languageText');
      if (f.selected.includes('cms')) text('cmsNeeds');
      if (f.selected.some(id=>options.selected[id].kind==='advanced')) root.append(element('p',t.warning,'ws-tip'));
      break;
    case 'design': {
      choices('style',root);
      const group=element('fieldset',null,'ws-colors');
      const palette=element('div',null,'ws-palette');
      for (const [index,color] of colors.entries()) {
        const item=element('button');
        item.type='button';
        item.setAttribute('aria-label',t.colorNames[index]+' '+color);
        item.dataset.color=color;
        item.style.backgroundColor=color;
        item.style.color=foreground(color);
        palette.append(item);
      }
      const custom=element('label',null,'ws-custom');
      const picker=element('input');
      picker.type='color';
      picker.setAttribute('aria-label',t.customColor);
      bind(picker,'primaryColor');
      const chip=element('span',null,'ws-chip');
      chip.setAttribute('aria-hidden','true');
      custom.append(picker,element('span',t.customColor),chip);
      const error=element('span',null,'ws-error');
      error.id='ws-error-primaryColor';
      error.dataset.error='primaryColor';
      error.setAttribute('role','alert');
      group.append(element('legend',t.primaryColor),palette,custom,error);
      root.append(group);
      paintColor(root,d.primaryColor);
      choices('theme',root);
      break;
    }

  }
  errors(root,state,t);
}
