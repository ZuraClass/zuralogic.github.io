import assert from 'node:assert/strict';
import { createStore, snapshot } from '../assets/js/website-studio/store.js';
import { foreground, dependencies, validate } from '../assets/js/website-studio/rules.js';
import { suggestedType, suggestions } from '../assets/js/website-studio/recommendations.js';
import * as registry from '../assets/js/website-studio/registry.js';

function test(name, fn) {
  fn();
  console.log('PASS',name);
}
const make=()=>createStore('id');
const apply=(s,key,value)=>s.change(key,value)?.confirm();
function profile(s) {
  s.change('industry','corporate');
  s.change('primaryObjective','credibility');
  s.update('next');
}
test('Registry coverage, bilingual parity and dependency integrity',()=>{
  for(const [field,total] of Object.entries({industry:11, primaryObjective:8,type:9,navigation:4,
    pages:19,sections:20,selected:28,style:6,theme:2,groups:7})) {
    assert.equal(Object.keys(registry[field]).length,total);
    for (const item of Object.values(registry[field])) assert(item.label.en && item.label.id);
  }
  for(const id of Object.keys(registry.selected)) {
    assert(registry.groups[registry.selected[id].group]);
    dependencies(id);
  }
  assert.throws(()=>dependencies('a',{a:{requires:['b']},b:{requires:['a']}}),/cycle/);
  assert.throws(()=>dependencies('x'));
});
test('All industries and objective transitions respect intent',()=>{
  const s=make();
  for (const id of Object.keys(registry.industry)) {
    s.change('industry',id);
    for(const key of Object.keys(suggestions(s.current))) {
      const [field,value]=key.split('.');
      assert(registry.options[field][value]);
    }
  }
  for (const id of Object.keys(registry.primaryObjective)) {
    s.change('primaryObjective',id);
    assert(registry.type[suggestedType(s.current)]);
  }
  s.change('type','portfolio');
  s.change('industry','retail');
  s.change('primaryObjective','online_sales');
  assert.equal(suggestedType(s.current),'ecommerce');
  assert.equal(s.current.structure.type,'portfolio');
  s.change('additionalObjectives','reservation');
  const proposal=s.change('primaryObjective','reservation');
  assert.equal(s.current.business.primaryObjective,'online_sales');
  proposal.confirm();
  assert.deepEqual(s.current.business.additionalObjectives,[]);
});
test('BR01–05 all types and layouts preserve required items, fixed order and uniqueness',()=>{
  for(const type of Object.keys(registry.type)) {
    const s=make();
    profile(s);
    s.change('type',type);
    for (const id of Object.keys(registry.navigation)) s.change('navigation',id);
    const {pages,sections}=s.current.structure;
    assert(pages.includes('home'));
    assert.equal(sections.at(0),'hero');
    assert.equal(sections.at(-1),'footer');
    assert.equal(new Set(sections).size,sections.length);
    assert.equal(new Set(pages).size,pages.length);
    assert.throws(()=>s.change('pages','home'));
    assert.throws(()=>s.change('sections','hero'));
    assert.throws(()=>s.change('sections','footer'));
    if (type==='landing_page') {
      assert.deepEqual(pages,['home']);
      assert.throws(()=>s.change('pages','about'));
      assert.equal(snapshot(s.current).structure.navigationTarget,'sections');
    }
  }
});
test('BR06–07 manual choices and recommendation removals survive revisions',()=>{
  const s=make();
  profile(s);
  s.change('type','company_profile');
  assert.equal(s.current.provenance.sources['pages.about'],'recommended');
  s.change('pages','about');
  s.change('pages','gallery');
  s.change('industry','hospitality');
  s.change('selected','booking_form');
  s.change('selected','booking_form');
  assert(!suggestions(s.current)['selected.booking_form']);
  assert.equal(s.current.provenance.sources['pages.about'],'user_removed');
  apply(s,'type','portfolio');
  assert(!s.current.structure.pages.includes('about'));
  assert(s.current.structure.pages.includes('gallery'));
  const prev=s.current;
  const proposed=s.change('type','landing_page');
  assert(proposed.effects.some(e=>e.id==='gallery'&&!e.add));
  assert.equal(prev,s.current);
  assert.equal(s.current.provenance.sources['pages.gallery'],'user_selected');
  proposed.confirm();
  assert.deepEqual(s.current.structure.pages,['home']);
  assert.throws(()=>proposed.confirm(),/Stale/);
});
test('Help Me Choose follows objective changes atomically',()=>{
  const s=make();
  profile(s);
  s.change('type','undecided');
  s.change('pages','team');
  const previous=s.current;
  const change=s.change('primaryObjective','lead_generation');
  assert.equal(s.current,previous);
  change.confirm();
  assert.equal(snapshot(s.current).structure.effectiveType,'landing_page');
  assert.deepEqual(s.current.structure.pages,['home']);
});
test('BR08–09 transitive prerequisites, conflicts and reverse removals',()=>{
  for (const [id,feature] of Object.entries(registry.selected)) {
    const s=make();
    apply(s,'selected',id);
    for(const dep of feature.requires) assert(s.current.features.selected.includes(dep));
    assert.equal(new Set(s.current.features.selected).size,s.current.features.selected.length);
  }
  const s=make();
  const add=s.change('selected','payment_gateway');
  assert.deepEqual(add.effects.map(e=>e.id),['product_catalog','cart','checkout']);
  assert.deepEqual(s.current.features.selected,[]);
  add.confirm();
  assert.equal(s.current.provenance.sources['selected.checkout'],'dependency');
  s.change('selected','product_search');
  s.change('selected','category_filter');
  const prev=s.current;
  const remove=s.change('selected','product_catalog');
  assert.equal(remove.effects.length,5);
  assert.equal(s.current,prev);
  remove.confirm();
  assert.deepEqual(s.current.features.selected,[]);
  apply(s,'selected','calendar');
  apply(s,'selected','availability');
  assert.equal(s.change('selected','booking_form').effects.length,2);
});
test('Blog compatibility and multilingual validity',()=>{
  const s=make();
  profile(s);
  s.change('type','content');
  s.change('selected','blog');
  s.change('pages','blog');
  const removal=s.change('sections','latest_articles');
  assert.equal(removal.effects[0].id,'blog');
  removal.confirm();
  apply(s,'type','landing_page');
  apply(s,'selected','blog');
  assert(s.current.structure.sections.includes('latest_articles'));
  assert.deepEqual(s.current.structure.pages,['home']);
  s.update('next');
  s.change('selected','multilingual');
  s.change('languageText','English, english');
  s.update('next');
  assert.equal(s.current.ui.step,'features');
  s.change('languageText','English, Indonesia, English');
  s.update('next');
  assert.deepEqual(snapshot(s.current).features.languages,['English','Indonesia']);
  assert.equal(s.current.ui.step,'design');
});
test('BR10/12/14 read-only snapshots, validation, localization and reset',()=>{
  const s=make();
  assert.throws(()=>s.current.business.name='uncontrolled');
  assert.throws(()=>s.current.structure.pages.push('invalid'));
  for(const [key,val] of [['name',1],['industry','bad'],['industry','__proto__'],['type',{}],
    ['name','a'.repeat(81)],['customPage','x'],['selected','constructor'],['step','review']]) {
    assert.throws(()=>s.change(key,val));
  }
  s.update('next');
  assert.equal(s.current.ui.step,'business');
  s.change('name','🌱'.repeat(40));
  profile(s);
  s.change('type','custom');
  s.change('customRequirements','<script>');
  s.change('pages','custom_page');
  s.update('next');
  assert.equal(s.current.ui.step,'structure');
  s.change('customPage','Special');
  s.update('next');
  s.change('selected','cms');
  s.change('cmsNeeds','Articles');
  s.update('next');
  s.change('primaryColor','bad');
  s.update('next');
  assert(!s.current.validation.ready);
  const prev=s.current;
  s.update('locale','en');
  for(const key of ['business','structure','features','design','provenance','validation']) assert.deepEqual(s.current[key],prev[key]);
  s.change('primaryColor','#ffffff');
  s.update('next');
  assert.equal(s.current.ui.step,'review');
  const data=snapshot(s.current);
  assert(data.validation.ready);
  assert.equal(data.design.foreground,'#000000');
  assert.equal(data.structure.customPage,'Special');
  assert.equal(data.features.cmsNeeds,'Articles');
  assert.throws(()=>data.business.industry='changed');
  s.update('reset');
  assert.equal(s.current.ui.locale,'en');
  assert(!s.current.provenance.dirty);
  assert(validate(s.current).business.industry);
});
test('Dirty detection across all configuration slices without a name',()=>{
  for (const [key,val] of Object.entries({industry:'fnb',primaryObjective:'reservation',navigation:'mega',
    type:'booking',selected:'whatsapp',sections:'map',pages:'team',style:'natural',theme:'dark',primaryColor:'#abcdef'})) {
    const s=make();
    s.change(key,val);
    assert(s.current.provenance.dirty,key);
  }
});
test('TC11–12 HEX allowlist and WCAG foreground across the RGB cube',()=>{
  assert.equal(foreground('#123'),null);
  for(let r=0;r<256;r+=17) for(let g=0;g<256;g+=17) for(let b=0;b<256;b+=17) {
    const rgb=[r,g,b];
    const color='#'+rgb.map(x=>x.toString(16).padStart(2,'0')).join('');
    const lum=rgb.reduce((sum,x,i)=>sum+[.2126,.7152,.0722][i]*(x<=10?x/3294.6:((x/255+.055)/1.055)**2.4),0);
    assert((foreground(color)==='#000000'?(lum+.05)/.05:1.05/(lum+.05))>=4.5);
  }
});
