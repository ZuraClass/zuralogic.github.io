// Serve the static build on localhost:4351. Requires Playwright Core, Chromium and axe-core.
import {chromium} from 'playwright-core'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const origin='http://127.0.0.1:'+(process.env.BS_PORT||4351)
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
const shots=process.env.BS_SHOTS
const axe=createRequire(import.meta.url).resolve('axe-core/axe.min.js')
try{
for(const lang of ['id','en']){
 const home=origin+(lang==='id'?'/':'/en/'),url=home+'services/business-systems/'
 for(const width of [390,1440,320,768,1024]){
  const page=await browser.newPage({viewport:{width,height:width>800?1080:844},serviceWorkers:'block',reducedMotion:'reduce'})
  page.setDefaultTimeout(7000)
  const l=s=>page.locator(s),key=k=>page.keyboard.press(k),requests=[],errors=[]
  let testing=false
  page.on('pageerror',err=>errors.push(err.message))
  await page.route('**/*',r=>{
   const u=new URL(r.request().url())
   // Chromium may finish the site's standard favicon after the first interaction.
   const icon=u.href===origin+'/contents/favicon.png' && r.request().method()==='GET'
   if(testing && icon) console.log('Local favicon',lang,width)
   if((testing && !icon) || /googletag|analytics|wa\.me/.test(u.hostname))requests.push(u.pathname)
   return u.origin===origin&&r.request().method()==='GET'?r.continue():r.abort()
  })
  await page.addInitScript(()=>{window.mock=[];window.open=(...args)=>window.mock.push(args)})
  const scan=[390,1440].includes(width)
  if(scan)await page.addInitScript({path:axe})
  await page.goto(home)
  await l('a[data-footer-id][href="'+url.slice(origin.length)+'"]').first().click()
  await page.waitForURL(url)
  await l('#bs-live').waitFor()
  await page.evaluate(()=>document.fonts.ready)
  const capture=async(name,selector)=>{
   if(!shots||!scan)return
   const path=shots+'/'+lang+'-'+width+'-'+name+'.png'
   if(selector){
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
    const clip=await l(selector).boundingBox()
    await page.screenshot({path,clip,fullPage:true})
   }else await page.screenshot({path})
  }
  await capture('hero')
  const audit=async name=>{
    if(!scan)return
    const issues=await page.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))
    console.log('axe',width,lang,name,JSON.stringify(issues))
    assert.deepEqual(issues,[])
  }
  await audit('page')
  await l('#bs-try').focus();await key('Enter')
  assert(await l('#business-studio').evaluate(e=>document.activeElement===e))
  await key('Tab')
  assert(await l('[data-demo-tab="0"]').evaluate(e=>document.activeElement===e))
  const panel=i=>l('#demo-'+i)
  const fill=(id,v)=>l('#bs-'+id).fill(String(v))
  const result=()=>l('.bs-result:visible').innerText()
  const matches=async re=>assert.match(await result(),re)
  const invalid=async()=>{assert.equal(await l('.bs-result:visible').count(),0);assert(await l('.bs-error:visible').isVisible())}
  const reset=()=>l('.bs-reset:visible').click()
  const check=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#business-studio,.bs-card,.bs-tabs,#bs-dialog')].every(e=>e.scrollWidth<=e.clientWidth+1)))
  const choose=async i=>{
   await l('[data-demo-tab="'+i+'"]').focus();await key('Space')
   assert(await panel(i).isVisible());assert.equal(await l('[data-demo-panel]:visible').count(),1)
   await check()
  }
  const links=await l('.bs-products a').evaluateAll(links=>links.map(a=>a.href))
  assert.equal(links.length,2)
  for(const link of links){
   assert(link.startsWith(home+'products/'))
   assert.equal((await page.request.get(link)).status(),200)
  }
  testing=true
  await check();await matches(/90%/);await matches(/10%/);await matches(/\n0 kg/)
  assert.equal(await l('#demo-0 h3').innerText(),lang==='id'?'Hasil satu proses produksi':'Batch yield')
  assert((await result()).includes(lang==='id'?'100 kg bahan → Hasil baik (%)':'100 kg input → Yield'))
  assert(!/↗/.test(await l('.bs-products').textContent()+await l('#bs-send').textContent()))
  await capture('production','#business-studio')
  await fill('good',80);await matches(/80%/);await matches(/10 kg\n/)
  await capture('gap','#business-studio')
  await choose(1);await choose(0);assert.equal(await l('#bs-good').inputValue(),'80')
  for(const v of ['',0,-1,'abc','Infinity','1e3','2.666','9999999999999999',99]){
   await reset();await fill('input',v);await invalid()
   assert(await l('#bs-input').evaluate(e=>e===document.activeElement))
  }
  await reset();await fill('good','89,99');await fill('reject','10.01');await matches(/89[,.]99%/)
  await fill('reject','10.02');await invalid()
  await reset();await fill('good',0);await matches(/\n0%/)
  await reset();await matches(/90%/)
  await choose(1);await matches(/38/);await matches(/-2/);await matches(/rendah|Low/)
  await capture('inventory','#business-studio')
  await fill('out',151);await invalid();await fill('out','0.1');await invalid()
  await fill('out',110);await matches(/rendah|Low/);await fill('out',109);await matches(/di atas|exceeds/)
  await fill('actual',41);await matches(/book\n0|buku\n0/)
  await reset();await matches(/-2/)
  await choose(2);await matches(lang==='id'?/Rp68.000/:/IDR 68,000/)
  await capture('sales','#business-studio')
  await fill('qty0',13);await invalid();await fill('qty0',12);await fill('price0',1000000000);await invalid()
  await fill('price0',999999999);await matches(/12[.,]000[.,]017[.,]988/)
  await fill('qty1',9);await invalid();await reset();await matches(/68[.,]000/)
  await choose(3);await matches(/1 \/ 3/)
  await l('#bs-check1').selectOption('check');await matches(/2 \/ 3/);await matches(/sabuk|belt/)
  await capture('inspection','#business-studio')
  await l('#bs-check0').selectOption('ok');await l('#bs-check1').selectOption('ok');await matches(/0 \/ 3/)
  await reset();await matches(/1 \/ 3/)
  for(const i of [3,2,1,0]){
    await choose(i)
    await l('.bs-talk:visible').click();await check()
    assert.equal(await l('#bs-topic').inputValue(),String(i))
    assert(await l('#bs-send').isDisabled())
    assert(!/\d/.test(await l('#bs-preview').innerText()))
    await l('#bs-ok').check()
    if(!i){await capture('preview');await audit('dialog')}
    await l('#bs-topic').selectOption('')
    assert(await l('#bs-send').isDisabled())
    await key('Escape');assert(await l('.bs-talk:visible').evaluate(e=>e===document.activeElement))
  }
  await l('#bs-direct').click()
  assert.equal(await l('#bs-topic').inputValue(),'')
  assert(!await l('#bs-ok').isChecked())
  await l('#bs-topic').selectOption('0')
  const preview=await l('#bs-preview').innerText()
  await l('#bs-ok').check();await l('#bs-ok').uncheck();assert(await l('#bs-send').isDisabled())
  await l('#bs-ok').check();await l('#bs-send').click()
  const mock=await page.evaluate(()=>window.mock)
  assert.equal(mock.length,1)
  const dest=new URL(mock[0][0])
  assert.equal(dest.origin+dest.pathname,'https://wa.me/6282177755114')
  assert.deepEqual([...dest.searchParams],[['text',preview]])
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  console.log('PASS',lang,width,'4 scenarios, bounds, switch, reset, keyboard, consent, WA mock, zero interaction requests')
  await page.close()
 }
 for(const mode of ['nojs','business-studio.js','services.js']){
  const p=await browser.newPage({javaScriptEnabled:mode!=='nojs'})
  await p.route('**/*',r=>r.request().url().startsWith(origin+'/')&&!r.request().url().includes('/'+mode)?r.continue():r.abort())
  await p.goto(url)
  if(mode==='services.js'){
   await p.click('[data-demo-tab="3"]');assert(await p.isVisible('#demo-3'))
  }else assert(await p.isVisible('#bs-fallback a'))
  assert((await p.getAttribute('#bs-direct','href')).startsWith('https://wa.me/6282177755114?'))
  await p.close();console.log('fallback PASS',lang,mode)
 }
}
}finally{await browser.close()}
