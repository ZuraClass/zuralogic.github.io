// Isolated PostgreSQL engine. Supabase auth identity and Turnstile responses are simulated.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker from '../_worker.js';
globalThis.Deno={serve(){}};
const {submit}=await import('../functions/submit-review/index.ts');
const {PGlite}=await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db=new PGlite();
const actor=crypto.randomUUID();
const sql=(q,params=[])=>db.query(q,params).then(x=>x.rows);
const call=async(q,params)=>(await sql('select public.'+q+' as result',params))[0].result;
await db.exec(`create role anon;create role authenticated;create role service_role;
create schema auth;create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$ select current_setting('test.actor',true)::uuid $$;
insert into auth.users values ('${actor}');`);
await db.exec(readFileSync(new URL('../migrations/20261224000100_reviews.sql',import.meta.url),'utf8'));
await sql('insert into zl_reviews.moderators values ($1)',[actor]);
await db.exec(readFileSync(new URL('../migrations/20261225000100_gateway.sql',import.meta.url),'utf8'));
const origin='https://zuralogic.com';
const secret=crypto.randomUUID().replaceAll('-','').repeat(2);
const env=k=>({REVIEW_ORIGIN:origin,SUPABASE_URL:'https://unrcmdqzchicznoktbjl.supabase.co',REVIEW_GATEWAY_KEY:secret}[k]||'local-only');
const sample={rating:1,customer_name:'TEST ONLY',company_name:'',service_type:'website-redesign',
  review_text:'<script>throw Error()</script>',language:'id',publication_consent:false,website:'',token:'test',request_id:crypto.randomUUID()};
const send=async(url,init)=>{
  if(url.includes('siteverify')) return Response.json({success:true,hostname:'zuralogic.com',action:'review'});
  const body=JSON.parse(init.body);
  if(url.endsWith('review_gateway_limit')) return Response.json(await call('review_gateway_limit($1,$2)',[body.client_hash,body.nonce_id]));
  assert(url.endsWith('review_submit'));
  return Response.json(await call('review_submit($1,$2)',[body.request_id,body.payload]));
};
// Route the Worker exclusively to the local function and simulated transports.
const post=async(data,transport=send,site=origin,ip='192.0.2.1',config=env)=>{
  const original=globalThis.fetch;
  globalThis.fetch=(url,init)=>submit(new Request(url,init),config,transport);
  try {
    return await worker.fetch(new Request('https://worker.invalid/api/submit-review',{method:'POST',
      headers:{origin:site,'Content-Type':'application/json','x-forwarded-for':ip,
        'CF-Connecting-IP':ip.split(', ').at(-1)},body:JSON.stringify(data)}),{REVIEW_GATEWAY_KEY:secret});
  } finally {globalThis.fetch=original;}
};
let requests=0;
const failClosed=async()=>{requests++;return Response.json(false);};
for (const k of ['TURNSTILE_SECRET','REVIEW_RATE_SALT','SUPABASE_SERVICE_ROLE_KEY','REVIEW_ORIGIN']){
  const response=await post(sample,failClosed,origin,'192.0.2.1',name=>name===k?undefined:env(name));
  assert.equal(response.status,503);
}
assert.equal((await post(sample,failClosed,origin,'')).status,503);
assert.equal(requests,0);
const keys=[];
for (const ip of ['192.0.2.1','198.51.100.2, 192.0.2.1','192.0.2.2']) {
  await post(sample,async(url,init)=>{
    keys.push(JSON.parse(init.body).client_hash);
    return Response.json(false);
  },origin,ip);
}
assert.match(keys[0],/^[a-f0-9]{64}$/);
assert.equal(keys[0],keys[1]);
assert.notEqual(keys[1],keys[2]);
console.log('PASS missing config or address fails closed, simulated Cloudflare address buckets');

