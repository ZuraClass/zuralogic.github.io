// Run on the built directory only. Every request is fulfilled locally or blocked.
import {chromium} from 'playwright-core';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=process.argv[2];
assert(fs.existsSync(root+'/sitemap.xml'));
const forbidden=/googletagmanager\.com\/(?:ns|gtm|gtag)|google-analytics\.com|dataLayer\s*\.\s*push|gtag\s*\(|GTM-567FLHZT|G-2GZGC4DC1R|zl:checkout-ready|zl-privacy/;
for(const file of fs.readdirSync(root,{recursive:true}).filter(f=>/\.(html|js)$/.test(f))){
  assert(!forbidden.test(fs.readFileSync(root+'/'+file,'utf8')),file);
}
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'});
const origin='https://zuralogic.com';
try{
 for(const js of [false,true]){
  const p=await b.newPage({javaScriptEnabled:js,serviceWorkers:'block',reducedMotion:'reduce'});
  const blocked=[];
  await p.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.origin!==origin||r.request().method()!=='GET'){
      blocked.push(u.hostname);return r.abort();
    }
    const f=root+u.pathname+(u.pathname.endsWith('/')?'index.html':'');
    return fs.existsSync(f)?r.fulfill({path:f}):r.abort();
  });
  for(const lang of ['id','en']){
    const home=origin+(lang==='en'?'/en/':'/');
    await p.setViewportSize({width:lang==='id'?390:1440,height:880});
    for(const path of ['','about/','products/']){
      await p.goto(home+path);
      if(js&&path==='products/'){
        await p.locator('#list [data-checkout-product]').first().click();
        await p.locator('#checkoutModal [data-region]').first().waitFor();
      }
      if(path==='products/')assert(await p.locator('#list a[href*="/products/zura-"]').count()>=2);
      assert.equal(await p.locator('#zl-privacy, iframe[src*="googletagmanager"]').count(),0);
      assert(await p.evaluate(()=>!window.dataLayer&&!window.gtag));
      console.log(lang,path||'home','JS',js,'PASS');
    }
  }
  console.log('Blocked external hosts',Array.from(new Set(blocked)));
  assert(!blocked.some(h=>/googletagmanager|google-analytics|doubleclick/.test(h)));
  await p.close();
 }
}finally{await b.close()}
