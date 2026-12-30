// Run after npm run build. Keep every supported offer and region tied to the catalog.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
import vm from 'node:vm'
const context=vm.createContext({window:{}})
for(const file of ['locale','product-pages'])vm.runInContext(read('assets/js/'+file+'.js'),context)
const renderer=context.window.ZLProductPages
const shell=renderer.shellFrom(read('index.html'))
const records=JSON.parse(read('data/products.json')).products.filter(p=>p.published!==false)
const ids=new Set(['pmw9b1or1zyo','pmwatjv35rtz'])
for(const lang of ['id','en']){
 const prefix=lang==='en'?'en/':''
 const catalog=read(prefix+'products/index.html')
 for(const p of records.filter(p=>ids.has(p.id))){
  const page=read(prefix+'products/'+p.slug+'/index.html')
  const decision=renderer.decision(p,lang)
  const guide=decision.details
  assert(decision.rows&&page.includes(guide)&&page.includes(decision.intro))
  assert(catalog.includes('ZLProductPages?.decision(raw,LANG)'))
  assert(page.indexOf('checkout=1')<page.indexOf(guide))
  for(const locale of ['id','en'])for(const field of ['title','category','description','features','includes','terms']){
   const changed=structuredClone(p)
   const source=locale==='en'?changed.en:changed
   source[field]+=' QA-REVISION'
   const fallback=renderer.decision(changed,lang)
   assert(!fallback.rows&&fallback.details.includes('#support'))
   assert.match(fallback.intro,/konfirmasi syarat|confirm the terms/)
   const output=renderer.build(changed,records,shell,lang)
   assert(!output.includes(guide)&&output.includes(fallback.details))
   if(lang===locale&&['description','features','includes','terms'].includes(field))assert(output.includes('QA-REVISION'))
  }
  const priced={...p,promoPrice:123456,usdPromoPrice:8}
  const output=renderer.build(priced,records,shell,lang)
  assert(output.includes(guide)&&output.includes('Rp123.456')&&output.includes('US$8'))
  console.log(lang,p.id,'12 changes suppressed + price-only retained')
  assert.equal(guide.match(/<dt>/g).length,6)
  assert.match(guide,/printer/i)
  for(const hash of ['support','answer-setup']){
   assert(guide.includes('href="/'+prefix+'gethelp/#'+hash+'"'))
   assert(read(prefix+'gethelp/index.html').includes('id="'+hash+'"'))
  }
  assert(page.includes('/'+prefix+'products/?p='+p.slug+'&amp;checkout=1'))
  const offers=JSON.parse(page.split('<script type="application/ld+json">')[1].split('</script>')[0])['@graph'].find(x=>x['@type']==='Product').offers
  for(const [currency,price,url,host] of [['IDR',p.promoPrice||p.normalPrice,p.checkoutUrl,'zurastore.myr.id'],['USD',p.usdPromoPrice||p.usdNormalPrice,p.lemonCheckoutUrl,'zuralogic.gumroad.com']]){
   assert.equal(+offers.find(o=>o.priceCurrency===currency).price,+price)
   assert.equal(new URL(url).hostname,host)
   console.log(lang,p.id,currency,price,new URL(url).hostname)
  }
 }
 for(const service of ['business-systems','automation','website-development','website-redesign']){
  const page=read(prefix+'services/'+service+'/index.html')
  assert.equal(page.split('class="buyer-scope"').length,2)
  assert(page.includes('href="#inquiry"'))
  assert(page.indexOf('class="buyer-scope"')<page.indexOf('class="zl-lead-proof"'))
  assert(page.includes('https://wa.me/6282177755114'))
 }
}
console.log('PASS buyer contracts')

// Check the initial response without executing any catalog JavaScript.
for(const lang of ['id','en']){
 const L=context.window.ZLLocale
 const html=read((lang==='en'?'en/':'')+'products/index.html')
 const slot=s=>s.split('<!--catalog-links-->')[1].split('<!--end-catalog-links-->')[0]
 const paths=s=>Array.from(slot(s).matchAll(/href="([^"]+)"/g),m=>m[1])
 assert.equal(renderer.catalogIndex(html,records,lang),html)
 assert.deepEqual(paths(html),records.map(p=>(lang==='en'&&L.complete(p)?'/en':'')+renderer.href(p)))
 for(const path of paths(html))assert(read(path.slice(1)+'index.html').includes('rel="canonical" href="https://zuralogic.com'+path+'"'))
 const extra={id:'example',slug:'example',published:true,title:'Contoh <b> & $1',en:{title:'Example <b> & $1',category:'Demo',description:'Demo'}}
 const draft={...extra,slug:'hidden',id:'hidden',published:false}
 const render=list=>renderer.catalogIndex(html,list,lang)
 const sample=render([...records,extra,draft])
 assert.equal(paths(sample).length,records.length+1)
 assert.equal(paths(sample).at(-1),(lang==='en'?'/en':'')+'/products/example/')
 assert(slot(sample).includes((lang==='en'?'Example':'Contoh')+' &lt;b&gt; &amp; $1'))
 assert(!slot(sample).includes('hidden'))
 assert.deepEqual(paths(render([draft])),[])
 assert.deepEqual(paths(render([{...extra,en:null}])),['/products/example/'])
 assert.throws(()=>renderer.catalogIndex('',[],lang))
 console.log('PASS initial HTML, canonical destinations, future product, escaping, draft and missing translation',lang)
}
