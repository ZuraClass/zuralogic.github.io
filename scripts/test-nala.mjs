// Run node scripts/test-nala.mjs with the static site on port 4173.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || '/usr/bin/chromium'});
const errors = [];
try {
  for (const lang of ['id','en']) {
    for (const width of [320,375,390,768,1024,1280,1440,1920]) {
      const mobile = width < 640;
      const reduced = width !== 390 && width !== 1440;
      const page = await browser.newPage({
        viewport:{width,height:900}, isMobile:mobile, hasTouch:mobile,
        reducedMotion:reduced ? 'reduce' : 'no-preference'
      });
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
      await page.route(/^https:/, route => route.fulfill({status:204}));
      const url = 'http://127.0.0.1:4173/' + (lang === 'en' ? 'en/' : '') + 'services/website-development/';
      assert.equal((await page.goto(url)).status(),200);
      await page.evaluate(() => document.fonts.ready);
      const lab = page.locator('.lab.nala');
      const el = selector => lab.locator(selector);
      const click = selector => el(selector).click();
      const tabs = el('[data-demo-tab]');
      async function panel(i) {
        assert.equal(await el('[data-demo-panel]:visible').count(),1);
        assert.equal(await tabs.nth(i).getAttribute('aria-pressed'),'true');
        assert(await el('#demo-' + i).isVisible());
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        assert(await el('.sample:visible').evaluate(node => node.scrollWidth <= node.clientWidth + 1));
      }
      await panel(0);
      await click('.retreat-copy button');
      assert(await el('.nala-story').isVisible());
      await click('[data-home]');
      assert(await el('.retreat-copy button').evaluate(node => node === document.activeElement));
      await tabs.first().press('ArrowRight');
      await panel(1);
      const scroll = el('.nala-scroll');
      assert(await scroll.evaluate(node => node.scrollHeight > node.clientHeight));
      const position = () => el('[data-book]').evaluate(node =>
        node.getBoundingClientRect().top - node.closest('.sample').getBoundingClientRect().top);
      const y = await position();
      await click('[data-scroll]');
      assert(await scroll.evaluate(node => node.scrollTop > 0));
      assert(Math.abs(await position() - y) < 1);
      const requests = [];
      const record = request => requests.push(request.url());
      page.on('request',record);
      await click('[data-book]');
      await el('input').fill('2030-11-22');
      await el('select').selectOption('1');
      await click('[data-summary]');
      assert.match(await el('output').innerText(),lang === 'en' ? /1 guest/ : /1 tamu/);
      await el('[data-close]').press('Escape');
      assert(await el('[data-book]').isVisible());
      await click('[data-book]');
      await click('[data-close]');
      page.off('request',record);
      assert.deepEqual(requests,[]);
      await tabs.nth(1).press('End');
      await panel(2);
      await el('.nala-devices').scrollIntoViewIfNeeded();
      if (!reduced) await page.waitForTimeout(1800);
      const frames = el('.nala-devices > div');
      assert.equal(await frames.count(),3);
      if (reduced) assert.equal(await lab.evaluate(node => node.getAnimations({subtree:true}).length),0);
      assert(await frames.evaluateAll(nodes => {
        const box = nodes[0].parentElement.getBoundingClientRect();
        const rects = nodes.map(node => node.getBoundingClientRect());
        const ratios = [16/10, 3/4, 9/19.5];
        const [laptop,tablet,phone] = rects;
        if (!(laptop.width > tablet.width && tablet.width > phone.width &&
              phone.right > tablet.left && phone.left < tablet.left && tablet.left > laptop.left && tablet.bottom > laptop.bottom)) return false;
        return nodes.every((node,i) => {
          const r = rects[i];
          return getComputedStyle(node).opacity === '1' && r.left >= box.left && r.right <= box.right &&
            r.top >= box.top && r.bottom <= box.bottom && Math.abs(node.clientWidth / node.clientHeight - ratios[i]) < .02 &&
            [...node.querySelectorAll('strong,button,span,small,b')].every(item => {
              if (!item.offsetWidth) return true;
              const t = item.getBoundingClientRect();
              return t.left >= r.left && t.right <= r.right && t.bottom <= r.bottom &&
                rects.slice(i+1).every(o => t.right <= o.left || t.bottom <= o.top || t.left >= o.right);
            });
        });
      }));
      await click('[data-mobile]');
      await click('#nala-links [data-story]');
      await panel(0);
      assert(await el('.nala-story').isVisible());
      assert.equal(page.url(),url);
      console.log('PASS',lang,width);
      await page.close();
    }
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
