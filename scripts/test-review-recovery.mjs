// No network passthrough. Synthetic origin served entirely from a local build.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import path from 'node:path';
const root=path.resolve(process.argv[2]||'.'),out=process.env.SHOTS;
const site='https://zuralogic.com',callback=site+'/admin/recovery/';
const link=callback+'?code=01234567-1234-1234-1234-012345678901';
const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
try{
for(const width of [390,320,1440]){
  const ctx=await b.newContext({viewport:{width,height:width===320?680:888},serviceWorkers:'block'});
  let mode='',challenge='',writes=0,exchanges=0,roles=0,logout=0,requests=0;
  const errors=[];
  ctx.on('page',page=>{
    page.on('pageerror',()=>errors.push('page error'));
    page.on('console',msg=>{if(/synthetic|dummy@|01234567/.test(msg.text())) errors.push('console');});
  });
  await ctx.route('**/*',async r=>{
    const req=r.request(),u=new URL(req.url()),p=u.pathname;
    if(u.origin===site && req.method()==='GET'){
      const file=path.join(root,p,p.endsWith('/')?'index.html':'');
      if(file.startsWith(root+'/') && !p.includes('favicon')) return r.fulfill({path:file});
      return r.fulfill({status:404});
    }
    assert.equal(u.origin,'https://unrcmdqzchicznoktbjl.supabase.co');
    const json=(json,status=200)=>r.fulfill({json,status,headers:{'Access-Control-Allow-Origin':site}});
    assert(!req.headers().referer);
    const body=req.postDataJSON();
    if(mode==='offline') return r.abort();
    if(p==='/auth/v1/recover'){
      requests++;
      assert.equal(u.searchParams.get('redirect_to'),callback);
      assert.equal(body.code_challenge_method,'s256');
      challenge=body.code_challenge;
      return json({},mode==='limit'?429:mode==='unknown'?400:200);
    }
    if(p==='/auth/v1/token'){
      if(u.search==='?grant_type=pkce'){
        exchanges++;
        const match=createHash('sha256').update(body.code_verifier).digest('base64url')===challenge;
        assert.equal(match,mode!=='mismatch');
        if(!match||['expired','reused','bad'].includes(mode)) return json({},400);
      } else {
        assert.equal(u.search,'?grant_type=password');
        if(mode==='invalid') return json({},400);
      }
      return json({access_token:'synthetic',refresh_token:'synthetic-refresh',expires_in:mode==='timeout'?1:3600});
    }
    assert.equal(req.headers().authorization,'Bearer synthetic');
    if(p==='/rest/v1/rpc/review_queue'){
      if(mode!=='loginDenied') assert.deepEqual(body,{stars:0,page_no:0,service:null});
      roles++;
      return json({items:[],pending:777},['loginDenied','denied'].includes(mode)?403:200);
    }
    if(p==='/auth/v1/user'){
      assert.equal(req.method(),'PUT');writes++;
      assert.deepEqual(Object.keys(body),['password']);
      return json({},mode==='weak'?422:200);
    }
    if(p==='/auth/v1/logout'&&u.search==='?scope=local'){logout++;return json({});}
    errors.push(p);return r.abort();
  });
  const p=await ctx.newPage(),q=await ctx.newPage();
  for(const page of [p,q]) page.setDefaultTimeout(3500);
  async function shot(page,name){
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(out) await page.screenshot({path:out+'/'+width+'-'+name+'.jpg',fullPage:true});
  }
  await p.goto(site+'/review-admin/');
  await p.waitForSelector('#moderator');
  await shot(p,'login');
  if(width===390) for(mode of ['invalid','loginDenied','offline']){
    await p.fill('#moderator input[type=email]','dummy@example.invalid');
    await p.fill('#moderator input[type=password]','synthetic');
    await p.click('#moderator button');
    await p.getByText({invalid:/Masuk gagal/,loginDenied:/izin moderator gagal/,offline:/Koneksi atau/}[mode]).waitFor();
  }
  await p.locator('#moderator a').focus();
  await p.keyboard.press('Enter');
  await p.waitForURL(callback);
  await shot(p,'request');
  async function ask(kind='',expect='Jika akun'){
    mode=kind;
    await p.goto(callback);
    await p.fill('input[type=email]','dummy@example.invalid');
    await p.click('#request button');
    await p.getByText(expect).waitFor();
    return p.textContent('#notice');
  }
  const cleanHub=async page=>assert(await page.evaluate(()=>!sessionStorage.length&&document.querySelector('#protected').hidden));
  const clean=async()=>{
    assert.equal(q.url(),callback);
    assert(await q.evaluate(()=>!localStorage.length&&!sessionStorage.length&&!document.cookie&&!document.body.innerText.includes('777')));
  };
  async function save(confirm='synthetic'){
    await q.locator('#update input').first().fill('synthetic');
    await q.locator('#update input').last().fill(confirm);
    await q.click('#update button');
  }
  await p.fill('#request input','x');await p.click('#request button');assert.equal(requests,0);
  const ack=await ask();
  await shot(p,'ack');
  await q.goto(link);await q.getByText('Akses moderator terverifikasi.').waitFor();
  await clean();await shot(q,'update');
  await save('other');await q.getByText(/harus sama/).waitFor();assert.equal(writes,0);
  mode='weak';await save();await q.getByText(/ditolak/).waitFor();
  mode='';const old=logout;await save();await q.getByText(/Silakan masuk kembali/).waitFor();
  assert.equal(logout,old+1);assert.equal(writes,2);assert(roles>=3);await clean();await shot(q,'done');
  await q.reload();await q.waitForSelector('#request');assert(!await q.isVisible('#update'));
  console.log(width,'PASS keyboard, invalid address, same-profile new tab PKCE, role, mismatch, policy, save, logout, cleanup, reload');
  if(width===390){
    assert.equal(await ask('unknown'),ack);
    await ask('offline','Pemulihan tidak tersedia');await ask('limit','Terlalu banyak');
    await ask();await p.evaluate(()=>{const k=localStorage.key(0);localStorage.setItem(k,JSON.stringify({...JSON.parse(localStorage.getItem(k)),until:0}));});
    await q.goto(link);await q.getByText(/Tautan tidak valid/).waitFor();await clean();
    await ask();
    for(const url of [link+'&next=https://example.invalid',link+'&code=x',callback+'#access_token=synthetic',callback+'?error=expired',link]){
      await q.goto('about:blank');await q.goto(url);await q.getByText(/Tautan tidak valid/).waitFor();await clean();
    }
    assert.equal(exchanges,1);
    await q.goto(callback+'#access_token=synthetic');await q.waitForURL(callback);await q.waitForSelector('#request');await clean();
    for(const kind of ['bad','expired','reused','mismatch','denied','timeout','offline']){
      await ask();mode=kind;
      if(kind==='mismatch') await p.evaluate(()=>{const k=localStorage.key(0);localStorage.setItem(k,JSON.stringify({...JSON.parse(localStorage.getItem(k)),verifier:'x'.repeat(56)}));});
      await q.goto(link);
      await q.getByText(kind==='denied'?/tidak dapat dikonfirmasi/:kind==='offline'?/Pemulihan tidak tersedia/:/Tautan tidak valid/).waitFor();
      await clean();assert(!await q.isVisible('#update'));
    }
    await ask();await q.goto(link);await q.waitForSelector('#update');mode='denied';
    await save();await q.getByText(/tidak dapat dikonfirmasi/).waitFor();assert.equal(writes,2);
    await ask();await q.goto(link);await q.waitForSelector('#update');
    await q.evaluate(()=>sessionStorage.setItem('zl.moderator.v1',JSON.stringify({token:'synthetic',until:Date.now()+50000})));
    await q.click('a');await q.waitForURL(site+'/admin/');await q.waitForSelector('#moderator');await cleanHub(q);await q.goBack();await q.waitForSelector('#request');await clean();
    console.log('PASS login invalid/403/network, unknown, throttle, redirect, expired/used/bad/missing/wrong verifier, expiry, revoked, back, no signup');
  }
  assert.deepEqual(errors,[]);
  await ctx.close();
}
} finally {await b.close();}
