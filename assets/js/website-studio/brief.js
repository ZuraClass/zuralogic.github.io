import { steps, options } from './registry.js';
import { messages } from './i18n.js';
import { limits } from './rules.js';

export const budgets=Object.freeze(['undecided','under_3m','3m_5m','5m_10m','10m_25m','above_25m','custom']);
export const choices={
  logoAvailability:['available','needs_creation','undecided'],
  contentReadiness:['content_ready','partially_ready','not_ready','undecided'],
  targetLaunch:['within_month','one_to_three','over_three','flexible','undecided']
};
export const defaults=Object.freeze({contactName:'',existingWebsite:'',referenceWebsite:'',
  logoAvailability:'undecided',contentReadiness:'undecided',budget:'undecided',customBudget:'',targetLaunch:'undecided',notes:''});

function safeUrl(value) {
  if (!/^https?:\/\/[^/?#@]+(?:[/?#]|$)/i.test(value) || /[\s\\\x00-\x1f\x7f]/.test(value)) return false;
  try {
    const url=new URL(value);
    return Boolean(url.hostname && !url.username && !url.password && !url.hostname.includes('..') && !url.hostname.startsWith('.'));
  } catch { return false; }
}

export function issuesFor({business,brief}) {
  const issues={};
  for (const [key,value] of [['contactName',brief.contactName],['name',business.name]]) {
    if (!value.trim()) issues[key]='required';
    else if (value.length>limits.name) issues[key]='max80';
  }
  for (const key of ['existingWebsite','referenceWebsite']) {
    const value=brief[key];
    if (value.length>300) issues[key]='max300';
    else if (value.trim() && !safeUrl(value.trim())) issues[key]='unsafe';
  }
  if (brief.notes.length>500) issues.notes='max500';
  for (const [key,ids] of Object.entries(choices)) {
    if (!ids.includes(brief[key])) issues[key]='choose';
  }
  if (!budgets.includes(brief.budget)) issues.budget='choose';
  return issues;
}

// Both renderers consume the same localized rows from a normalized store snapshot.
export function requirements(data) {
  const locale=data.ui.locale;
  const t=messages[locale];
  const keys=[
    ['name','industry','customIndustry','primaryObjective','additionalObjectives'],
    ['type','effectiveType','customRequirements','navigation','pages','customPage','sections'],
    ['selected','languages','cmsNeeds'],['style','primaryColor','theme']
  ];
  return keys.map((group,index)=>{
    const step=steps[index], rows=[];
    for (const key of group) {
      const raw=data[step][key];
      if (!raw?.length && key!=='selected') continue;
      if (key==='effectiveType' && raw===data.structure.type) continue;
      const choices=options[key==='effectiveType'?'type':key];
      let value=[raw].flat().map(id=>choices?choices[id].label[locale]:id).join(', ');
      if (key==='navigation' && data.structure.navigationTarget==='sections') value+=' · '+t.anchors;
      rows.push([key==='name'?t.businessName:key==='selected'?t.requested:t[key],value||t.none]);
    }
    return {step,rows};
  });
}

export function serialize(data,groups=requirements(data)) {
  if (!data.validation.ready || Object.keys(issuesFor(data)).length) return '';
  const t=messages[data.ui.locale], b=data.brief;
  const lines=[t.request,'Source: Zuralogic Website Studio V1.0','',t.contactName+': '+b.contactName];
  for (const {step,rows} of groups) {
    if (step!=='business') lines.push('',t[step]);
    for (const [label,value] of rows) lines.push(label+': '+value);
  }
  lines.push('',t.project);
  for (const key of Object.keys(defaults)) {
    if (key==='contactName' || key==='customBudget') continue;
    let value=choices[key]?t[b[key]]:b[key];
    if (key==='budget') value=value==='custom'?b.customBudget.trim()||t.undecided:t[value];
    if (value.trim()) lines.push(t[key]+': '+value);
  }
  return lines.join('\n');
}
