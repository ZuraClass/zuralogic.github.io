import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {adapter,origin} from './support-contract.mjs';
let clock=1000000;
const make=()=>adapter({mode:'simulation',now:()=>clock});
const base={version:1,key:randomUUID(),locale:'id',category:'technical',email:'lab@example.invalid',message:'Simulasi',ack:true};
const call=(a,x,opts={})=>a.handle({method:'POST',source:origin,type:'application/json',path:'/request',raw:Buffer.from(JSON.stringify(x)),...opts});
const ticket=a=>call(a,{action:'support'},{path:'/challenge'}).body.challenge;
const send=(a,x={},opts)=>call(a,{...base,challenge:ticket(a),...x},opts);
let count=0;
function check(label,out,status,code){
  assert.equal(out.status,status,label);
  assert.equal(out.body.code,code,label);
  if(status>=400)assert.equal(out.body.id,undefined);
  console.log('PASS',++count,label,status,code);
}
for(const [name,fields] of [
 ['Indonesian',{}],['English',{locale:'en'}],['Unicode',{message:'Héllo 世界 🌎\nPanduan'}],
 ['2000 chars',{message:'X'.repeat(2000)}],['240 context',{context:'x'.repeat(240)}],
 ['formula retained as inert JSON',{message:'=1+2'}],['no URL sink',{message:'javascript:void(0)'}],
 ['254 email',{email:'a'.repeat(242)+'@example.org'}]
]){
 const a=make(),r=send(a,fields);
 check(name,r,201,'accepted');
 assert.equal(a.count(),1);
 assert.equal(r.body.notification,'disabled');
 assert.equal(r.body.key,base.key);
 assert.equal(r.body.received,new Date(clock).toISOString());
 assert.ok(!JSON.stringify(r.body).includes(base.email));
}
for(const [name,x] of [
 ['missing email',{email:undefined}],['email format',{email:'bad'}],['email header',{email:'test@example.invalid\r\nBCC:x'}],
 ['oversize email',{email:'a'.repeat(243)+'@example.org'}],['category',{category:'other'}],['locale',{locale:'fr'}],
 ['too long',{message:'x'.repeat(2001)}],['oversize context',{context:'x'.repeat(241)}],['blank',{message:' \n '}],
 ['wrong field type',{message:[]}],['context object',{context:{}}],['html',{message:'<b>hi</b>'}],['script',{message:'<script>x</script>'}],
 ['zero byte',{message:'a\0b'}],['lone surrogate',{message:'\ud800'}],['unknown field',{admin:true}],['fake status',{status:'accepted'}],
 ['time override',{received:1}],['key',{key:'bad'}],['key array',{key:[base.key]}],['ack',{ack:false}],['ack type',{ack:1}],
 ['unsupported version',{version:2}],['no message',{message:undefined}],['context markup',{context:'<x>'}]
])check(name,send(make(),x),422,'invalid');
for(const [label,opt,status,code] of [
 ['missing origin',{source:null},403,'origin'],['wrong origin',{source:'https://example.invalid'},403,'origin'],
 ['GET',{method:'GET'},405,'method'],['OPTIONS',{method:'OPTIONS'},405,'method'],['plain text',{type:'text/plain'},415,'type'],
 ['large body',{raw:Buffer.alloc(12289)},413,'limit'],['bad json',{raw:Buffer.from('{')},400,'invalid'],
 ['invalid UTF8',{raw:Buffer.from([255])},400,'invalid'],['path',{path:'/other'},404,'path']
])check(label,send(make(),{},opt),status,code);
check('missing config',call(adapter(),base),503,'disabled');
check('live mode refused',call(adapter({mode:'live'}),base),503,'disabled');
check('invalid action',call(make(),{action:'review'},{path:'/challenge'}),400,'invalid');
check('missing token',call(make(),base),403,'challenge');
check('invalid token',send(make(),{challenge:'unknown'}),403,'challenge');
check('verification outage',send(adapter({mode:'simulation',available:()=>false})),503,'unavailable');
const expired=make(),challenge=ticket(expired);
clock+=120000;
check('expired',call(expired,{...base,challenge}),403,'challenge');
const db=make(),body={...base,challenge:ticket(db)};
const first=call(db,body);
check('replay',call(db,body),403,'challenge');
const repeat=send(db);
check('retry new token',repeat,200,'duplicate');
assert.deepEqual(repeat.body.id,first.body.id);
check('different message',send(db,{message:'edit'}),409,'conflict');
check('different context',send(db,{context:'new'}),409,'conflict');
assert.equal(db.count(),1);
const race=make();
const pair=await Promise.all([1,2].map(async()=>send(race)));
assert.equal(race.count(),1);
assert.equal(pair[0].body.id,pair[1].body.id);
check('concurrent second',pair[1],200,'duplicate');
const limit=make();
for(let n=0;n<5;n++)assert.equal(send(limit,{key:randomUUID()}).status,201);
check('sixth submission',send(limit),429,'rate');
clock+=60000;
check('rate recovery',send(limit),201,'accepted');
clock+=900001;
check('expired record',send(limit),201,'accepted');
assert.equal(limit.count(),1);
const budget=make();
for(let i=0;i<60;i++)assert.ok(ticket(budget));
check('challenge flood ceiling',call(budget,{action:'support'},{path:'/challenge'}),429,'rate');
