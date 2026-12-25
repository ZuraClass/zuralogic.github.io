import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'});
const base='http://127.0.0.1:4173';
const errors=[];
try {
 for(const path of ['/auth/','/review/','/en/review/']) {
  const auth=path==='/auth/';
  const page=await browser.newPage();
  page.on('pageerror',e=>errors.push([path,e.message]));
  await page.addInitScript(()=>{localStorage.setItem('zl_demo_session','legacy');localStorage.setItem('pref','keep')});
  let mode;
  await page.route('**/*',async r=>{
   if(r.request().url().startsWith(base+'/'))return r.continue();
   if(mode==='blocked')return r.abort();
   if(mode==='delayed')await new Promise(done=>setTimeout(done,400));
   const body=mode==='invalid'?'window.turnstile={};window.supabase={};':mode==='delayed'?
    (auth?'window.supabase={createClient:()=>({auth:{onAuthStateChange(){},signUp(){},signOut(){},signInWithPassword(){},resetPasswordForEmail(){}}})}':
    "window.turnstile={render(){return 'mock'},reset(){}}"):'';
   return r.fulfill({status:mode==='failed'?503:200,contentType:'application/javascript',body});
  });
  for(mode of ['blocked','empty','failed','invalid','delayed']){
   await page.goto(base+path);
   const disabled=await page.locator('button[type=submit],#feedback button').last().isDisabled();
   const storage=await page.evaluate(()=>[localStorage.getItem('zl_demo_session')===null,localStorage.pref==='keep']);
   console.log(path,mode,disabled,storage,errors.length);
   if(!process.env.BASELINE){
    assert.equal(disabled,mode!=='delayed');
    if(auth)assert.deepEqual(storage,[true,true]);
    if(mode!=='delayed')assert.ok(await page.locator(auth?'#sdkState':'.rv-status').innerText());
   }
  }
  await page.close();
 }
 console.log(errors);
 if(!process.env.BASELINE)assert.deepEqual(errors,[]);
} finally {await browser.close()}
