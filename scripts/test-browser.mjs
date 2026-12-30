// Start a local static server on port 4173 first. All third-party requests are intercepted.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base = 'http://127.0.0.1:4173';
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || '/usr/bin/chromium'});
const products = JSON.parse(fs.readFileSync('data/products.json')).products.filter(p => p.published !== false);
const errors = [];
try {
  for (const width of [375, 1440]) {
    const mobile = width < 640;
    const page = await browser.newPage({
      viewport:{width,height:880}, isMobile:mobile, hasTouch:mobile, reducedMotion:'reduce'
    });
    page.setDefaultTimeout(8000);
    page.on('pageerror', e => errors.push(page.url() + ' ' + e.message));
    const destinations = [];
    await page.route(/^https:/, async route => {
      const u = new URL(route.request().url());
      if (u.hostname.endsWith('.supabase.co') && ['/auth/v1/token','/rest/v1/rpc/review_queue'].includes(u.pathname)) {
        if(u.pathname.endsWith('token'))return route.fulfill({json:{access_token:'mock-moderator',expires_in:300}});
        assert.equal(route.request().headers().authorization,'Bearer mock-moderator');
        assert.equal(route.request().postDataJSON().stars,0);
        return route.fulfill({json:{items:[],pending:0}});
      }
      if (u.hostname === 'api.github.com') {
        assert.equal(route.request().headers().authorization,'Bearer offline-fixture');
        // Exercise both editors against an offline, immutable repository fixture.
        assert.equal(route.request().method(), 'GET');
        const file = u.pathname.split('/contents/')[1];
        if (!file) return route.fulfill({json:{object:{sha:'a'.repeat(40)}}});
        assert(['data/products.json','data/insights.json','sitemap.xml','index.html'].includes(file));
        return route.fulfill({body:fs.readFileSync(file)});
      }
      if (route.request().isNavigationRequest()) destinations.push(u.href);
      await route.fulfill({status:204});
    });
    await page.addInitScript(() => { window.open = href => {window.lastDraft = href}; });
    const el = s => page.locator(s).first();
    const click = s => el(s).click();
    const go = async path => {
      const response = await page.goto(base + path);
      assert.equal(response.status(), 200, path);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, path);
      assert.equal(await page.locator('.zl-aurora-motion').count(), 0);
    };
    await go('/?service=automation');
    assert.equal(await el('#cfType').inputValue(), 'automation');
    assert.equal(await el('#nav').evaluate(e=>getComputedStyle(e).position), 'sticky');
    assert.match(await el('#nav').evaluate(e=>getComputedStyle(e).backgroundColor), /0\.8\)$/);
    assert.equal(await el('#hero').evaluate(e=>e.getAnimations({subtree:true}).length),0);
    if (mobile) {
      await click('#menuBtn');
      assert(await el('#mobileMenu').isVisible());
      await page.keyboard.press('Escape');
      assert(await el('#mobileMenu').isHidden());
    }
    assert(await el('.lab-network').isVisible());
    await el('#studio-tab-website').press('ArrowRight');
    if (mobile) {
      await click('#studio-panel-redesign [data-side=before]');
      assert(await el('#studio-panel-redesign .lab-old').isVisible());
      await click('#studio-panel-redesign [data-side=after]');
    }
    assert(await el('#studio-panel-redesign .lab-new').isVisible());
    await click('#studio-tab-systems');
    assert(await el('.lab-chart').isVisible());
    await click('#studio-tab-apps');
    await click('[data-price="24000"]');
    assert.equal(await el('[data-total]').innerText(),'Rp24.000');
    await click('[data-reset-cart]');
    assert.equal(await el('[data-total]').innerText(),'Rp0');
    await el('#ch-latest').press('ArrowRight');
    assert.equal(await el('#chGrid').getAttribute('aria-labelledby'),'ch-popular');
    await el('#ch-popular').press('End');
    assert.equal(await el('#ch-playlist').getAttribute('aria-selected'),'true');
    // The scheduled channel sync may have populated the playlist since checkout.
    const playlist = JSON.parse(fs.readFileSync('data/youtube.json')).playlist.items;
    if (playlist.length) {
      await el('#chGrid [data-vid]').waitFor();
      assert.deepEqual(await page.locator('#chGrid [data-vid]').evaluateAll(nodes => nodes.map(n=>n.dataset.vid)), playlist.map(v=>v.id));
    } else {
      assert.match(await el('#chGrid a').getAttribute('href'), /playlist/);
    }
    await el('#ch-playlist').press('Home');
    assert.equal(await el('#ch-latest').getAttribute('tabindex'),'0');
    await click('[data-path=build]');
    await click('[data-type]');
    await click('#wzNext');
    assert(await el('[data-feat]').isVisible());
    await click('#contactForm button[type=submit]');
    assert.equal(await page.evaluate(()=>window.lastDraft), undefined);
    await el('#cfName').fill('QA');
    await el('#cfMsg').fill('Test brief');
    await click('#langBtn');
    await page.waitForURL('**/en/?service=automation');
    assert.equal(await el('#cfMsg').inputValue(),'Test brief');
    await click('#contactForm button[type=submit]');
    const draft = new URL(await page.evaluate(()=>window.lastDraft));
    assert.equal(draft.hostname,'wa.me');
    assert(draft.searchParams.get('text').includes('Test brief'));
    assert(await page.evaluate(()=>dataLayer.some(item=>item.event==='contact_form_submit')));
    console.log(width, 'home, keyboard, wizard, ID/EN, local WhatsApp draft');
    for (const lang of ['/', '/en/']) {
      await go(lang+'services/');
      assert.equal(await page.locator('.hub-preview').count(),4);
      for (const slug of ['website-development','website-redesign','business-systems','automation']) {
        await go(lang+'services/'+slug+'/');
        for (const i of [1,2,0]) {
          await click('[data-demo-tab="'+i+'"]');
          assert.equal(await page.locator('[data-demo-panel]:visible').count(),1);
          assert(await el('#demo-'+i+' .sample').isVisible());
        }
      }
    }
    console.log(width,'all service scenarios');
    await page.route('**/data/products.json*', route => route.fulfill({status:503}), {times:1});
    await go('/products/');
    await click('[data-retry-catalog]');
    await el('#list [data-open]').waitFor();
    await el('#q').fill('zzzzzznone');
    await page.waitForFunction(()=>!document.querySelector('#list [data-open]'));
    await el('#q').fill('POS');
    await el('#list [data-open]').waitFor();
    for (const product of products) {
      await go((mobile?'/en/':'/')+'products/'+product.slug+'/');
      const thumb = page.locator('[data-gallery-thumb]').last();
      await thumb.click();
      assert.equal(await el('[data-gallery-main]').getAttribute('href'),await thumb.evaluate(a=>a.href));
      await click('a[href*="checkout=1"]');
      for (const [region,link] of [['indonesia',product.checkoutUrl],['international',product.lemonCheckoutUrl]]) {
        await click('[data-region="'+region+'"]');
        assert.equal(destinations.at(-1),link);
        const events = await page.evaluate(()=>window.dataLayer
          .filter(x=>['select_payment_region','begin_checkout'].includes(x.event))
          .slice(-2).map(x=>[x.event,x.payment_provider]));
        const provider = region==='international' ? 'gumroad' : 'mayar';
        assert.deepEqual(events,[['select_payment_region',provider],['begin_checkout',provider]]);
      }
    }
    console.log(width,'catalog retry, filter, galleries, intercepted Mayar and Gumroad navigation');
    await go('/admin/');
    await el('#moderator [type=email]').fill('fixture@example.invalid');
    await el('#moderator [type=password]').fill('fixture');
    await click('#moderator button');
    await click('#protected a[href="/catalog/"]');
    for (const [key,value] of Object.entries({cOwner:'ZuraClass',cRepo:'zuralogic.github.io',cBranch:'test',cToken:'offline-fixture'})) await el('#'+key).fill(value);
    await click('#connectForm button[type=submit]');
    await click('[data-act=edit]');
    await el('#eTitle').waitFor();
    assert((await el('#eTitle').inputValue()).length>0);
    await go('/insights-admin/');
    await el('#token').fill('offline-fixture');
    await click('#connect');
    await el('#articleList button').waitFor();
    for(const lang of ['ID','EN']){
      await click('#preview'+lang);
      await el('#previewPanel').waitFor();
      assert.match(await el('#preview').getAttribute('srcdoc'), /<h1/);
      await click('#closePreview');
    }
    console.log(width,'offline Catalog editor and bilingual Insights previews');
    await page.close();
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
