import assert from 'node:assert/strict';
import {message,purposes} from '../assets/js/help/handover.js';
import {families,journeys} from '../assets/js/help/config.js';
import {outcomes} from '../assets/js/help/copy.js';
import {destination,personalized} from '../assets/js/website-studio/whatsapp.js';

assert.deepEqual(Object.keys(purposes),Object.keys(journeys));
let n=0;
function check(name,value){
  assert.ok(value,name);
  console.log('PASS',++n,name);
}
function roundtrip(text){
  const url=new URL(personalized(text));
  return url.origin+url.pathname===destination().href &&
    url.searchParams.get('text')===text && [...url.searchParams].length===1 && !url.hash;
}
for(const en of [false,true]){
  const lang=en?'en':'id';
  for(const intent of Object.keys(journeys)){
    const base=message(intent,null,en,false);
    check(lang+' '+intent,roundtrip(base)&&base.includes(purposes[intent][Number(en)]));
  }
  const plain=message('solution',null,en,false);
  for(const key of families){
    const contextual=message('solution',key,en,true);
    check(lang+' '+key+' optional label',roundtrip(contextual)&&contextual.startsWith(plain)&&
      contextual.endsWith(outcomes[key][Number(en)]));
    check(lang+' '+key+' remove',message('solution',key,en,false)===plain);
  }
  for(const key of ['neutral','conflict','budget','outside','error','<img>','__proto__',undefined]){
    check(lang+' omit '+key,message('solution',key,en,true)===plain);
  }
}
for(const value of [null,'','http://wa.me/12345678','javascript:void(0)','https://wa.me.example.org/','https://wa.me/12345678',destination().href+'?text=x']){
  assert.throws(()=>destination(value));
  check('invalid or absent destination rejected '+value,true);
}
check('reserved and multilingual text',roundtrip('É & résumé + #? / こんにちは 🚀'));
check('empty',personalized('')===null);
check('oversize',personalized('a'.repeat(2001))===null);
