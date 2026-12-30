// Local static artifact, no remote calls. Run with node scripts/test-admin-session.mjs.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const root='http://127.0.0.1:4173',key='zl.moderator.v1';
const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
const tools=['/catalog/','/insights-admin/','/review-admin/'];
const shots=process.env.ADMIN_SHOTS;
async function setup(width=390,javaScriptEnabled=true){
 const context=await b.newContext({viewport:{width,height:width===1440?950:width===390?844:680},javaScriptEnabled,reducedMotion:'reduce'});
 const p=await context.newPage();
 p.setDefaultTimeout(12000);
 const state={mode:'ok',expires:7200,checks:0,grants:0,reads:0,logout:0,errors:[]};
 p.on('pageerror',e=>state.errors.push(e.message));
 p.on('console',m=>{if(/simulated-bearer|mock-password/.test(m.text()))state.errors.push('console leak')});
 await p.route('**/*',async r=>{
  const q=r.request(),u=new URL(q.url());
  if(/simulated-bearer|mock-password/.test(q.url()))state.errors.push('URL leak');
  if(u.origin===root&&q.method()==='GET')return r.continue();
  if(!u.hostname.endsWith('.supabase.co')||q.method()!=='POST'){
   state.errors.push('unexpected '+u.hostname);return r.abort();
  }
  const body=q.postDataJSON(),send=(json,status=200)=>r.fulfill({json,status});
  if(u.pathname==='/auth/v1/token'){
   state.grants++;
   assert.equal(body.password,'mock-password');
   return state.mode==='invalid'?send({},400):send({access_token:'simulated-bearer',expires_in:state.expires,refresh_token:'never-store'});
  }
  assert.equal(q.headers().authorization,'Bearer simulated-bearer');
  if(u.pathname==='/auth/v1/logout'){state.logout++;return r.fulfill({status:204})}
  assert.equal(u.pathname,'/rest/v1/rpc/review_queue');
  if(body.stars===0){
   state.checks++;
   if(state.mode==='offline')return r.abort();
   if(state.mode==='denied')return send({},403);
   if(state.mode==='malformed')return send({});
   return send({items:[],pending:19876});
  }
  assert.equal(new URL(p.url()).pathname,'/review-admin/');
  state.reads++;
  if(state.mode==='slow')await new Promise(resolve=>setTimeout(resolve,1400));
  return send({items:[],pending:0});
 });
 const l=s=>p.locator(s).first();
 const login=async()=>{
  await l('#moderator input[type=email]').fill('test@example.invalid');
  await l('#moderator input[type=password]').fill('mock-password');
  await l('#moderator button').press('Enter');
 };
 const snap=async name=>{
  await p.evaluate(()=>document.fonts.ready);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(shots)await p.screenshot({path:shots+'/'+width+'-'+name+'.jpg',fullPage:true,quality:93});
 };
 const close=async()=>{assert.deepEqual(state.errors,[]);await context.close()};
 return {p,l,login,snap,state,close};
}
try{
 for(const w of [390,320,1440]){
  const {p,l,login,snap,state,close}=await setup(w);
  await p.goto(root+'/admin');await l('#moderator').waitFor();await snap('login');
  assert(await l('#protected').isHidden());
  await login();await l('#protected').waitFor();await snap('hub');
  assert.equal(state.reads,0);assert.equal(state.checks,1);
  assert.equal(await p.locator('a[target=_blank][rel="noopener noreferrer"]').count(),4);
  assert(!/19876|simulated-bearer|mock-password/.test(await l('body').innerText()));
  assert(await p.evaluate(k=>{
    const s=JSON.parse(sessionStorage.getItem(k));
    return Object.keys(s).sort().join()==='token,until' && s.until>Date.now() && s.until<=Date.now()+3600000 && !localStorage.length && sessionStorage.length===1;
  },key));
  await p.reload();await l('#protected').waitFor();assert.equal(state.checks,2);
  for(const path of tools){
   await l('a[href="'+path+'"]').press('Enter');await p.waitForURL(root+path);
   await l('#protected').waitFor();
   await l(path==='/review-admin/'?'#queue':'input:visible').waitFor();
   await snap(path.split('/')[1]);
   await l('a[href="/admin/"]:visible').press('Enter');await p.waitForURL(root+'/admin/');await l('#protected').waitFor();
  }
  assert.equal(state.checks,8);assert.equal(state.grants,1);assert.equal(state.reads,1);
  await p.goBack();await l('#queue').waitFor();assert.equal(state.checks,9);
  await p.goForward();await l('#moderator').waitFor({state:'hidden'});await l('#protected').waitFor();assert.equal(state.checks,10);
  await l('#out').click();await l('#moderator').waitFor();assert.equal(state.logout,1);
  assert.equal(await p.evaluate(k=>sessionStorage.getItem(k),key),null);
  await p.goBack();await l('#moderator').waitFor();assert(await l('#protected').isHidden());
  await close();console.log('PASS single login, 3 round trips, reload, history, logout, responsive keyboard',w);
 }
 for(const path of tools){
  const {p,l,state,login,close}=await setup();
  await p.goto(root+path);await l('#moderator').waitFor();assert.equal(state.reads,0);
  await login();await p.waitForURL(root+path);await l('#protected').waitFor();
  state.mode='denied';await p.reload();await l('#moderator').waitFor();
  assert.equal(await p.evaluate(k=>sessionStorage.getItem(k),key),null);
  await close();console.log('PASS direct path + revocation',path);
 }
 for(const mode of ['invalid','denied','offline','malformed']){
  const {p,l,state,login,close}=await setup();state.mode=mode;
  await p.goto(root+'/admin/');await login();await p.getByText(/gagal/).waitFor();
  assert(await l('#protected').isHidden());assert.equal(state.reads,0);
  assert.equal(await p.evaluate(k=>sessionStorage.getItem(k),key),null);
  await close();console.log('PASS closed',mode);
 }
 for(const path of ['/admin/',...tools]){
  const {p,l,close}=await setup(320,false);
  await p.goto(root+path);assert(await l('#protected').isHidden());assert(await l('noscript').isVisible());await close();
 }
 console.log('PASS JavaScript disabled');
 {
  const {p,l,state,login,close}=await setup();
  await p.goto(root+'/admin/');await login();await l('#protected').waitFor();
  state.mode='denied';
  await p.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
  await p.getByText(/gagal/).waitFor();
  assert.equal(state.checks,2);assert.equal(await p.evaluate(k=>sessionStorage.getItem(k),key),null);
  await close();console.log('PASS simulated persisted pageshow rechecks role');
 }
 {
  const {p,l,state,login,close}=await setup();
  await p.goto(root+'/admin/');await login();await l('#protected').waitFor();
  const sibling=await p.context().newPage();
  await sibling.route('**/*',r=>r.request().url().startsWith(root+'/')?r.continue():r.abort());
  await sibling.goto(root+'/admin/');await sibling.locator('#moderator').waitFor({timeout:5000});
  assert.equal(await sibling.evaluate(k=>sessionStorage.getItem(k),key),null);await sibling.close();
  await p.evaluate(k=>sessionStorage.setItem(k,JSON.stringify({until:Date.now()-1,token:'expired'})),key);
  await p.goto(root+'/catalog/');await l('#moderator').waitFor();
  assert.equal(state.checks,1);assert.equal(await p.evaluate(k=>sessionStorage.getItem(k),key),null);
  await close();console.log('PASS independent tab and expired direct entry');
 }
 {
  const {p,l,state,login,close}=await setup();
  await p.goto(root+'/admin/?next=%2F%2Fevil.invalid');await login();await l('#protected').waitFor();assert.equal(p.url(),root+'/admin/');
  state.mode='offline';await p.reload();await p.getByText(/gagal/).waitFor();assert.equal(await p.evaluate(k=>sessionStorage.getItem(k),key),null);
  await close();console.log('PASS unsafe return ignored, network loss on revalidation');
 }
 {
  const {p,l,state,login,close}=await setup();state.expires=2;
  await p.goto(root+'/admin/');await login();await l('#protected').waitFor();await l('#moderator').waitFor();
  assert(await l('#protected').isHidden());assert.equal(await p.evaluate(k=>sessionStorage.getItem(k),key),null);
  await close();console.log('PASS expiry');
 }
 {
  const {p,l,state,login,close}=await setup();
  await p.goto(root+'/review-admin/');await login();await l('#queue').waitFor();
  state.mode='slow';await l('#reload').click();await l('#out').click();await l('#moderator').waitFor();
  await p.waitForTimeout(1600);assert(await l('#queue').count()===0);assert.equal(state.logout,1);
  await close();console.log('PASS logout during pending review read');
 }
}finally{await b.close()}
