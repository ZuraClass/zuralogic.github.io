import {version, families, weights, limits, options, journeys, matrix} from './config.js';

const own = (obj,key) => typeof key==='string' && Object.hasOwn(obj,key);
const list = x => Array.isArray(x) ? x : [x];
const optional = id => ['readiness','urgency'].includes(id);

export function valid(id, value) {
  if (!own(options,id)) return false;
  if (value==='skip') return optional(id);
  const values=list(value);
  return (!Array.isArray(value)||id==='pain') && values.length>0 && values.length<=2 &&
    new Set(values).size===values.length && values.every(x=>options[id].includes(x)) &&
    !(values.length>1 && values.some(x=>['other','unsure'].includes(x)));
}

export function path(intent, a={}) {
  if (!own(journeys,intent)) throw Error('intent');
  const route=journeys[intent];
  const stop=route.findIndex(k=>['outside','other','limited'].includes(a[k]) ||
    (k==='pain' && list(a[k]).includes('other')));
  if (stop>=0) return route.slice(0,stop+1);
  if (a.pain && a.objective && (list(a.pain).includes('unsure')||a.objective==='unsure'))
    return route.slice(0,2);
  if (a.maturity && typeof eligibility({...a,readiness:undefined})==='string') return route.slice(0,3);
  if (a.objective==='ready') return route.filter(k=>k!=='urgency');
  return [...route];
}

export function update(intent, answers, key, value) {
  if (!path(intent,answers).includes(key)||!valid(key,value)) throw Error('answer');
  const next={...answers,[key]:Array.isArray(value)?[...value].sort():value};
  return Object.fromEntries(path(intent,next).filter(k=>own(next,k)).map(k=>[k,next[k]]));
}

// Every pain contributes once within the same fixed dimension weight.
export function score(family,a) {
  const i=families.indexOf(family);
  if(i<0) throw Error('family');
  let sum=0, total=0;
  const fit={};
  for(const [key,weight] of Object.entries(weights)){
    if(!own(a,key)) continue;
    if(!valid(key,a[key])) throw Error('answer');
    const choices=list(a[key]);
    if(!choices.every(id=>own(matrix,id))) continue;
    fit[key]=choices.reduce((n,x)=>n+matrix[x][i],0)/choices.length;
    total+=weight;
    sum+=fit[key]*weight;
  }
  return {family,fit,total,points:total ? 50*sum/total : 0};
}

export function eligibility(a) {
  const needs=list(a.pain), goal=a.objective;
  if(goal==='outside'||needs.includes('other')) return 'outside';
  if(a.readiness==='limited') return 'budget';
  if(!goal||goal==='unsure'||!a.pain||needs.includes('unsure')||!a.maturity||a.maturity==='unsure') return 'neutral';
  if(goal==='improve'||goal==='presence'){
    if(needs.some(n=>!['invisible','slow_site'].includes(n))) return 'conflict';
    if(goal==='improve' && a.maturity!=='existing_site') return 'conflict';
    if(goal==='presence' && (a.maturity!=='offline'||needs.includes('slow_site'))) return 'conflict';
    if(a.readiness==='ready_made') return 'budget';
    return [goal==='presence'?'DEV':'RED'];
  }
  if(goal==='ready'){
    if(a.readiness==='custom'||needs.some(n=>!['cashier','store'].includes(n))) return 'conflict';
    return ['PROD'];
  }
  if(needs.some(n=>!['fragmented','repetitive'].includes(n))) return 'conflict';
  if(a.readiness==='ready_made') return 'budget';
  const allowed=[];
  if(needs.includes('fragmented')||goal==='integrate') allowed.push('SYS');
  if(needs.includes('repetitive')||goal==='save_time') allowed.push('AUT');
  return allowed;
}

export function rank(rows) {
  return [...rows].sort((a,b)=>b.points-a.points ||
    b.fit.pain-a.fit.pain || b.fit.objective-a.fit.objective ||
    b.fit.maturity-a.fit.maturity || families.indexOf(a.family)-families.indexOf(b.family));
}
export function select(rows) {
  const [first,...rest]=rank(rows);
  if(!first || first.points<limits.primary || (rest.length && first.points-rest[0].points<limits.ambiguous)) return {kind:'neutral'};
  return {kind:first.family,alternatives:rest.filter(x=>x.points>=limits.alternative &&
    first.points-x.points<=limits.gap).slice(0,2).map(x=>x.family)};
}
export function resolve(intent,a={}) {
  if(!a||Object.getPrototypeOf(a)!==Object.prototype||!own(journeys,intent)) return {kind:'error'};
  const keys=path(intent,a);
  if(Object.keys(a).some(k=>!keys.includes(k)||!valid(k,a[k]))) return {kind:'error'};
  if(keys.some(k=>!optional(k)&&!own(a,k))) return {kind:'neutral'};
  if(intent==='support') return {kind:'support',reasons:[a.topic]};
  if(intent==='learn') return {kind:a.learning};
  if(intent==='talk'||intent==='products') return {kind:intent};
  const allowed=eligibility(a);
  if(typeof allowed==='string') return {kind:allowed};
  const rows=allowed.map(f=>score(f,a)).filter(x=>x.total>=limits.minimum &&
    (x.fit.objective===2 || list(a.pain).some(key=>matrix[key][families.indexOf(x.family)]===2)));
  // Readiness and deadlines may temper confidence but cannot promote a weak core fit.
  const core=select(rows.map(x=>score(x.family,{pain:a.pain,objective:a.objective,maturity:a.maturity})));
  const result=select(rows);
  if(core.kind==='neutral'||core.kind!==result.kind) return {kind:'neutral'};
  return {...result,reasons:[a.objective,...list(a.pain)]};
}

export function summary(intent,answers) {
  const result=resolve(intent,answers);
  if(result.kind==='error') return null;
  return {version,intent,answers:structuredClone(answers),result};
}
