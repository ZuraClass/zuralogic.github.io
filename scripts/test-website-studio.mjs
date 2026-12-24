// Serve the repository root on 4173. Set WS_EVIDENCE to an existing screenshot directory.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const base = 'http://127.0.0.1:4173';
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || '/usr/bin/chromium'});
const sample = '<img src=x onerror=alert(1)> A&B + 🌱';
const widths = [320,375,390,768,1024,1280,1440,1920];
const errors = [];
async function capture(root, locale, width, suffix='') {
  if (!process.env.WS_EVIDENCE || ![390,1440].includes(width)) return;
  // Give the whole component room below the sticky site header in review captures.
  const page=root.page(), old=page.viewportSize();
  const height=Math.ceil((await root.boundingBox()).height)+200;
  await page.setViewportSize({width,height:Math.max(old.height,height)});
  await root.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'start'}));
  await root.screenshot({path:process.env.WS_EVIDENCE + '/' + locale + '-' + width + suffix + '.png'});
  await page.setViewportSize(old);
}
async function fits(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

try {
  for (const locale of ['id','en']) {
    const other = locale === 'id' ? 'en' : 'id';
    const url = base + (locale === 'id' ? '/' : '/en/') + 'services/website-development/';
    for (const width of widths) {
      const page = await browser.newPage({viewport:{width,height:900}, reducedMotion:'reduce'});
      page.setDefaultTimeout(5000);
      page.on('pageerror', e => errors.push(e.message));
      const requests = [];
      await page.route('**/*', route => {
        const req = route.request();
        if (!req.url().startsWith(base+'/') || req.method() !== 'GET') {
          errors.push(req.url());
          return route.abort();
        }
        requests.push(req.url());
        return route.continue();
      });
      await page.goto(url);
      const section = page.locator('#website-studio');
      const root = section.locator('#ws-app');
      const action = key => root.locator('[data-action="'+key+'"]');
      const name = root.locator('#ws-name');
      const lang = root.locator('.ws-tools select');
      const header = page.locator('#langBtn');
      const trigger = section.locator('[aria-controls="ws-app"]');
      assert.equal(await section.locator('h2').innerText(),locale==='id'?'Rancang Website Bisnis Anda':'Design Your Business Website');
      assert(await section.evaluate(s => s.previousElementSibling.querySelector('.lab.nala') &&
        !!s.nextElementSibling.querySelector('.section .intro')));
      assert.equal(await page.locator('h1').count(),1);
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), url.replace(base,'https://zuralogic.com'));
      assert.equal(await page.locator('link[hreflang]').count(),3);
      assert.equal(requests.filter(u=>u.includes('website-studio')).length,1);
      await fits(page);
      await trigger.press('Enter');
      await root.waitFor();
      await trigger.click();
      assert.equal(await root.locator('ol').count(),1);
      const previewAsset = url => /\/website-studio\/(preview(-content|-sections)?\.js|other\.webp|retail\.webp)$|\/zl-website-preview\.css$/.test(url);
      assert.equal(requests.filter(u=>u.includes('website-studio') && !previewAsset(u)).length,12);
      assert.equal(await root.getAttribute('lang'),locale);
      await page.evaluate(()=>document.fonts.ready);
      const count = requests.filter(u=>!previewAsset(u)).length;
      const field = id => root.locator('#ws-'+id);
      const group = id => root.locator('[data-group="'+id+'"] summary');
      await action('next').click();
      assert(await field('industry').evaluate(el=>el===document.activeElement));
      await field('industry').selectOption('retail');
      await header.click(); // A selection alone is a draft.
      await action('cancel').click();
      await field('primaryObjective').selectOption('online_sales');
      await name.fill('Luna Market');
      await capture(root,locale,width,'-1');
      const business = [390,1440].includes(width) ? 'Luna Market' : sample;
      await name.fill(business);
      await action('next').press('Enter');
      assert(await root.locator('h3').first().evaluate(el=>el===document.activeElement));
      await lang.focus();
      await lang.selectOption(other);
      assert(await lang.evaluate(el=>el===document.activeElement));
      assert.equal(await root.getAttribute('lang'),other);
      assert.equal(await root.locator('h3').first().innerText(),other==='en'?'Website Structure':'Struktur website');
      assert.equal(await root.locator('[aria-current=step] b').innerText(),'2');
      assert.equal(page.url(),url);
      await lang.selectOption(locale);
      await field('type').selectOption('ecommerce');
      await field('navigation').selectOption('dropdown');
      await field('type').selectOption('landing_page');
      await action('cancel').click();
      assert.equal(await field('type').inputValue(),'ecommerce');
      await capture(root,locale,width,'-2');
      if (width < 961) {
        await action('preview').click();
        assert(await root.locator('.ws-preview').isVisible());
        await capture(root,locale,width,'-preview');
        await fits(page);
        await action('configure').click();
      }
      for (let i=3;i<=5;i++) {
        await action('next').click();
        assert.equal(await root.locator('[aria-current=step] b').innerText(),String(i));
        if (i===3) {
          const leadCount=group('leads').locator('b');
          await field('selected-whatsapp').press('Space');
          assert.equal(await leadCount.innerText(),'1');
          assert(await field('selected-whatsapp').evaluate(el=>document.activeElement===el));
          await field('selected-whatsapp').press('Space');
          assert.equal(await leadCount.innerText(),'0');
          await group('leads').click();
          await group('commerce').click();
          await field('selected-payment_gateway').press('Space');
          await action('cancel').click();
          assert(!await field('selected-payment_gateway').isChecked());
          await field('selected-payment_gateway').click();
          await action('confirm').click();
          assert(await field('selected-cart').isChecked());
          await field('selected-cart').click();
          await page.keyboard.press('Escape');
          assert(await field('selected-checkout').isChecked());
        }
        if (i===4) {
          await field('style-creative').click();
          await field('theme-dark').click();
          const picker=field('primaryColor');
          const swatches=root.locator('[data-color]');
          const selected=root.locator('[data-color][aria-pressed=true]');
          assert.equal(await picker.getAttribute('type'),'color');
          assert.equal(await swatches.count(),6);
          assert.equal(await selected.getAttribute('data-color'),'#4F46E5');
          assert(await swatches.evaluateAll(items=>items.every(el=>el.offsetWidth>=44 && el.offsetHeight>=44)));
          await swatches.last().press('Space');
          assert.equal(await picker.inputValue(),(await swatches.last().getAttribute('data-color')).toLowerCase());
          assert(await swatches.last().evaluate(el=>el===document.activeElement));
          await picker.evaluate(el=>{
            el.value='#ffeeaa';
            el.dispatchEvent(new Event('input',{bubbles:true}));
          });
          assert.equal(await selected.count(),0);
          if (width>=961) await page.waitForFunction(()=>
            document.querySelector('.ws-preview').shadowRoot?.querySelector('.site')?.style.getPropertyValue('--brand')==='#FFEEAA');
          await lang.selectOption(other);
          assert.equal(await picker.inputValue(),'#ffeeaa');
          await lang.selectOption(locale);
          assert.equal(await root.locator('.ws-chip').innerText(),'#FFEEAA');
          assert.equal(await root.locator('.ws-chip').evaluate(el=>getComputedStyle(el).color),'rgb(0, 0, 0)');
        }
        if (i===5) {
          for (const l of [other,locale]) {
            await lang.selectOption(l);
            const review=root.locator('[data-group=requirements]');
            if (!await review.evaluate(el=>el.open)) await review.locator('summary').click();
            const content=await root.locator('.ws-fields').innerText();
            for (const token of [business,'#FFEEAA',l==='en'?'Payment gateway':'Gerbang pembayaran',
              l==='en'?'Creative':'Kreatif',l==='en'?'Dark':'Gelap']) assert(content.includes(token),token);
            assert.equal(await root.locator('.ws-fields img').count(),0);
          }
        }
        assert(await root.evaluate(el=>[...el.querySelectorAll('button,select,summary,.ws-choice,textarea,input[type=text]')]
          .filter(x=>x.getClientRects().length).every(x=>x.getBoundingClientRect().height>=44)));
        await capture(root,locale,width,'-'+i);
        await fits(page);
      }
      for (let i=0;i<4;i++) await action('back').click();
      assert.equal(await name.inputValue(),business);
      await action('reset').press('Enter');
      await page.keyboard.press('Escape');
      assert(await action('reset').evaluate(el=>el===document.activeElement));
      assert.equal(await name.inputValue(),business);
      await header.press('Enter');
      await action('cancel').click();
      assert(await header.evaluate(el=>el===document.activeElement));
      await header.click();
      await action('keep').click();
      assert.equal(await root.getAttribute('lang'),other);
      assert.equal(await name.inputValue(),business);
      assert.equal(page.url(),url);
      assert.equal(requests.filter(u=>!previewAsset(u)).length,count);
      assert(await page.evaluate(() => !JSON.stringify([localStorage,sessionStorage,history.state,document.cookie]).includes('onerror')));
      await action('reset').click();
      await action('confirm').click();
      assert.equal(await name.inputValue(),'');
      await name.fill(sample);
      await header.click();
      await Promise.all([page.waitForURL(await header.evaluate(a=>a.href)),action('leave').click()]);
      assert.equal(await page.locator('html').getAttribute('lang'),other);
      await page.close();
      console.log('PASS', locale, width);
    }
    for (const failure of ['disabled','boot.js','studio.js','registry.js','zl-website-studio.css', 'none']) {
      const page = await browser.newPage({javaScriptEnabled:failure!=='disabled'});
      page.setDefaultTimeout(5000);
      await page.route('**/'+failure, r=>r.abort());
      await page.goto(url+'#website-studio');
      const link = page.locator('#website-studio .intro a[href^="https://wa.me/"]');
      assert(await link.isVisible());
      assert.equal(await link.getAttribute('href'), await page.locator('.hero .actions a').nth(1).getAttribute('href'));
      if (failure==='none') {
        await page.locator('#ws-app').waitFor();
        await page.locator('#ws-name').fill(sample);
        // Observe native handling without opening external tabs in the suite.
        for (const modifier of ['ctrlKey','metaKey','shiftKey','altKey']) {
          assert(await page.locator('#langBtn').evaluate((link,key) => {
            let native = false;
            link.addEventListener('click', event => {
              native = !event.defaultPrevented;
              event.preventDefault();
            }, {once:true});
            link.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,[key]:true}));
            return native && !document.querySelector('#ws-app dialog').open;
          },modifier));
        }
      }
      else if (['disabled','boot.js'].includes(failure)) assert(await page.locator('#ws-app').isHidden());
      else await page.locator('#website-studio [role=status]').waitFor();
      console.log('PASS',locale,'anchor / fallback',failure);
      await page.close();
    }
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
