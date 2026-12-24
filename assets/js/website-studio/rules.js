import { options, selected, required, defaults } from './registry.js';
import { effectiveType, preset } from './recommendations.js';

export function dependencies(id, graph=selected, path=[]) {
  if (path.includes(id)) throw new Error('Dependency cycle: '+[...path,id].join(' > '));
  if (!Object.hasOwn(graph,id)) throw new Error('Unknown dependency');
  return [...new Set(graph[id].requires.flatMap(key=>[...dependencies(key,graph,[...path,id]),key]))];
}
for (const id of Object.keys(selected)) dependencies(id);

export const limits = { name:80, customIndustry:80, customPage:80, customRequirements:500,
  cmsNeeds:500, languageText:300, primaryColor:7 };
export const hex = /^#[0-9a-f]{6}$/i;
export function foreground(color) {
  if (!hex.test(color)) return null;
  const [r,g,b] = color.slice(1).match(/../g).map(part=>{
    const c=parseInt(part,16)/255;
    return c<=0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4;
  });
  const l=0.2126*r+0.7152*g+0.0722*b;
  return (l+0.05)/0.05 >= 1.05/(l+0.05) ? '#000000' : '#FFFFFF';
}
export function languages(text) {
  const seen = new Set();
  return text.split(',').map(s=>s.trim()).filter(s=>{
    const key=s.normalize().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
const hasArticles = s => s.pages.includes('blog') || s.sections.includes('latest_articles');
export function validate(state) {
  const {business:b,structure:s,features:f,design:d} = state;
  const issues = {business:{}, structure:{}, features:{}, design:{}, review:{}};
  if (!b.industry) issues.business.industry='required';
  if (!b.primaryObjective) issues.business.primaryObjective='required';
  if (!s.type) issues.structure.type='required';
  if (!s.navigation) issues.structure.navigation='required';
  if (effectiveType(state)==='landing_page' && s.pages.length!==1) issues.structure.pages='anchors';
  for (const field of ['pages','sections']) {
    if (required[field].some(id=>!s[field].includes(id))) issues.structure[field]='required';
  }
  if (s.pages.includes('custom_page') && !s.customPage.trim()) issues.structure.customPage='required';
  if (f.selected.includes('multilingual') && languages(f.languageText).length<2) issues.features.languageText='two';
  if (f.selected.includes('blog') && !hasArticles(s)) issues.features.selected='blogRule';
  if (f.selected.some(id=>dependencies(id).some(dep=>!f.selected.includes(dep)))) issues.features.selected='needs';
  if (!hex.test(d.primaryColor)) issues.design.primaryColor='invalidColor';
  // Keep oversized pasted drafts editable. Inactive fields never block progression.
  for (const [key,max] of Object.entries(limits)) {
    const step=['business','structure','features','design'].find(id=>Object.hasOwn(state[id],key));
    if (state[step][key].length<=max || key==='primaryColor' ||
        (key==='customIndustry' && b.industry!=='other') ||
        (key==='customPage' && !s.pages.includes('custom_page')) ||
        (key==='customRequirements' && s.type!=='custom') ||
        (key==='languageText' && !f.selected.includes('multilingual')) ||
        (key==='cmsNeeds' && !f.selected.includes('cms'))) continue;
    issues[step][key]='max'+max;
  }
  return issues;
}

// Operate exclusively on a detached draft. Related changes share one confirmation.
export function plan(state, field, value, draft=false) {
  const owner = ['business','structure','features','design'].find(k=>Object.hasOwn(state[k],field));
  if (!owner || typeof value!=='string') throw new TypeError('Invalid action');
  const slice = state[owner];
  const before = effectiveType(state);
  const sources = state.provenance.sources;
  const effects = [];
  if (Object.hasOwn(limits,field)) {
    if (!draft && value.length>limits[field]) throw new RangeError(field);
    if ((field==='customIndustry' && state.business.industry!=='other') ||
        (field==='customPage' && !state.structure.pages.includes('custom_page')) ||
        (field==='customRequirements' && state.structure.type!=='custom') ||
        (field==='languageText' && !state.features.selected.includes('multilingual')) ||
        (field==='cmsNeeds' && !state.features.selected.includes('cms'))) throw new Error('Inactive field');
    slice[field]=value;
    sources[field]='user_selected';
    return effects;
  }
  if (!Object.hasOwn(options[field],value)) throw new RangeError('Unknown ID');
  const {structure:s, features:f, business:b} = state;
  function change(key,id,add,source,explain=true) {
    const target = key==='selected' ? f : key==='additionalObjectives' ? b : s;
    if (target[key].includes(id)===add) return;
    if (add) target[key].push(id);
    else target[key]=target[key].filter(x=>x!==id);
    sources[key+'.'+id]=source;
    if (explain) effects.push({key,id,add});
  }
  if (Array.isArray(slice[field])) {
    const add=!slice[field].includes(value);
    if (required[field]?.includes(value) ||
        (field==='pages' && before==='landing_page') ||
        (field==='additionalObjectives' && value===b.primaryObjective)) throw new Error('Incompatible selection');
    change(field,value,add,add?'user_selected':'user_removed',false);
    if (field==='selected') {
      if (add) {
        for (const id of dependencies(value)) change(field,id,true,'dependency');
        if (value==='blog' && !hasArticles(s)) change('sections','latest_articles',true,'dependency');
      } else {
        for (const id of f.selected) {
          if (dependencies(id).includes(value)) change(field,id,false,'user_removed');
        }
      }
    }
  } else {
    slice[field]=value;
    sources[field]='user_selected';
    if (field==='primaryObjective') change('additionalObjectives',value,false,'user_removed');
  }
  const type=effectiveType(state);
  if (type!==before) {
    for (const key of ['pages','sections']) {
      const next=preset(state,type,key);
      for (const id of s[key]) {
        const source=sources[key+'.'+id];
        const forced=type==='landing_page' && key==='pages' && id!=='home';
        if (key==='sections' && id==='latest_articles' && f.selected.includes('blog') && !s.pages.includes('blog')) continue;
        if (forced || (source==='recommended' && !next.includes(id))) {
          change(key,id,false,forced?'user_removed':'default');
        }
      }
      for (const id of next) change(key,id,true,'recommended',false);
    }
  }
  if (!hasArticles(s) && f.selected.includes('blog')) {
    if (before!==type) change('sections','latest_articles',true,'dependency');
    else change('selected','blog',false,'user_removed');
  }
  // Canonical display order independent of click sequence.
  for (const key of ['pages','sections','selected','additionalObjectives']) {
    const target=key==='selected'?f:key==='additionalObjectives'?b:s;
    const order=key==='sections'
      ? [...new Set(['hero',...defaults[type]?.[1] || [],...Object.keys(options.sections)])]
      : Object.keys(options[key]);
    target[key]=order.filter(id=>target[key].includes(id));
  }
  return effects;
}
