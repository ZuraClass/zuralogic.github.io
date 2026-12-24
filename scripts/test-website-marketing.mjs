import assert from 'node:assert/strict';
import {chromium,firefox,webkit} from 'playwright-core';
const engine=process.env.WS_BROWSER||'chromium';
const browser=await ({chromium,firefox,webkit})[engine].launch(engine==='chromium'?{executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'}:{});
const evidence=process.env.WS_EVIDENCE;
const base='http://127.0.0.1:4173';
const failures=[];
const widths=engine==='chromium'?[320,360,375,390,768,1024,1280,1440,1920]:[390,1440];
console.log(engine,browser.version());
async function open(width,scenario='normal'){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce',javaScriptEnabled:scenario!=='noscript'});
  p.setDefaultTimeout(9000);
  p.on('pageerror',e=>failures.push(e.message));
  p.on('popup',()=>failures.push('popup'));
  await p.addInitScript(()=>{
    window.events=[];
    window.dataLayer=[];
    window.allow=true;
    window.open=()=>null;
    Object.defineProperty(navigator,'clipboard',{value:{async writeText(){if(window.deny) throw Error('denied');}}});
    document.addEventListener('click',e=>{
      if(e.target.closest('a[href^="https://wa.me/"],a[href^="mailto:"]')) e.preventDefault();
    },true);
  });
  await p.context().route('**/*',async r=>{
    const req=r.request(),url=req.url();
    if(!url.startsWith(base+'/') || req.method()!=='GET' || /Marker|example.org/.test(url)){
      failures.push(url);return r.abort();
    }
    if (scenario==='analytics' && url.endsWith('/boot.js')) {
      const response=await r.fetch();
      const body=(await response.text()).replace('const analyticsSettings=null;',`const analyticsSettings={
        enabled:true, consent:()=>window.allow, sink:event=>{
          if(window.broken) throw Error('Marker');
          window.events.push(event);
        }};`);
      return r.fulfill({response,body});
    }
    if(scenario==='slow' && /(studio\.css|studio\.js|other\.webp|nala-villa\.webp)$/.test(url))await new Promise(resolve=>setTimeout(resolve,700));
    return r.continue();
  });
  return p;
}
async function layout(p){
  const info=await p.evaluate(()=>{
    const header=document.querySelector('#nav').getBoundingClientRect().bottom;
    const title=document.querySelector('#ws-title').getBoundingClientRect().top;
    const top=document.querySelector('#ws-app').getBoundingClientRect().top;
    const targets=[...document.querySelectorAll('.hero .actions a,.ws-more a,#website-studio .intro :is(button,a)')].filter(x=>x.getClientRects().length);
    return {header,title,top,overflow:document.documentElement.scrollWidth-innerWidth,
      targets:targets.every(x=>x.getBoundingClientRect().height>=44)};
  });
  assert(info.title>=info.header && info.title<900 && info.top>info.header && info.overflow<=1 && info.targets,JSON.stringify(info));
}
async function capture(p,locale,width,label){
  if(!evidence||![390,1440].includes(width))return;
  await p.screenshot({path:evidence+'/'+locale+'-'+width+'-'+label+'.png',animations:'disabled'});
}
try{
 for(const locale of ['id','en']){
  const en=locale==='en';
  const url=base+(en?'/en':'')+'/services/website-development/';
  for(const width of widths){
    const p=await open(width);
    await p.goto(url);
    await p.evaluate(()=>document.fonts.ready);
    const hero=p.locator('.hero .actions a');
    assert.deepEqual(await hero.allTextContents(),en?['Design Your Website','Discuss Your Project']:['Rancang Website Anda','Diskusikan Proyek']);
    assert.equal(await hero.first().getAttribute('href'),'#website-studio');
    const wa=new URL(await hero.nth(1).getAttribute('href'));
    assert.equal(wa.origin+wa.pathname,'https://wa.me/6282177755114');
    assert.equal(await p.locator('a[href^="mailto:"]').getAttribute('href'),'mailto:support@zuralogic.com');
    assert.equal(await p.locator('h1').count(),1);
    assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),url.replace(base,'https://zuralogic.com'));
    assert.equal(await p.locator('link[hreflang]').count(),3);
    assert(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches &&
      performance.getEntriesByType('resource').filter(x=>x.name.includes('website-studio')).length===1));
    if (evidence && [390,1440].includes(width)) {
      await p.evaluate(()=>Promise.all([...document.images].filter(x=>x.complete && x.naturalWidth).map(x=>x.decode().catch(()=>{}))));
      await p.waitForTimeout(350);
    }
    await capture(p,locale,width,'hero');
    await hero.nth(1).click();
    await hero.first().focus();
    assert(await hero.first().evaluate(el=>getComputedStyle(el).outlineStyle!=='none' || getComputedStyle(el).boxShadow!=='none'));
    await hero.first().press('Enter');
    await p.locator('#ws-name').waitFor();
    assert.equal(p.url(),url+'#website-studio');
    await layout(p);
    await capture(p,locale,width,'entry');
    await p.locator('#ws-name').fill('Marker Business');
    if(width<=768){
      await p.locator('[data-action=preview]').click();
      await p.locator('.ws-preview .site').waitFor();
      await p.locator('[data-action=configure]').click();
    }
    await p.goBack();
    await p.waitForURL(url);
    await p.goForward();
    await p.waitForURL(url+'#website-studio');
    await hero.first().click();
    await p.locator('[aria-controls=ws-app]').press('Enter');
    assert.equal(await p.locator('#ws-app ol').count(),1);
    assert.equal(await p.locator('#ws-name').inputValue(),'Marker Business');
    assert(await p.evaluate(()=>document.querySelector('#ws-app').getBoundingClientRect().top>=document.querySelector('#nav').getBoundingClientRect().bottom &&
      !dataLayer.length && !events.length && !performance.getEntriesByType('resource').some(x=>x.name.endsWith('analytics.js'))));
    await p.close();
    console.log('PASS',locale,width,'CTA keyboard history repeat offset reflow no tracking');
  }
  for(const scenario of ['slow','noscript']){
    const p=await open(390,scenario);
    await p.goto(url+'#website-studio');
    if(scenario==='slow'){
      await p.locator('#ws-name').waitFor();
      await layout(p);
      await p.locator('[data-action=preview]').click();
      await p.locator('.ws-preview .hero img').evaluate(img=>img.decode());
    } else {
      assert(await p.locator('#website-studio .intro a[href^="https://wa.me/"]').isVisible());
      assert(await p.locator('.ws-email').isVisible());
      assert(await p.locator('#ws-app').isHidden());
    }
    console.log('PASS',locale,scenario);
    await p.close();
  }
  const p=await open(1440,'analytics');
  await p.goto(url);
  await p.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.endsWith('analytics.js')));
  const field=id=>p.locator('#ws-'+id);
  const action=id=>p.locator('#ws-app [data-action='+id+']');
  const next=()=>action('next').click();
  await p.locator('.hero .actions a').nth(1).click();
  await p.locator('.hero .actions a').first().click();
  await field('name').waitFor();
  await p.locator('#website-studio .intro a[href^="https://wa.me/"]').click();
  await p.locator('[aria-controls=ws-app]').click();
  await p.locator('.ws-preview [data-command=device][data-value=phone]').click();
  await p.locator('.ws-preview [data-command=device][data-value=phone]').click();
  await next();
  await field('name').fill('Marker Business');
  await field('industry').selectOption('retail');
  await field('primaryObjective').selectOption('online_sales');
  await next();
  await field('type').selectOption('ecommerce');
  await next();await next();await next();
  await field('contactName').fill('Marker Contact');
  await p.locator('[data-group=optional] summary').click();
  await field('notes').fill('Marker notes');
  await field('existingWebsite').fill('https://example.org/Marker');
  await field('budget').selectOption('custom');
  await field('customBudget').fill('Marker custom');
  await p.locator('.ws-tools select').selectOption(en?'id':'en');
  await p.locator('.ws-copy').click();
  await p.evaluate(()=>{window.deny=true;});
  await p.locator('.ws-copy').click();
  await p.locator('.ws-proceed').click();
  await p.locator('.ws-direct').click();
  const events=await p.evaluate(()=>window.events);
  const names=events.map(e=>e.event.replace('website_studio_',''));
  assert(!/Marker|https:|mailto:|wa.me/.test(JSON.stringify(events)));
  for(const [id,count] of Object.entries({view:1,start:1,step_view:5,step_complete:4,type_select:1,preview_view:1,device_select:1,complete:1,brief_copy:1,whatsapp_click:4,error:2})){
    assert.equal(names.filter(x=>x===id).length,count,JSON.stringify(names));
  }
  assert.deepEqual(events.filter(x=>x.cta_location).map(x=>x.cta_location),['hero','intro','brief','direct']);
  await p.evaluate(()=>{window.allow=false;});
  await p.locator('.ws-direct').click();
  await p.evaluate(()=>{window.allow=true;window.broken=true;});
  await p.locator('.ws-proceed').click();
  assert.equal(await p.evaluate(()=>window.events.length),events.length);
  await p.evaluate(()=>{window.broken=false;});
  await action('reset').click();await action('confirm').click();
  assert.equal(await p.evaluate(()=>window.events.filter(x=>x.event==='website_studio_reset').length),1);
  console.log('PASS',locale,'consent, errors, deduplication, privacy, reset and sink failure',JSON.stringify(events));
  await p.close();
 }
 assert.deepEqual(failures,[]);
}finally{await browser.close();}
