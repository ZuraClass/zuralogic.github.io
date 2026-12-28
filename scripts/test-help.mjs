// Serve the repository on loopback. External requests and writes are forbidden.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {destination} from '../assets/js/website-studio/whatsapp.js';
const base='http://127.0.0.1:4311', shots=process.env.HELP_SHOTS;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'});
const errors=[];
try {
  for(const lang of ['id','en']){
    const path=lang==='id'?'/gethelp/':'/en/gethelp/';
    const other=lang==='en'?'/gethelp/':'/en/gethelp/';
    const p=await browser.newPage({reducedMotion:'reduce'});
    p.setDefaultTimeout(8000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    await p.route('**/*',route=>{
      const r=route.request();
      if(new URL(r.url()).origin===base && r.method()==='GET')return route.continue();
      errors.push(new URL(r.url()).hostname);
      return route.abort();
    });
    await p.goto(base+path);
    await p.evaluate(()=>document.fonts.ready);
    const attr=(q,k)=>p.locator(q).getAttribute(k);
    assert.equal(await attr('html','lang'),lang);
    assert.equal(await attr('#langBtn','href'),other);
    assert.equal(await attr('link[rel=canonical]','href'),'https://zuralogic.com'+path);
    assert.equal(await attr('meta[property="og:url"]','content'),'https://zuralogic.com'+path);
    assert.equal(await p.locator('link[hreflang]').count(),3);
    assert.equal(await attr('#consultation a','href'),destination().href);
    assert.deepEqual(await p.locator('#resources a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
      ['insights/','#channel','products/'].map(s=>(lang==='id'?'/':'/en/')+s));
    assert.equal(await p.locator('form,main input:enabled,main textarea:enabled,main select:enabled,#support button:enabled').count(),0);
    assert.equal(await p.locator('footer.zl-site-footer').count(),1);
    const intents=p.locator('[data-intent]');
    assert.equal(await intents.count(),6);
    for(const width of [320,360,390,430,768,1024,1280,1440,1920]){
      await p.setViewportSize({width,height:width===768?1024:900});
      await p.evaluate(()=>window.scrollTo(0,0));
      await p.waitForTimeout(130);
      const issues=await p.evaluate(()=>{
        const bad=[];
        if(document.documentElement.scrollWidth>innerWidth)bad.push('overflow');
        for(const el of document.querySelectorAll('main :is(button,summary,a,input,select,textarea),#langBtn,#menuBtn,.hc-wrap section')){
          const r=el.getBoundingClientRect();
          if(!r.width)continue;
          if(r.x<-.5||r.right>innerWidth+.5||(r.height<43.9&&!el.matches(':disabled'))||(el.tagName!=='SECTION'&&el.scrollWidth>el.clientWidth+1))
            bad.push([el.tagName,el.id,r.height,el.scrollWidth,el.clientWidth]);
        }
        for(const grid of document.querySelectorAll('.hc-grid,.hc-faq,.hc-wrap')){
          const boxes=[...grid.children].map(el=>el.getBoundingClientRect());
          boxes.forEach((a,i)=>{if(boxes.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))bad.push('overlap')});
        }
        return bad;
      });
      assert.deepEqual(issues,[],lang+' '+width+' '+JSON.stringify(issues));
      if(shots&&[390,768,1440].includes(width)){
        await p.evaluate(async()=>{for(const im of document.images){im.loading='eager';await im.decode()}});
        await p.screenshot({path:shots+'/'+lang+'-'+width+'.png',fullPage:true});
      }
      if(width<1024){
        await p.locator('#menuBtn').press('Enter');
        assert.ok(await p.locator('#mobileMenu').isVisible());
        await p.keyboard.press('Escape');
        assert.equal(await attr('#menuBtn','aria-expanded'),'false');
      }else{
        const summary=p.locator('.zl-desktop-nav summary').first();
        await summary.press('Enter');
        assert.ok(await summary.evaluate(el=>el.parentElement.open));
        await p.keyboard.press('Escape');
        assert.ok(await summary.evaluate(el=>!el.parentElement.open));
      }
      console.log('PASS layout and navigation',lang,width);
    }
    await p.setViewportSize({width:1440,height:1000});
    if(shots){
      for(const id of ['.hc-hero','#assistant','#knowledge','#resources','#support','#consultation'])
        await p.locator(id).screenshot({path:shots+'/'+lang+'-'+id.slice(1)+'.png'});
    }
    for(let i=0;i<6;i++){
      await intents.nth(i).press('Space');
      assert.equal(await p.locator('[aria-pressed=true]').count(),1);
      assert.equal(await intents.nth(i).getAttribute('aria-pressed'),'true');
    }
    await p.keyboard.press('Shift+Tab');
    if(shots)await p.locator('#assistant').screenshot({path:shots+'/'+lang+'-demo-focus-selected.png'});
    await p.locator('[data-reset]').press('Enter');
    assert.equal(await p.locator('[aria-pressed=true]').count(),0);
    assert.ok(await intents.first().evaluate(x=>x===document.activeElement));
    assert.equal(await p.locator('#knowledge summary').count(),6);
    for(const item of await p.locator('#knowledge summary').all()){
      await item.press('Enter');
      assert.ok(await item.evaluate(x=>x.parentElement.open));
      await item.press('Space');
      assert.ok(await item.evaluate(x=>!x.parentElement.open));
    }
    assert.deepEqual(await p.evaluate(()=>[Object.keys(localStorage),sessionStorage.length,localStorage.zl_lang]),[['zl_lang'],0,lang]);
    await p.locator('#langBtn').click();
    await p.waitForURL(base+other);
    assert.equal(await p.evaluate(()=>localStorage.zl_lang),lang==='id'?'en':'id');
    await p.close();
    console.log('PASS interactions, links, locale, privacy',lang);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS no page exceptions, bad responses, external requests or writes');
}finally{await browser.close()}
