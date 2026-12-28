import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {origin} from './support-contract.mjs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
const errors=[];
try{
for(const lang of ['id','en']){
 const p=await b.newPage({viewport:{width:390,height:900},reducedMotion:'reduce'});
 const path=(lang==='id'?'':'/en')+'/gethelp/';
 const shot=async(name,scope='#support')=>{
   if(!process.env.HELP_SHOTS)return;
   // Capture the document region with the floating header at the top of the page.
   const clip=await p.locator(scope).evaluate(el=>{
     window.scrollTo({top:0,behavior:'instant'});
     const {x,y,width,height}=el.getBoundingClientRect();
     return {x,y,width,height};
   });
   await p.screenshot({fullPage:true,clip,path:process.env.HELP_SHOTS+'/'+lang+'-'+name+'.png'});
 };
 const scan=async name=>{
   const results=await p.evaluate(async()=>{
     const {violations,incomplete}=await axe.run('#support');
     return [violations.map(v=>v.id),incomplete.map(v=>v.id)];
   });
   console.log('axe',lang,name,JSON.stringify(results));
   assert.deepEqual(results[0],[]);
 };
 p.setDefaultTimeout(30000);
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript({path:require.resolve('axe-core/axe.min.js')});
 const posts=[];
 let mode='local',release;
 await p.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(![origin,'http://127.0.0.1:4311'].includes(u.origin)){errors.push('nonlocal');return r.abort()}
   if(r.request().method()==='GET')return r.continue();
   assert.equal(u.origin,origin);
   if(u.pathname==='/challenge')return r.continue();
   assert.equal(u.pathname,'/request');
   posts.push(r.request().postDataJSON());
   if(mode==='pause')await new Promise(resolve=>{release=resolve});
   const stub=(status,code)=>r.fulfill({status,json:{simulation:true,version:1,code}});
   if(mode==='timeout'){await p.waitForTimeout(8800);return r.abort().catch(()=>{})}
   if(mode==='bad')return r.fulfill({status:201,body:'not json'});
   if(mode==='false')return stub(201,'accepted');
   if(mode==='failure')return stub(500,'accepted');
   if(mode==='rate')return stub(429,'rate');
   if(mode==='down')return stub(503,'unavailable');
   if(mode==='lost'){const res=await r.fetch();assert.equal(res.status(),201);return r.abort()}
   return r.continue();
 });
 await p.goto('http://127.0.0.1:4311'+path);
 assert.equal(await p.locator('#support form').count(),0);
 assert.equal(await p.locator('#support button').count(),0);
 await shot('channels');
 await shot('whatsapp','#consultation');
 if(process.env.HELP_SHOTS)await p.screenshot({fullPage:true,path:process.env.HELP_SHOTS+'/'+lang+'-default.png'});
 await p.goto(origin+path);
 const key=(sel,k='Enter')=>p.press(sel,k);
 const state=s=>p.waitForSelector('form[data-state="'+s+'"]');
 await key('[data-intent=products]');
 const title=await p.textContent('.hc-outcome h2');
 await p.fill('#help-query','website');
 await key('#help-query');
 await key('#request-panel button');
 await state('idle');
 await shot('form');
 await scan('idle');
 const submit=()=>key('#support button');
 await submit();
 await state('invalid');
 assert.equal(await p.evaluate(()=>document.activeElement.name),'category');
 assert.equal(await p.locator('#support [aria-invalid=true]').count(),4);
 await scan('errors');
 await shot('errors');
 await key('[name=category]','ArrowDown');
 await key('[name=category]','Enter');
 await p.fill('[name=email]','demo@example.invalid');
 await p.fill('[name=message]','Demo ✨');
 await key('[name=ack]','Space');
 await key('[name=include]','Space');
 assert.equal(await p.inputValue('[name=context]'),title);
 await p.fill('[name=context]','Example summary');
 for(const width of [320,360,375,390,430,768,1024,1280,1440,1920]){
   await p.setViewportSize({width,height:900});
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth&&
     [...document.querySelectorAll('#support :is(label,button,a,textarea,select)')].every(el=>{
       const r=el.getBoundingClientRect();
       return !r.width||(r.x>=-1&&r.right<=innerWidth+1&&r.height>=44&&el.scrollWidth<=el.clientWidth+1);
     })),lang+' '+width);
   if([390,768,1440].includes(width))await shot('context-'+width);
   console.log('PASS',lang,width,'support reflow and targets');
 }
 await p.setViewportSize({width:390,height:900});
 await key('[data-action=language]');
 assert.equal(await p.inputValue('[name=context]'),'Example summary');
 await key('[data-action=language]');
 await key('[name=include]','Space');
 assert.equal(await p.inputValue('[name=context]'),'');
 await shot('declined');
 for(const [test,expected] of [['bad','unknown'],['false','unknown'],['failure','unknown'],['down','unavailable'],['rate','rate'],['timeout','unknown']]){
   mode=test;
   await submit();
   await state(expected);
   assert.equal(await p.inputValue('[name=message]'),'Demo ✨');
   assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('role')),'status');
   assert.ok(!('context' in posts.at(-1)));
   if(['timeout','down','rate'].includes(test))await shot(test);
   console.log('PASS',lang,test,expected);
 }
 assert.equal(new Set(posts.map(x=>x.key)).size,1);
 assert.equal(new Set(posts.map(x=>x.challenge)).size,posts.length);
 if(lang==='id'){
   await key('[name=include]','Space');
   await p.fill('[name=context]','Example summary');
 }
 mode='lost';
 await submit();
 await state('unknown');
 const saved=posts.at(-1);
 assert.equal(saved.context,lang==='id'?'Example summary':undefined);
 assert.equal(saved.key===posts[0].key,lang==='en');
 assert.deepEqual(Object.keys(saved).sort(),['ack','category','challenge','email','key','locale','message','version',...(lang==='id'?['context']:[])].sort());
 mode='pause';
 await submit();
 await state('pending');
 await p.evaluate(()=>document.querySelector('#support form').requestSubmit());
 await shot('pending');
 assert.equal(posts.length,8);
 release();
 await state('accepted');
 assert.equal(posts.at(-1).key,saved.key);
 await shot('accepted');
 await scan('accepted');
 assert.equal(await p.inputValue('#help-query'),'website');
 assert.equal(await p.textContent('.hc-outcome h2'),title);
 assert.equal(p.url(),origin+path);
 assert.deepEqual(await p.evaluate(()=>[Object.keys(localStorage),sessionStorage.length,document.cookie]),[['zl_lang'],0,'']);
 console.log('PASS',lang,'simulated persisted-in-memory receipt lost, retry duplicate confirmed, double submit blocked, opt-in, removal, state, keyboard, no external traffic');
 await p.close();
}
assert.deepEqual(errors,[]);
}finally{await b.close()}
