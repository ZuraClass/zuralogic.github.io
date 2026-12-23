import assert from 'node:assert/strict';
import {createAnalytics} from '../assets/js/website-studio/analytics.js';
import {choices,issuesFor,serialize} from '../assets/js/website-studio/brief.js';
import {createStore,snapshot} from '../assets/js/website-studio/store.js';
import {messages} from '../assets/js/website-studio/i18n.js';
import {type,steps,pages,selected} from '../assets/js/website-studio/registry.js';

const events=[];
const settings={enabled:false,consent:()=>true,sink:e=>events.push(e)};
const emit=createAnalytics(settings);
emit('view','id');
settings.enabled=true;
for (const value of [false,null,'true',1,Promise.resolve(true)]) {
  settings.consent=()=>value;
  emit('view','id');
}
settings.consent=()=>{throw Error('Marker');};
emit('view','id');
settings.consent=()=>true;
assert.equal(events.length,0);
console.log('PASS disabled, missing, throwing and nonboolean consent');
for (const id of Object.keys(type)) emit('type_select','en',{website_type:id});
steps.forEach((step_id,i)=>emit('step_view','id',{step_id,step_number:i+1}));
emit('complete','en',{page_count:Object.keys(pages).length,feature_count:Object.keys(selected).length});
const count=events.length;
assert.equal(count,Object.keys(type).length+steps.length+1);
assert(events.every(Object.isFrozen));
for (const [name,fields] of [
 ['constructor',{}],['email_click',{}],['whatsapp_click',{cta_location:'https://wa.me/Marker'}],
 ['device_select',{device_mode:'Marker'}],['error',{error_code:'Marker'}],['error',{error_code:'clipboard',notes:'Marker'}],
 ['complete',{page_count:0,feature_count:1}],['complete',{page_count:19,feature_count:29}],
 ['complete',{page_count:1.5,feature_count:1}],['step_view',{step_number:5,step_id:'business'}],
 ['type_select',{website_type:'__proto__'}],['start',{contactName:'Marker'}],['view',{language:'id'}]
]) emit(name,'id',fields);
emit('view','Marker');
assert.equal(events.length,count);
assert(!JSON.stringify(events).includes('Marker'));
for(const sink of [null,()=>{throw Error('Marker');},()=>Promise.reject(Error('Marker'))]){
  createAnalytics({...settings,sink})('view','id');
}
await new Promise(resolve=>setTimeout(resolve,10));
console.log('PASS event schema, identifiers, bounds, extra fields, failures and promise rejection');
for(const locale of ['id','en']){
  const s=createStore(locale);
  for(const [k,v] of Object.entries({industry:'retail',primaryObjective:'online_sales',type:'ecommerce',contactName:'Demo',name:'Example'})) s.change(k,v)?.confirm();
  for(let i=0;i<4;i++)s.update('next');
  for (const [key,ids] of Object.entries(choices)) {
    assert.equal(s.current.brief[key],'undecided');
    assert.throws(()=>s.change(key,'Marker'));
    const invalid=structuredClone(snapshot(s.current));
    invalid.brief[key]='Marker';
    assert(issuesFor(invalid)[key]);
    assert.equal(serialize(invalid),'');
    for(const id of ids){
      s.change(key,id);
      assert(serialize(snapshot(s.current)).includes(messages[locale][key]+': '+messages[locale][id]));
    }
  }
  console.log('PASS',locale,'all qualification IDs, invalid rejection and localized serialization');
}
