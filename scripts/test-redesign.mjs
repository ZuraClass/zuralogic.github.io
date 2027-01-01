// Run with local static server on 4298. Intercept every external destination.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const req=createRequire(import.meta.url)
const origin='http://127.0.0.1:'+(process.env.RD_PORT||'4298')
const browser=await chromium.launch({executablePath:'/usr/bin/chromium'})
const bad=['','http://domain.id','https://localhost','https://127.0.0.1/','https://[::1]','https://192.168.0.20','https://169.254.169.254','https://10.0.0.3','https://0177.1','https://0x7f000001','https://host.local','https://test.internal','https://admin.home.arpa','https://user:pass@domain.id','https://domain.id:443','https://domain.id/a','https://domain.id/?personal','https://domain.id#fragment','https://domain.id/../','https://domain.id\n','https://example.com','https://dom ain.id','https://domain.id%0a','https://127.0.0.1.nip.io','javascript:1','data:text/html,hello','<script>','https://-bad.id','https://abc..id','https://a'.padEnd(280,'b')+'.id']
try{
 for(const lang of ['id','en'])for(const width of [390,1440,320,768,1024]){
  const p=await browser.newPage({viewport:{width,height:width===1440?1020:width===320?710:844},reducedMotion:'reduce',serviceWorkers:'block'})
  p.setDefaultTimeout(5000)
  const root=lang==='id'?'/':'/en/',route=root+'services/website-redesign/'
  const requests=[],errors=[]
  await p.context().route('**/*',r=>{
    const url=r.request().url();requests.push(url)
    return url.startsWith(origin+'/')&&r.request().method()==='GET'?r.continue():r.abort()
  })
  await p.addInitScript(()=>{window.mock=[];window.open=(...args)=>window.mock.push(args)})
  if(process.env.AXE)await p.addInitScript({path:req.resolve('axe-core/axe.min.js')})
  p.on('pageerror',e=>errors.push(e.message))
  const l=s=>p.locator(s),press=s=>l(s).press('Enter')
  async function shot(name,selector){
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   if(process.env.SHOTS&&[320,390,1440].includes(width)){
    const opts={path:process.env.SHOTS+'/'+lang+'-'+width+'-'+name+'.png',animations:'disabled'}
    if(selector){
     const box=await l(selector).boundingBox()
     const y=await p.evaluate(()=>scrollY)
     await p.screenshot({...opts,fullPage:true,clip:{...box,y:box.y+y}})
    }else await p.screenshot(opts)
   }
  }
  async function axe(){
   if(!process.env.AXE||![1440,390].includes(width))return
   const issues=await p.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target).slice(0,4)]))
   console.log('axe',lang,width,JSON.stringify(issues))
  }
  if(width===390||width===1440){
   await p.goto(origin+root)
   await l('footer a[href="'+route+'"]').first().click()
   await p.waitForURL(origin+route)
  }else await p.goto(origin+route)
  await p.waitForLoadState('load')
  await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('#redesign img')].map(i=>i.decode()))})
  await shot('hero');await axe()
  await press('.hero a[href="#redesign"]')
  assert(p.url().endsWith('#redesign'))
  assert(await l("#demo-1").isVisible())
  const dim=()=>l('.rd-scene:visible').evaluate(e=>[e.clientWidth,e.clientHeight])
  const size=await dim()
  for(const sector of ['bakery','workshop']){
   await press('[data-sector="'+sector+'"]')
   for(const stage of [0,1,2,1]){
    await press('[data-demo-tab="'+stage+'"]')
    assert.equal(await l('[data-demo-panel]:visible').count(),1)
    if(stage===2)continue
    assert.deepEqual(await dim(),size)
    assert.equal(await l('.rd-scene:visible').count(),1)
    assert(await l('.rd-scene:visible').evaluate(e=>e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1))
    await shot(sector+stage,'#redesign')
   }
  }
  await axe()
  await press('.rd-open')
  assert.equal(await l('#rd-topic').inputValue(),'workshop')
  const generic=await l('#rd-preview').innerText()
  assert(generic.includes(lang==='en'?'quote':'penawaran'))
  const network=requests.length
  await l('#rd-opt').check()
  const address=l('#rd-url')
  for(const value of bad){
   await address.fill(value)
   assert(await l('#rd-next').isDisabled()&&await l('#rd-confirm').isDisabled())
   assert.equal(await l('#rd-preview').innerText(),'')
  }
  const safe='https://contoh-toko.co.id/'
  await address.fill(safe)
  await l('#rd-confirm').check()
  await address.fill('https://contoh-lain.co.id/')
  assert(!await l('#rd-confirm').isChecked())
  await l('#rd-opt').uncheck()
  assert.equal(await address.inputValue(),'')
  assert.equal(await l('#rd-preview').innerText(),generic)
  await l('#rd-opt').check();await address.fill(safe);await l('#rd-confirm').check()
  assert.equal(await p.evaluate(()=>mock.length),0)
  assert.equal(await l('a[href*="contoh-toko"]').count(),0)
  assert(!await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage,document.cookie,location.href]).includes('contoh-toko')))
  const expected=await l('#rd-preview').innerText()
  assert(expected.endsWith(safe))
  await shot('consent');await axe()
  assert.equal(requests.length,network)
  await press('#rd-next')
  const calls=await p.evaluate(()=>mock)
  assert.equal(calls.length,1)
  const u=new URL(calls[0][0])
  assert.equal(u.origin+u.pathname,'https://wa.me/6282177755114')
  assert.equal(u.searchParams.get('text'),expected)
  assert.equal(calls[0][2],'noopener,noreferrer')
  await press('#rd-contact')
  assert.equal(await address.inputValue(),'')
  assert.equal(await l('#rd-topic').inputValue(),'')
  await l('#rd-confirm').check();await press('#rd-next')
  assert.equal(await p.evaluate(()=>mock.length),2)
  await press('.rd-open');await p.keyboard.press('Escape')
  assert(await l('.rd-open').evaluate(b=>b===document.activeElement))
  assert.deepEqual(errors,[])
  assert(!requests.some(s=>s.includes('contoh-toko')||s.includes('wa.me/')||/google-analytics|googletagmanager/.test(s)))
  console.log('PASS',lang,width,size,bad.length,'rejections; exact preview, optional origin, keyboard, no URL egress')
  await p.close()
 }
}finally{await browser.close()}
