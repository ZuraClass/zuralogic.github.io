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
  await root.screenshot({path:process.env.WS_EVIDENCE + '/' + locale + '-' + width + suffix + '.png'});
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
      const name = root.locator('input');
      const lang = root.locator('select');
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
      assert.equal(requests.filter(u=>u.includes('website-studio')).length,6);
      assert.equal(await root.getAttribute('lang'),locale);
      await page.evaluate(()=>document.fonts.ready);
      await capture(root,locale,width);
      const count = requests.length;
      await name.fill(sample);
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
        await fits(page);
      }
      for (let i=0;i<4;i++) await action('back').click();
      assert.equal(await name.inputValue(),sample);
      await action('reset').press('Enter');
      await page.keyboard.press('Escape');
      assert(await action('reset').evaluate(el=>el===document.activeElement));
      assert.equal(await name.inputValue(),sample);
      await header.press('Enter');
      await action('cancel').click();
      assert(await header.evaluate(el=>el===document.activeElement));
      await header.click();
      await action('keep').click();
      assert.equal(await root.getAttribute('lang'),other);
      assert.equal(await name.inputValue(),sample);
      assert.equal(page.url(),url);
      assert.equal(requests.length,count);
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
      const link = page.locator('#website-studio a');
      assert(await link.isVisible());
      assert.equal(await link.getAttribute('href'), await page.locator('.hero .actions a').first().getAttribute('href'));
      if (failure==='none') {
        await page.locator('#ws-app').waitFor();
        await page.locator('#ws-app input').fill(sample);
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