for(const invalid of [{rating:0},{rating:6},{rating:1.2},{rating:'3'},{language:'fr'},{customer_name:' '},
  {company_name:'a'.repeat(121)},{review_text:'a'.repeat(1001)},{review_text:'\u0000'},{service_type:'unknown'},
  {publication_consent:'true'},{moderation_status:'published'},{published_at:'2020-01-01'},{website:'bot'}]){
  assert.equal((await post({...sample,...invalid})).status,400);
}
assert.equal((await post(sample,send,'https://other.invalid')).status,403);
assert.equal((await post(sample,async url=>url.includes('siteverify')?Response.json({success:false}):Response.json(200))).status,403);
assert.equal((await post(sample,async()=>Response.json(429))).status,429);
assert.equal((await post(sample,async(url,args)=>url.endsWith('review_submit')?Response.json(null):send(url,args))).status,503);
console.log('PASS server validation, privileged fields, origin, challenge, rate denial and missing insert receipt');
await db.exec('set role service_role');
for(let rating=1;rating<=5;rating++){
  const result=await post({...sample,rating,publication_consent:rating!==1,request_id:rating===1?sample.request_id:crypto.randomUUID()});
  assert.equal(result.status,201);
}
assert.equal((await post(sample)).status,201);
assert.equal((await post({...sample,review_text:'changed'})).status,503);
await db.exec('reset role');
const entries=await sql('select * from zl_reviews.entries order by rating');
assert.equal(entries.length,5);
assert(entries.every((r,i)=>r.rating===i+1 && r.moderation_status==='pending' && !r.published_at));
for(const q of ["rating=6","rating=0","customer_name=' '","review_text=repeat('a',1001)","service_type='fake'",
  "moderation_status='published',published_at=now()"]){
  await assert.rejects(sql('update zl_reviews.entries set '+q+' where rating=1'),{code:'23514'});
}
console.log('PASS PostgreSQL persistence 1–5, deduplication, conflicting retries, pending defaults and DB constraints');
const stories=()=>sql('select * from public.review_stories()');
const moderate=(r,status)=>call('review_moderate($1,$2,$3)',[r.id,status,r.updated_at]);
await db.exec('set role anon');
assert.deepEqual(await stories(),[]);
for(const role of ['anon','authenticated']){
  await db.exec('set role '+role);
  for(const operation of [()=>sql('select * from zl_reviews.entries'),()=>call('review_queue()'),
    ()=>moderate(entries[0],'published'),()=>call('review_submit($1,$2)',[sample.request_id,{}])]){
    await assert.rejects(operation(),{code:'42501'});
  }
}
await sql("select set_config('test.actor',$1,false)",[actor]);
const queue=await call('review_queue()');
assert.equal(queue.pending,5);
const at=n=>queue.items.find(x=>x.rating===n);
assert.equal(await moderate(at(1),'published'),false);
assert.equal(await moderate(at(2),'published'),true);
assert.equal(await moderate(at(2),'archived'),false);
assert.equal(await moderate(at(3),'rejected'),true);
assert.equal(await moderate(at(4),'archived'),true);
const published=(await call("review_queue(2,'website-redesign',0)")).items[0];
await db.exec('set role anon');
assert.deepEqual(await stories(),[{rating:2,customer_name:sample.customer_name,company_name:null,review_text:sample.review_text,service_type:sample.service_type}]);
await db.exec('set role authenticated');
assert.equal(await moderate(published,'pending'),true);
assert.deepEqual(await stories(),[]);
console.log('PASS anon and non-moderator isolation, consent gate, stale update, filters, publish, reject, archive, exact public projection and withdrawal');
await db.exec('set role service_role');
for(let i=0;i<11;i++) assert.equal(await call('review_limit($1)',['a'.repeat(64)]),i<10);
console.log('PASS shared database rate limiter');
if(process.env.REVIEW_INTEGRATION) {
  await db.exec('reset role;truncate zl_reviews.entries,zl_reviews.limits');
  const {integration}=await import('./integration.mjs');
  await integration({db,sql,call,post,stories,actor});
}
await db.close();
