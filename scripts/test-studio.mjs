// Run against the same static server as test-browser.mjs. No live tracking.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = 'http://127.0.0.1:4173';
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || '/usr/bin/chromium'});
const errors = [];
const modes = ['website', 'redesign', 'systems', 'apps'];
const paths = ['services/website-development/', 'services/website-redesign/', 'services/business-systems/', 'products/'];

async function open(locale, width, reduced) {
  const page = await browser.newPage({
    viewport:{width, height:900}, isMobile:width<640, hasTouch:width<640,
    reducedMotion:reduced ? 'reduce' : 'no-preference'
  });
  page.setDefaultTimeout(6000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.route(/^https:/, route => route.fulfill({status:204}));
  // Assert historical lab interactions only via an offline test spy.
  // The public build discards these payloads, including before opt-in.
  await page.route('**/assets/dist/home.js*',route=>{
    const body=['header','footer','leads','locale','home/main','home/studio']
      .map(name=>fs.readFileSync('assets/js/'+name+'.js','utf8')).join('\n;\n')
      .replace('function track() {}','window.dataLayer=[];function track(event,data){dataLayer.push({event,...data})}');
    return route.fulfill({contentType:'application/javascript',body});
  });
  if (!reduced) await page.clock.install();
  await page.goto(base + (locale === 'id' ? '/' : '/en/'));
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function validate(page, locale, width) {
  const lab = page.locator('.studio-lab');
  const height = (await lab.boundingBox()).height;
  const prefix = locale === 'id' ? '/' : '/en/';
  const tab = mode => lab.locator('#studio-tab-' + mode);
  const events = () => page.evaluate(() => dataLayer.filter(e => e.event?.startsWith('studio_lab_')));
  assert.equal(await lab.locator('[data-studio-auto]').isVisible(), false);
  assert.equal(await page.locator('.studio-actions .studio-btn-outline[href="#services"]').count(), 1);
  assert.equal(await page.locator('.studio-actions [data-wa]').count(), 0);
  assert.equal(await page.locator('.studio-actions .studio-btn-primary').getAttribute('href'), prefix+'gethelp/');
  assert.equal(await page.locator('#contact #ctaWa').count(), 1);
  await page.evaluate(() => document.addEventListener('click', e => {
    if (e.target.closest('.lab-link')) e.preventDefault();
  }));
  async function checkLayout() {
    assert.equal((await lab.boundingBox()).height, height, 'Lab height changed at ' + width);
    const overflow = await lab.evaluate(root => {
      const bounds = root.getBoundingClientRect();
      if (document.documentElement.scrollWidth > innerWidth) return ['document'];
      return [...root.querySelectorAll('*')].filter(el => {
        if (!(el instanceof HTMLElement) || !el.checkVisibility({visibilityProperty:true})) return false;
        const rect = el.getBoundingClientRect();
        return rect.left < bounds.left || rect.right > bounds.right ||
          el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline';
      }).map(el => [el.className || el.outerHTML.slice(0,70),el.scrollWidth,el.clientWidth]);
    });
    assert.deepEqual(overflow, [], 'Overflow at ' + width + ' ' + locale + JSON.stringify(overflow));
    assert.equal(await lab.evaluate(root => root.getAnimations({subtree:true}).length), 0);
  }

  for (const [index, mode] of modes.entries()) {
    await tab(mode).click();
    const panel = lab.getByRole('tabpanel');
    assert.equal(await panel.getAttribute('data-studio-panel'), mode);
    assert.equal(await tab(mode).getAttribute('aria-selected'), 'true');
    const link = panel.getByRole('link');
    const path = prefix + paths[index];
    assert.equal(await link.getAttribute('href'), path);
    if (width === 390) assert.equal((await page.request.get(base + path)).status(), 200);
    await checkLayout();
    if (mode === 'redesign' || mode === 'systems') {
      if (width < 640) {
        for (const side of ['before','after']) {
          await panel.locator('[data-side=' + side + ']').click();
          assert(await panel.locator(side === 'before' ? '.lab-old' : '.lab-new').isVisible());
          assert.equal(await panel.locator('[data-side=' + side + ']').getAttribute('aria-pressed'), 'true');
          await checkLayout();
        }
      } else assert.equal(await panel.locator('.lab-example:visible').count(), 2);
    }
    const count = (await events()).length;
    await link.click();
    assert.deepEqual((await events()).slice(count), [{
      event:'studio_lab_solution_click', solution:mode, interaction_type:'explore', locale
    }]);
  }
  assert.equal((await events()).filter(e => e.event === 'studio_lab_tab_select').length, 4);
  const product = lab.locator('[data-price]');
  const line = lab.locator('.lab-line');
  const total = async (amount, count) => {
    const value = locale === 'id' ? 'Rp' + amount.toLocaleString('id-ID') : 'IDR ' + amount.toLocaleString('en-US');
    assert.equal((await lab.locator('[data-total]').textContent()).replace(/\s/g,' '), value);
    assert.equal(await lab.locator('[data-quantity]').textContent(), String(count));
    assert.equal(await lab.locator('[data-empty]').isVisible(), count === 0);
  };
  await total(0,0);
  const start = (await events()).length;
  await product.nth(0).click();
  await product.nth(0).click();
  await total(48000,2);
  assert.equal(await line.first().locator('strong').textContent(), await lab.locator('[data-total]').textContent());
  await product.nth(1).click();
  await total(66000,3);
  await product.nth(2).click();
  await total(94000,4);
  await product.nth(3).click();
  await total(126000,5);
  assert.equal((await events()).length - start, 5);
  await checkLayout();
  const controls = n => line.nth(n).locator('button');
  await controls(0).first().click();
  await total(102000,4);
  await controls(1).last().click();
  await total(84000,3);
  await tab('apps').press('Home');
  assert(await tab('website').evaluate(el => el === document.activeElement));
  await tab('website').press('ArrowLeft');
  await total(84000,3);
  await lab.locator('[data-reset-cart]').click();
  await total(0,0);
  await product.first().click();
  await controls(0).nth(1).click();
  await total(48000,2);
  await controls(0).first().click();
  await controls(0).first().click();
  assert(await line.first().isHidden());
  await controls(0).first().evaluate(el => el.click());
  await total(0,0);
  assert.equal(await page.evaluate(() => dataLayer.some(e => e.event === 'purchase')), false);
  assert((await events()).every(e => modes.includes(e.solution) && e.locale === locale && e.interaction_type));
  await checkLayout();
}

async function rotation() {
  const page = await open('en', 1440, false);
  const auto = page.locator('[data-studio-auto]');
  const current = () => page.locator('[data-studio-mode][aria-selected=true]').getAttribute('data-studio-mode');
  const tick = () => page.clock.fastForward(7500);
  await page.locator('.studio-lab').scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  await tick();
  assert.equal(await current(),'redesign');
  assert.equal(await page.evaluate(() => dataLayer.some(e => e.event?.startsWith('studio_lab_'))),false);
  await page.click('#studio-tab-apps');
  await page.mouse.move(1,1);
  await page.evaluate(() => document.activeElement.blur());
  await tick();
  assert.equal(await current(),'apps');
  assert.equal(await auto.innerText(),'Resume rotation');
  await auto.click();
  await page.locator('[data-price]').first().click();
  await page.mouse.move(1,1);
  await page.evaluate(() => document.activeElement.blur());
  await tick();
  assert.equal(await current(),'apps');
  await auto.click();
  await tick();
  assert.equal(await current(),'website');
  for (const hidden of [true,false]) {
    await page.evaluate(value => {
      Object.defineProperty(document,'hidden',{configurable:true,value});
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
    await tick();
    assert.equal(await current(), hidden ? 'website' : 'redesign');
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await auto.waitFor({state:'hidden'});
  await tick();
  assert.equal(await current(),'redesign');
  await page.click('#studio-tab-apps');
  assert.equal(await page.locator('[data-quantity]').textContent(),'1');
  await page.close();
}

try {
  await rotation();
  console.log('PASS rotation, pause, resume, visibility, reduced motion and automatic event exclusion');
  for (const locale of ['id','en']) {
    for (const width of [320,375,390,768,1024,1280,1440,1920]) {
      const page = await open(locale, width, true);
      await validate(page, locale, width);
      await page.close();
      console.log('PASS', locale, width, 'panels, comparisons, keyboard, links, events and cart');
    }
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
