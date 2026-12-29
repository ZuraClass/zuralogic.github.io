import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'});
const base='http://127.0.0.1:4311';
const errors=[];
try{
 for(const lang of ['id','en']){
  const url=base+(lang==='id'?'':'/en')+'/gethelp/';
  const p=await browser.newPage({reducedMotion:'reduce'});
  p.setDefaultTimeout(15000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',x=>{if(x.type()==='error')errors.push(x.text())});
  const traffic=[];
  await p.route('**/*',r=>{
    const req=r.request(),u=new URL(req.url());
    if(u.origin!==base||req.method()!=='GET'){errors.push(u.hostname);return r.abort()}
    traffic.push(u.pathname+u.search);
    return r.continue();
  });
  await p.goto(url);
  await p.evaluate(async()=>{await document.fonts.ready;for(const img of document.images){img.loading='eager';await img.decode()}});
  await p.waitForLoadState('networkidle'); // Finish page assets, including the browser favicon.
  traffic.length=0;
  const input=p.locator('#help-query');
  const items=p.locator('#match-list a');
  const act=async value=>{await input.fill(value);await input.press('Enter')};
  const clear=()=>p.locator('#clear-search').press('Enter');
  const key=async sel=>p.locator(sel).press('Enter');
  for(const width of [320,360,375,390,430,768,1024,1280,1440,1920]){
    await p.setViewportSize({width,height:900});
    const snap=async(id,scope)=>{
      assert.ok(await p.evaluate(()=>{
        const all=document.querySelectorAll('#discovery :is(input,select,button,a),#knowledge summary,#knowledge a,#resources a');
        return document.documentElement.scrollWidth===innerWidth&&[...all].every(el=>{
          const b=el.getBoundingClientRect();
          return !b.width||!el.checkVisibility()||(b.x>=-1&&b.right<=innerWidth+1&&b.height>=44&&
            (el.matches('input')||el.scrollWidth<=el.clientWidth+1));
        });
      }),[lang,width,id].join('/'));
      if(process.env.HELP_SHOTS&&[390,1440].includes(width)){
        const path=process.env.HELP_SHOTS+'/'+lang+'-'+width+'-'+id+'.png';
        if(scope)await p.locator(scope).screenshot({path});
        else await p.screenshot({path,fullPage:true});
      }
    };
    await p.evaluate(()=>{document.activeElement.blur();window.scrollTo(0,0)});
    await snap('default');
    await input.focus();
    await snap('focus','#discovery');
    await act('website');
    if(width===320)assert.deepEqual(traffic,[]);
    assert.equal(await items.count(),5);
    assert.ok(await items.first().evaluate(x=>x===document.activeElement));
    await snap('results','#discovery');
    await key('#more-search');
    assert.ok(await items.count()>5);
    assert.ok(await items.nth(5).evaluate(x=>x===document.activeElement));
    await p.selectOption('#matches select','web');
    assert.ok(await items.count()>0);
    await act('q'.repeat(120));
    await snap('empty','#discovery');
    assert.ok(await p.locator('#no-match').isVisible());
    assert.ok(await p.locator('[data-journey]').isHidden());
    await input.press('Escape');
    assert.ok(await p.locator('#matches').isHidden());
    await act(lang==='id'?'Bagaimana cara membuka Website Studio?':'How do I open Website Studio?');
    await items.first().press('Enter');
    assert.ok(await p.locator('#answer-studio-open > summary').evaluate(x=>x.parentElement.open&&x===document.activeElement));
    await snap('expanded','#knowledge');
    await key('#answer-studio-open summary');
    await snap('category','#knowledge');
    await key('#faq-web > summary');
    await clear();
    await snap('collapsed','#knowledge');
    await snap('resources','#resources');
    assert.equal(p.url(),url);
    console.log('PASS',lang,width,'search, paging, reflow, topics, disclosures, reset');
  }
  await p.setViewportSize({width:390,height:900});
  await key('[data-intent=grow]');
  await p.locator('[value=presence]').press('Space');
  await act('company website');
  assert.equal(await items.first().getAttribute('target'),'_blank');
  await key('[data-action=language]');
  assert.equal(await input.inputValue(),'company website');
  assert.ok(await p.locator('[value=presence]').isChecked());
  if(process.env.HELP_SHOTS)await p.screenshot({path:process.env.HELP_SHOTS+'/'+lang+'-coexist.png',fullPage:true});
  await act(lang==='id'?'sistem absensi pegawai':'employee time tracking');
  assert.equal(await items.first().getAttribute('href'),'#answer-attendance');
  assert.ok(await p.locator('#no-match').isVisible());
  assert.match(await p.locator('#matches [role=status]').innerText(),/Topik terkait|Related topic/);
  await p.selectOption('#matches select','web');
  await act('employee time tracking');
  assert.equal(await items.count(),0);
  await clear();
  await act('unknownphrasexyz');
  await key('#no-match a[href="#assistant"]');
  assert.ok(await p.locator('[value=presence]').isChecked());
  await key('[data-action=reset]');
  await act('<script>alert(1)</script>');
  assert.equal(await items.count(),0);
  assert.equal(await p.locator('#matches script').count(),0);
  await clear();
  await input.fill('  ');
  await p.waitForTimeout(350);
  assert.ok(await p.locator('#matches').isHidden());
  await input.fill('ZuraClass');
  await items.first().waitFor();
  assert.equal(await items.first().getAttribute('href'),(lang==='id'?'/':'/en/')+'#channel');
  await clear();
  assert.deepEqual(traffic,['/assets/js/help/related.js']);
  assert.deepEqual(await p.evaluate(()=>[Object.keys(localStorage),sessionStorage.length,document.cookie]),[['zl_lang'],0,'']);
  assert.equal(p.url(),url);
  console.log('PASS',lang,'independence, keyboard, privacy, only static related-topic module loaded');
  await p.close();
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
