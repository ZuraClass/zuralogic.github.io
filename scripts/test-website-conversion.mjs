// Static server at 127.0.0.1:4173. No real clipboard or external navigation.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { chromium,firefox,webkit } from 'playwright-core';

const engine=process.env.WS_BROWSER||'chromium';
const browser=await ({chromium,firefox,webkit})[engine].launch(engine==='chromium'?{executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'}:{});
const base='http://127.0.0.1:4173';
const chat='https://wa.me/6282177755114';
const evidence=process.env.WS_EVIDENCE;
const failures=[];
console.log(engine,browser.version());
try {
  for (const locale of ['id','en']) for (const width of (engine==='chromium'?[320,375,390,768,1024,1280,1440,1920]:[390,1440])) {
    const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
    page.setDefaultTimeout(6000);
    page.on('pageerror',e=>failures.push(e.message));
    page.on('popup',()=>failures.push('unexpected popup'));
    await page.context().route('**/*',route=>{
      const req=route.request();
      if (!req.url().startsWith(base+'/') || req.method()!=='GET' || req.postData() || /Dina|Aruna|example.org/.test(req.url())) {
        failures.push(req.url());
        return route.abort();
      }
      return route.continue();
    });
    await page.addInitScript(()=>{
      window.opens=[];
      window.copies=[];
      window.open=(...args)=>{window.opens.push(args);return null;};
      Object.defineProperty(navigator,'clipboard',{value:{async writeText(text){
        if (window.denied) throw new Error('Denied');
        window.copies.push(text);
      }}});
    });
    const url=base+(locale==='en'?'/en':'')+'/services/website-development/';
    await page.goto(url);
    await page.locator('[aria-controls=ws-app]').press('Enter');
    const root=page.locator('#ws-app');
    const field=id=>root.locator('#ws-'+id);
    const action=id=>root.locator('[data-action='+id+']');
    const next=()=>action('next').click();
    const message=field('message');
    const proceed=root.locator('.ws-proceed');
    const copy=root.locator('.ws-copy');
    const status=root.locator('[role=status]').first();
    const lang=root.locator('.ws-tools select');
    const optional=root.locator('[data-group=optional] summary');
    const review=root.locator('[data-group=requirements] summary');
    const focused=el=>el.evaluate(x=>x===document.activeElement);
    const count=()=>page.evaluate(()=>[opens.length,copies.length]);
    const fits=async()=>assert(await root.evaluate(r=>document.documentElement.scrollWidth<=innerWidth &&
      [...r.querySelectorAll('input,textarea,select,button,summary,.ws-direct')].filter(x=>x.getClientRects().length)
        .every(x=>x.getBoundingClientRect().height>=44 && x.getBoundingClientRect().right<=innerWidth+1)));
    async function capture(name) {
      if (!evidence || ![390,1440].includes(width)) return;
      const height=Math.ceil((await root.boundingBox()).height)+240;
      await page.setViewportSize({width,height});
      await root.evaluate(x=>x.scrollIntoView({behavior:'instant',block:'start'}));
      await root.screenshot({path:evidence+'/screens/'+locale+'-'+width+'-'+name+'.png'});
      await page.setViewportSize({width,height:900});
    }
    await field('industry').selectOption('retail');
    await field('primaryObjective').selectOption('online_sales');
    await next();
    await field('type').selectOption('ecommerce');
    await next(); await next(); await next();
    await proceed.press('Enter');
    assert(await focused(field('contactName')));
    assert.equal(await root.locator('.ws-direct').getAttribute('href'),chat);
    assert.equal(await root.locator('.ws-direct').getAttribute('rel'),'noopener noreferrer');
    await field('contactName').fill('Dina Demo');
    await proceed.click();
    assert(await focused(field('name')));
    await field('name').fill('a'.repeat(81));
    assert(!await message.isVisible());
    await field('name').fill('Studio Aruna');
    await review.press('Enter');
    assert((await root.locator('[data-group=requirements]').innerText()).includes('Studio Aruna'));
    await fits();
    await capture('requirements');
    await review.press('Enter');
    await optional.press('Enter');
    await field('existingWebsite').fill('javascript:alert(1)');
    await optional.click();
    await proceed.click();
    assert(await focused(field('existingWebsite')));
    assert.equal(await message.inputValue(),'');
    await field('existingWebsite').fill('https://example.org/?q=a+b&z=2');
    await field('referenceWebsite').fill('http://example.org/demo');
    const en=locale==='en';
    await field('logoAvailability').selectOption('available');
    await field('contentReadiness').selectOption('partially_ready');
    await field('targetLaunch').selectOption('flexible');
    const ranges=en?['Undecided','Below IDR 3 million','IDR 3 to under 5 million','IDR 5 to under 10 million','IDR 10–25 million inclusive','Above IDR 25 million','Other currency']:
      ['Belum ditentukan','Di bawah Rp3 juta','Rp3 juta hingga di bawah Rp5 juta','Rp5 juta hingga di bawah Rp10 juta','Rp10–25 juta (inklusif)','Di atas Rp25 juta','Mata uang lain'];
    assert.deepEqual(await field('budget').locator('option').allTextContents(),ranges);
    for (let i=0;i<6;i++) {
      await field('budget').selectOption({index:i});
      assert((await message.inputValue()).includes(ranges[i]));
    }
    await field('budget').selectOption('custom');
    await field('customBudget').fill('SGD 800');
    for (const label of en?['Available','Partially ready','Flexible']:['Tersedia','Sebagian siap','Fleksibel']) assert((await message.inputValue()).includes(label));
    await field('notes').fill(en?'Please include a product gallery.':'Mohon sertakan galeri produk.');
    await fits();
    await capture('details');
    await optional.click();
    await capture('brief');
    if (evidence && width===390) writeFileSync(evidence+'/brief-'+locale+'.txt',await message.inputValue());
    await lang.selectOption(en?'id':'en');
    assert((await message.inputValue()).includes('SGD 800'));
    assert((await message.inputValue()).includes(en?'Permintaan konsultasi':'Website consultation'));
    await lang.selectOption(locale);
    await review.click();
    await root.locator('[data-action=edit][data-step=design]').press('Enter');
    await field('primaryColor').fill('#AB12EF');
    await next();
    assert((await message.inputValue()).includes('#AB12EF'));
    assert.equal(await field('customBudget').inputValue(),'SGD 800');
    await optional.click();
    const sample='Kopi & tè 100% + A\nEnglish 🇮🇩 東京 <img src=x> https://example.org/?x=%25&y=+';
    await field('notes').fill(sample);
    const exact=await message.inputValue();
    assert(exact.includes(sample));
    assert.equal(await root.locator('.ws-fields img').count(),0);
    assert.deepEqual(await count(),[0,0]);
    await proceed.press('Enter');
    const [href,target,protections]=await page.evaluate(()=>opens[0]);
    assert.equal(target,'_blank');
    assert.equal(protections,'noopener,noreferrer');
    assert.equal(href.split('?')[0],chat);
    assert.deepEqual([...new URL(href).searchParams],[['text',exact]]);
    await copy.click();
    assert.equal(await page.evaluate(()=>copies[0]),exact);
    assert.equal(await status.innerText(),en?'Brief copied.':'Ringkasan disalin.');
    await field('notes').fill('漢'.repeat(501));
    assert.equal(await message.inputValue(),'');
    await field('notes').fill('漢'.repeat(500));
    await proceed.click();
    assert((await status.innerText()).includes(en?'compatibility':'panjang'));
    await optional.click();
    await capture('fallback');
    await copy.click();
    assert.equal(await page.evaluate(()=>copies[1]),await message.inputValue());
    await page.evaluate(()=>{window.denied=true;});
    await copy.click();
    assert(await message.evaluate(x=>x.selectionStart===0 && x.selectionEnd===x.value.length));
    assert((await status.innerText()).includes('manual'));
    assert.deepEqual(await count(),[1,2]);
    assert.equal(page.url(),url);
    assert(await page.evaluate(()=>!/Dina|Aruna|example.org|SGD 800/.test(JSON.stringify([localStorage,sessionStorage,
      history.state,document.cookie,...Array.from(document.links,x=>x.href)]))));
    await page.locator('#langBtn').click();
    await action('cancel').click();
    await action('reset').click();
    await action('confirm').click();
    assert.equal(await field('name').inputValue(),'');
    await field('industry').selectOption('retail');
    await field('primaryObjective').selectOption('online_sales');
    await next(); await field('type').selectOption('ecommerce'); await next(); await next(); await next();
    assert.equal(await field('budget').inputValue(),'undecided');
    for (const id of ['targetLaunch','logoAvailability','contentReadiness']) assert.equal(await field(id).inputValue(),'undecided');
    for (const id of ['contactName','notes','existingWebsite','referenceWebsite','customBudget']) assert.equal(await field(id).inputValue(),'');
    assert.deepEqual(failures,[]);
    console.log('PASS',locale,width,'validation review edits budgets exact handoff clipboard fallback privacy reset reflow');
    await page.close();
  }
} finally {await browser.close();}
