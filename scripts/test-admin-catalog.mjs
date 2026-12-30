import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({executablePath:'/usr/bin/chromium'})
try{
for(const remember of [false,true]){
 const p=await b.newPage()
 p.setDefaultTimeout(12000)
 const base='http://127.0.0.1:4173',head='a'.repeat(40)
 let sub='fixture-A',gets=0,patch=0,tree=false
 await p.route('**/*',r=>{
  const q=r.request(),u=new URL(q.url()),reply=json=>r.fulfill({json})
  if(u.origin===base&&q.method()==='GET')return r.continue()
  if(u.hostname==='unrcmdqzchicznoktbjl.supabase.co'){
   if(u.pathname==='/auth/v1/token')return reply({access_token:'test.'+Buffer.from(JSON.stringify({sub})).toString('base64url')+'.mock',expires_in:3600})
   if(u.pathname==='/rest/v1/rpc/review_queue')return reply({items:[],pending:0})
   if(u.pathname==='/auth/v1/logout')return r.fulfill({status:204})
  }
  if(u.hostname!=='api.github.com')return r.abort()
  assert.equal(sub,'fixture-A');assert.equal(q.headers().authorization,'Bearer offline-fixture')
  if(q.method()==='GET'){
   gets++
   const f=u.pathname.split('/contents/')[1]
   if(f){
    assert(['data/products.json','data/product-pages.json','index.html','sitemap.xml','products/index.html','en/products/index.html'].includes(f))
    return r.fulfill({body:fs.readFileSync('./'+f)})
   }
   if(u.pathname.includes('/trees/'))return reply({tree:[]})
   return reply({object:{sha:head},tree:{sha:head}})
  }
  if(u.pathname.endsWith('/trees')){
   const data=q.postDataJSON().tree
   assert(JSON.parse(data.find(f=>f.path==='data/products.json').content).products.some(x=>!x.published))
   assert(data.some(f=>f.path==='sitemap.xml'))
   tree=true
  }
  if(q.method()==='PATCH'){assert(tree);assert.equal(q.postDataJSON().force,false);patch++}
  return reply({sha:'b'.repeat(40)})
 })
 const login=async()=>{
  await p.goto(base+'/catalog/')
  await p.fill('#moderator input[type=email]','test@example.invalid')
  await p.fill('#moderator input[type=password]','synthetic')
  await p.click('#moderator button')
  await p.waitForURL(base+'/catalog/')
 }
 await p.goto(base+'/admin/')
 await p.evaluate(()=>{localStorage.setItem('zl_catalog_conn_t','unbound');localStorage.setItem('zl_catalog_conn',JSON.stringify({owner:'a',repo:'b'}))})
 await login()
 await p.waitForSelector('#cToken');assert.equal(gets,0)
 for(const [id,value] of Object.entries({cOwner:'Fixture',cRepo:'sandbox',cBranch:'test',cToken:'offline-fixture'}))await p.fill('#'+id,value)
 await p.setChecked('#cRemember',remember)
 await p.click('#connectForm button[type=submit]')
 await p.waitForSelector('[data-act=edit]')
 await p.reload();await p.waitForSelector('[data-act=edit]')
 await p.locator('[data-act=toggle]').first().click()
 await p.getByText(/Produk disembunyikan/).waitFor()
 assert.equal(patch,1)
 await p.goto(base+'/admin/');await p.click('#out');await p.waitForSelector('#moderator')
 sub='fixture-B';const prev=gets;await login();await p.waitForSelector('#cToken')
 assert.equal(await p.inputValue('#cToken'),'');assert.equal(gets,prev)
 console.log('PASS legacy unbound ignored, same moderator reload, intercepted catalog edit and nonforce publication, second moderator isolated; remember',remember)
 await p.close()
}
}finally{await b.close()}
