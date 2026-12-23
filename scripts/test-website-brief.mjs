import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createStore,snapshot } from '../assets/js/website-studio/store.js';
import { budgets,serialize,issuesFor } from '../assets/js/website-studio/brief.js';
import { messages } from '../assets/js/website-studio/i18n.js';
import { destination,personalized } from '../assets/js/website-studio/whatsapp.js';

const base='https://wa.me/6282177755114';
assert.equal(destination().href,base);
for (const path of ['services/website-development/index.html','en/services/website-development/index.html','assets/js/home/main.js']) {
  const links=readFileSync(path,'utf8').match(/https:\/\/wa\.me\/\d+/g);
  assert(links?.length && links.every(x=>x===base),path);
  console.log('PASS destination',path,links.length);
}
for (const bad of [base.replace('https','http'),base.replace('wa.me','user@wa.me'),base.replace('wa.me','wa.me:443'),
  base.replace('wa.me','wa.me:80'),base.replace('wa.me','wa.me.example'),base.replace('/62','/+62'),
  base+'0',base+'/',base+'?redirect=example.com',base+'#a',base+'%2F',base+'/../6282177755114',' '+base]) {
  assert.throws(()=>destination(bad));
}
const n=2000-base.length-'?text='.length;
assert.equal(personalized('a'.repeat(n)).length,2000);
assert.equal(personalized('a'.repeat(n+1)),null);
assert.equal(personalized('🌱'.repeat(200)),null);
assert.equal(personalized('\ud800'),null);
const sample='Kopi & tè 100% + A\nEnglish 🇮🇩 東京 <img src=x> https://example.org/?x=%25&y=+';
assert.equal(new URL(personalized(sample)).searchParams.get('text'),sample);
console.log('PASS destination rejection, exact encoded boundary, Unicode round trip');
for (const locale of ['id','en']) {
  const s=createStore(locale);
  const set=(key,value)=>s.change(key,value)?.confirm();
  const brief=()=>serialize(snapshot(s.current));
  const issues=()=>issuesFor(s.current);
  assert.equal(brief(),'');
  set('notes','draft');
  assert(s.current.provenance.dirty);
  set('notes','');
  assert(!s.current.provenance.dirty);
  set('industry','other');
  set('customIndustry','Studio A');
  set('primaryObjective','online_sales');
  set('additionalObjectives','reservation');
  s.update('next');
  set('type','undecided');
  s.update('next');
  set('selected','multilingual');
  set('languageText','Indonesia, English, english');
  set('selected','cms');
  set('cmsNeeds','Journal');
  s.update('next');
  s.update('next');
  assert(s.current.validation.ready);
  assert.equal(brief(),'');
  for (const key of ['name','contactName']) {
    set(key,' ');
    assert.equal(issues()[key],'required');
    set(key,'a'.repeat(80));
    assert(!issues()[key]);
    s.change(key,'x'.repeat(81),true);
    assert.equal(issues()[key],'max80');
    assert(!brief());
    set(key,key==='name'?'Studio Aruna':'Dina Demo');
  }
  for (const key of ['existingWebsite','referenceWebsite']) {
    for (const bad of ['data:text/plain,a','file:///etc','javascript:alert(1)','//example.org','https:///x',
      'https://a@b','https://@a','https://a b','https://a\\b','https://a:70000','http://.']) {
      set(key,bad);
      assert.equal(issues()[key],'unsafe',bad);
      assert(!brief());
    }
    set(key,'http://example.org/'.padEnd(300,'a'));
    assert(!issues()[key]);
    set(key,'https://example.org/'.padEnd(301,'a'));
    assert.equal(issues()[key],'max300');
    set(key,'');
  }
  set('notes','x'.repeat(500));
  assert(brief().includes('x'.repeat(500)));
  set('notes','x'.repeat(501));
  assert(!brief());
  set('notes',sample);
  assert.equal(s.current.brief.budget,'undecided');
  assert.deepEqual(budgets,['undecided','under_3m','3m_5m','5m_10m','10m_25m','above_25m','custom']);
  assert.throws(()=>set('budget','unapproved'));
  for (const id of budgets) {
    set('budget',id);
    if (id==='custom') set('customBudget','SGD 800');
    assert(brief().includes(id==='custom'?'SGD 800':messages[locale][id]));
  }
  set('budget','10m_25m');
  assert.equal(snapshot(s.current).brief.customBudget,undefined);
  assert(!brief().includes('SGD'));
  assert(!snapshot(s.current,true).brief);
  assert(Object.isFrozen(snapshot(s.current).brief));
  const message=brief();
  for (const part of [sample,'Journal','Indonesia, English','Studio A',messages[locale].effectiveType,
    messages[locale].additionalObjectives,messages[locale].requested]) assert(message.includes(part),part);
  assert(!/undefined|provenance|user_selected|schemaVersion/.test(message));
  assert.equal(message,brief());
  set('selected','cms');
  assert(!brief().includes('Journal'));
  s.update('reset');
  assert(!s.current.provenance.dirty && !s.current.brief.notes && !s.current.business.name);
  console.log('PASS',locale,'names, URLs, notes, budget, normalized rows, omissions, purity, dirty, reset');
}
const draft=createStore('en');
const set=(key,value)=>draft.change(key,value,true)?.confirm();
set('industry','other');
set('customIndustry','q'.repeat(81));
assert.equal(draft.current.validation.issues.business.customIndustry,'max80');
set('industry','retail');
set('primaryObjective','online_sales');
draft.update('next');
set('type','custom');
set('customRequirements','Custom UI');
set('pages','custom_page');
set('customPage','Archive');
draft.update('next');
draft.update('next');
draft.update('next');
set('name','Studio Aruna');
set('contactName','Dina Demo');
for (const step of ['business','structure','features','design']) {
  draft.update('edit',step);
  assert.equal(draft.current.ui.step,step);
  for(let i=0;i<4 && draft.current.ui.step!=='review';i++) draft.update('next');
  const message=serialize(snapshot(draft.current));
  assert(message.includes('Archive') && message.includes('Custom UI') && !message.includes('qqqq'));
}
console.log('PASS four edit paths, inactive draft exclusion, custom requirements and page');
