// Run against port 4173. Local-only release regressions, including delayed startup.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'});
const base='http://127.0.0.1:4173';
const failures=[];
try {
  for (const locale of ['id','en']) {
    const url=base+(locale==='id'?'':'/en')+'/services/website-development/';
    for (const scenario of ['scroll','focus','synthetic','keyboard','contrast','zoom','landscape']) {
      const touch=scenario==='landscape';
      const p=await b.newPage({viewport:touch?{width:844,height:390}:{width:1440,height:900},
        hasTouch:touch,isMobile:touch,reducedMotion:'reduce',forcedColors:scenario==='contrast'?'active':'none'});
      p.setDefaultTimeout(12000);
      p.on('pageerror',e=>failures.push(e.message));
      let release;
      const pause=new Promise(resolve=>release=resolve);
      await p.route('**/*',async r=>{
        if(!r.request().url().startsWith(base+'/')) {
          failures.push(r.request().url());
          return r.abort();
        }
        if (r.request().url().endsWith('/studio.js')) await pause;
        return r.continue();
      });
      await p.goto(url);
      await p.evaluate(()=>document.fonts.ready);
      const app=p.locator('#ws-app'),open=p.locator('[aria-controls=ws-app]');
      if(scenario==='zoom'){
        await p.evaluate(()=>document.documentElement.style.zoom='200%');
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        await p.locator('#menuBtn').click();
        assert(await p.locator('#mobileMenu').isVisible());
        await p.keyboard.press('Escape');
        assert(!await p.locator('#mobileMenu').isVisible());
      }
      if(scenario==='synthetic') {
        await p.waitForTimeout(650);
        await p.evaluate(()=>{
          window.largeShifts=[];
          new PerformanceObserver(list=>{
            for(const e of list.getEntries()) if(!e.hadRecentInput && e.value>0.1) window.largeShifts.push(e.value);
          }).observe({type:'layout-shift'});
        });
        await open.evaluate(el=>el.click());
      } else if(touch) await p.locator('.hero .actions a').first().tap();
      else await open.press('Enter');
      await p.locator('[aria-controls=ws-app][aria-busy=true]').waitFor();
      if(scenario==='scroll')await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      if(scenario==='focus')await p.locator('.ws-email').focus();
      release();
      if(!touch) await app.locator('.ws-preview .site').waitFor();
      await app.waitFor();
      if(touch){
        await app.locator('[data-action=preview]').tap();
        await app.locator('.ws-preview .site').waitFor();
      }
      await p.waitForTimeout(250);
      if(scenario==='scroll')assert.equal(await p.evaluate(()=>scrollY),0);
      if(scenario==='focus')assert(await p.locator('.ws-email').evaluate(el=>document.activeElement===el));
      if(scenario==='synthetic')assert.deepEqual(await p.evaluate(()=>largeShifts),[]);
      if(scenario==='keyboard'){
        assert(await app.evaluate(el=>document.activeElement===el));
        await p.keyboard.press('Tab');
        assert(await p.evaluate(()=>document.activeElement.matches('.ws-tools select:focus-visible')));
      }
      if(scenario==='contrast'){
        assert(await p.evaluate(()=>matchMedia('(forced-colors:active)').matches));
        await p.keyboard.press('Tab');
        assert(await p.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle!=='none'));
        await app.locator('[data-action=reset]').press('Enter');
        await p.keyboard.press('Escape');
        assert(await app.locator('[data-action=reset]').evaluate(el=>document.activeElement===el));
      }
      assert.equal(await app.locator('.ws-preview .overview h3').count(),3);
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      const preview=app.locator('.ws-preview .site');
      const hero=await preview.locator('.hero img').elementHandle();
      if(!touch){
        await app.locator('#ws-industry').selectOption('retail');
        await app.locator('#ws-primaryObjective').selectOption('online_sales');
        const next=()=>app.locator('[data-action=next]').press('Enter');
        await next();
        await app.locator('#ws-type').selectOption('ecommerce');
        await next();await next();
        await preview.locator('[data-section=products_grid]').waitFor();
        const photo=await preview.locator('.hero img').elementHandle();
        await app.locator('#ws-theme-dark').press('Space');
        await app.locator('.ws-preview .site[data-theme=dark]').waitFor();
        assert(await photo.evaluate(img=>img.isConnected));
      }
      await hero.dispose();
      console.log('PASS',locale,scenario);
      await p.close();
    }
  }
  assert.deepEqual(failures,[]);
} finally {await b.close();}
