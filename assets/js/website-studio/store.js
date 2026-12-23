import { defaults, budgets, choices, issuesFor } from './brief.js';
import { steps, colors } from './registry.js';
import { plan, validate, languages, foreground } from './rules.js';
import { effectiveType } from './recommendations.js';

function freeze(value) {
  if (value && typeof value==='object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}
function initial(locale) {
  return {
    schemaVersion:'1.0',
    business:{name:'',industry:'',customIndustry:'',primaryObjective:'',additionalObjectives:[]},
    structure:{type:'',customRequirements:'',navigation:'simple',pages:['home'],customPage:'',sections:['hero','footer']},
    features:{selected:[],languageText:'',cmsNeeds:''},
    design:{style:'corporate',primaryColor:colors[0],theme:'light'},
    brief:{...defaults},
    ui:{locale,step:'business',mode:'configure',attempted:[],visited:['business']},
    provenance:{dirty:false,sources:{'pages.home':'default','sections.hero':'default','sections.footer':'default',
      navigation:'default',style:'default',primaryColor:'default',theme:'default'}}
  };
}
const valid = issues => !Object.keys(issues).length;
function finish(state) {
  const issues=validate(state);
  issues.review=issuesFor(state);
  const complete=steps.slice(0,4).filter(k=>state.ui.visited.includes(k) && valid(issues[k]));
  state.validation={issues,complete,ready:complete.length===4};
  return freeze(state);
}

// Snapshot excludes inactive text retained in memory for reversible editing.
export function snapshot(state,previewOnly=false) {
  const data=structuredClone(state);
  const {business:b,structure:s,features:f,design:d}=data;
  if (previewOnly) {
    delete data.brief;
    delete data.validation.issues.review;
  } else if (data.brief.budget!=='custom') delete data.brief.customBudget;
  if (b.industry!=='other') delete b.customIndustry;
  if (s.type!=='custom') delete s.customRequirements;
  if (!s.pages.includes('custom_page')) delete s.customPage;
  s.effectiveType=effectiveType(state);
  s.navigationTarget=s.effectiveType==='landing_page'?'sections':'pages';
  f.languages=f.selected.includes('multilingual')?languages(f.languageText):[];
  delete f.languageText;
  if (!f.selected.includes('cms')) delete f.cmsNeeds;
  d.foreground=foreground(d.primaryColor);
  d.primaryColor=d.foreground?d.primaryColor.toUpperCase():null;
  return freeze(data);
}

export function createStore(locale) {
  let current=finish(initial(locale));
  const baseline=JSON.stringify([current.business,current.structure,current.features,current.design,current.brief]);
  const commit = next => { current=finish(next); };
  return {
    get current() { return current; },
    change(field,value,draft=false) {
      const previous=current;
      const next=structuredClone(current);
      let effects=[];
      if (Object.hasOwn(defaults,field)) {
        const allowed=field==='budget'?budgets:choices[field];
        if (typeof value!=='string' || (allowed && !allowed.includes(value))) throw new RangeError(field);
        next.brief[field]=value;
      } else effects=plan(next,field,value,draft);
      next.provenance.dirty=JSON.stringify([next.business,next.structure,next.features,next.design,next.brief])!==baseline ||
        Object.values(next.provenance.sources).includes('user_removed');
      if (!effects.length) return commit(next);
      return {effects,confirm(){
        if (previous!==current) throw new Error('Stale change');
        commit(next);
      }};
    },
    update(action,value) {
      if (action==='reset') return commit(initial(current.ui.locale));
      const next=structuredClone(current);
      const ui=next.ui;
      if (action==='locale' && ['id','en'].includes(value)) ui.locale=value;
      else if (action==='mode' && ['configure','preview'].includes(value)) ui.mode=value;
      else if (action==='edit' && ui.step==='review' && steps.slice(0,4).includes(value)) {
        ui.step=value;
        ui.mode='configure';
      } else if (action==='next' || action==='back') {
        const index=steps.indexOf(ui.step);
        const target=steps[index+(action==='next'?1:-1)];
        if (!target) return;
        if (action==='next' && !valid(current.validation.issues[ui.step])) {
          if (!ui.attempted.includes(ui.step)) ui.attempted.push(ui.step);
        } else {
          ui.step=target;
          if (!ui.visited.includes(target)) ui.visited.push(target);
          ui.mode='configure';
        }
      } else throw new RangeError('Unknown UI action');
      commit(next);
    }
  };
}
