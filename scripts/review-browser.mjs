// Static server at :4173. All nonlocal requests intercepted. No remote writes.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright-core';
const base='http://127.0.0.1:4173', out=process.env.REVIEW_EVIDENCE;
const safari=process.env.WS_BROWSER==='webkit';
const browser=await (safari?webkit:chromium).launch({executablePath:safari?webkit.executablePath():'/usr/bin/chromium'});
const failures=[];
let posted=[],mode='ok',enabled=true,allowed=false,feed=[];
const samples=[1,2,3].map((n,i)=>({id:String(n),customer_name:'TEST DATA 0'+n,company_name:i?'':'TEST COMPANY',
  review_text:['TEST ONLY — A short sample for checking the layout of a featured client story.',
    'TEST ONLY — Contoh tampilan kartu ulasan dalam bahasa Indonesia.','TEST ONLY — Short layout sample.'][i],
  publication_consent:i!==1,rating:[4,1,3][i],language:i?'id':'en',service_type:['website-redesign','business-automation','other'][i],
  moderation_status:'pending',created_at:'2026-01-01',updated_at:'2026-01-01'}));
async function open(path,width=1440) {
  const page=await browser.newPage({viewport:{width,height:width<600?844:1040},reducedMotion:'reduce',
    hasTouch:width<600,isMobile:width<600});
  page.setDefaultTimeout(30000);
  page.on('pageerror',e=>failures.push(e.message));
  page.on('dialog',d=>d.accept());
  await page.route('**/*',async r=>{
    const req=r.request(), url=new URL(req.url());
    if(url.origin===base){
      if(url.pathname.endsWith('/reviews/config.js'))return r.fulfill({contentType:'text/javascript',
        body:"export const project='https://fixture.supabase.co', publishableKey='sb_publishable_fixture', siteKey='fixture',reviewEndpoint='https://zuralogic-review.appsheetube-official.workers.dev/api/submit-review', submissionsEnabled="+enabled});
      return r.continue();
    }
    if(!enabled && (url.hostname==='challenges.cloudflare.com' || ['fixture.supabase.co','zuralogic-review.appsheetube-official.workers.dev'].includes(url.hostname))) {
      failures.push('Network activity while submission disabled');
      return r.abort();
    }
    if(url.hostname==='challenges.cloudflare.com')return r.fulfill({contentType:'text/javascript',
      body:"window.turnstile={render:(s,o)=>{window.done=o.callback;done('mock');document.querySelector(s).textContent='TEST · Simulated verification';return 1},reset:()=>done('retry')}"});
    if(url.pathname.endsWith('/submit-review'))assert.equal(url.href,'https://zuralogic-review.appsheetube-official.workers.dev/api/submit-review');
    if(!['fixture.supabase.co','zuralogic-review.appsheetube-official.workers.dev'].includes(url.hostname))return r.fulfill({status:204});
    const json=(json,status=200)=>r.fulfill({status,json,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}});
    if(req.method()==='OPTIONS')return r.fulfill({headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type','Access-Control-Allow-Methods':'POST'}});
    const body=req.postDataJSON();
    switch(url.pathname.split('/').pop()){
      case 'submit-review':
        posted.push(body);
        await new Promise(resolve=>setTimeout(resolve,250));
        if(mode==='failed')return json({},503);
        return json({saved:true,request_id:mode==='wrong'?'wrong':body.request_id},201);
      case 'token':return json({access_token:'fixture',expires_in:3600});
      case 'review_queue':return allowed && req.headers().authorization==='Bearer fixture'?
        json({pending:samples.filter(x=>x.moderation_status==='pending').length,
          items:samples.filter(x=>(body.stars==null||x.rating===body.stars)&&(!body.service||x.service_type===body.service))}):json({},403);
      case 'review_moderate':{
        const row=samples.find(x=>x.id===body.entry_id);
        if(!allowed || (!row.publication_consent && body.action==='published')) return json(false);
        row.moderation_status=body.action;
        feed=samples.filter(x=>x.moderation_status==='published'&&x.publication_consent);
        return json(true);
      }
      case 'review_stories':return mode==='offline'?json({},503):json(feed);
      default:return json({});
    }
  });
  await page.goto(base+path);
  await page.evaluate(()=>document.fonts.ready);
  return page;
}
async function fits(p) {
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
    [...document.querySelectorAll('main input:not([hidden]),main select,main textarea')].every(x=>x.getBoundingClientRect().right<=innerWidth+1)));
}
async function capture(p,name,el) {
  if(!out || safari)return;
  const opt={path:out+'/'+name+'.png',animations:'disabled'};
  if(el)await el.screenshot(opt);else await p.screenshot({...opt,fullPage:true});
}
async function story(count,en=false,width=1440) {
  const p=await open(en?'/en/':'/',width);
  const section=p.locator('#client-stories');
  if(count){
    await section.waitFor();
    assert.equal(await section.locator('article').count(),count);
    assert.equal(await section.locator('blockquote').first().textContent(),feed[0].review_text);
    assert.equal(await section.locator('script,img').count(),0);
    assert(await section.evaluate(e=>e.nextElementSibling.nextElementSibling.id==='contact' && e.scrollWidth<=innerWidth));
    assert.equal(await section.locator('h2').evaluate(el=>getComputedStyle(el).color),'rgb(255, 255, 255)');
    if (out) await p.setViewportSize({width,height:Math.ceil((await section.boundingBox()).height)+260});
    await section.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    await p.waitForTimeout(250);
    await capture(p,'TEST-home-'+count+'-'+width,section);
  }else{
    await p.waitForTimeout(500);
    assert(await section.isHidden());
  }
  await p.close();
}
try {
  enabled=false;
  let p=await open('/review/?service=unknown',320);
  assert(await p.isDisabled('#feedback button'));
  await p.locator('#feedback').dispatchEvent('submit');
  assert.match(await p.textContent('.rv-status'),/belum tersedia/);
  assert.equal(await p.inputValue('select[name=service_type]'),'');
  await fits(p);await p.close();
  enabled=true;
  for(const [width,en,score] of [[390,false,1],[1440,true,2],[320,true,3],[412,false,4],[768,true,5]]){
    p=await open((en?'/en':'')+'/review/?service=website-redesign',width);
    const button=p.locator('#feedback button'), radios=p.locator('[name=rating]');
    assert.equal(await p.inputValue('[name=service_type]'),'website-redesign');
    assert.equal(await p.isChecked('[name=publication_consent]'),false);
    await button.click();assert.equal(posted.length,0);
    if(width<600) await radios.nth(score-1).tap();
    else {await radios.first().press('Space');for(let n=1;n<score;n++)await p.keyboard.press('ArrowRight');}
    assert.equal(await p.locator('.rv-stars .lit').count(),score);
    await fits(p);
    await p.mouse.move(1,1);
    await p.evaluate(()=>window.scrollTo(0,0));
    assert.equal(await p.locator('.rv-stars .lit').count(),score);
    if([390,1440].includes(width))await capture(p,'TEST-form-'+width);
    await p.fill('[name=customer_name]','TEST ONLY');
    await p.fill('textarea','<img src=x onerror=alert(1)>');
    if(score===1)for(mode of ['failed','wrong']){
      await button.click();
      await p.waitForFunction(()=>document.querySelector('.rv-status').textContent.includes('belum'));
      assert.equal(await p.inputValue('textarea'),'<img src=x onerror=alert(1)>');
      assert(await button.isEnabled());
    }
    mode='ok';
    await p.evaluate(()=>{const f=document.querySelector('#feedback');f.requestSubmit();f.requestSubmit();});
    await p.locator('#feedback[hidden]').waitFor({state:'attached'});
    assert.equal(posted.length,score===1?3:1);
    assert.equal(new Set(posted.map(x=>x.request_id)).size,1);
    assert.equal(posted[0].rating,score);assert.equal(posted[0].publication_consent,false);
    assert.equal(posted[0].language,en?'en':'id');
    posted=[];await p.close();console.log('PASS form',width,en?'EN':'ID',score);
  }
  if(!safari){
    p=await open('/review-admin/');
    const login=async()=>{await p.fill('[type=email]','fixture@example.invalid');await p.fill('[type=password]','fixture');await p.click('#moderator button');};
    await login();await p.waitForFunction(()=>document.querySelector('#gateMessage')?.textContent.includes('gagal'));
    assert(await p.isHidden('#protected'));allowed=true;await login();
    await p.locator('#items details').first().waitFor();
    assert.equal(await p.textContent('#pending'),'3');
    await p.locator('summary').first().click();await capture(p,'TEST-admin');
    await p.selectOption('#rating','1');await p.waitForFunction(()=>document.querySelectorAll('summary').length===1);
    await p.click('summary');assert(await p.isDisabled('.commands button:first-child'));
    await p.selectOption('#rating','');await p.waitForFunction(()=>document.querySelectorAll('summary').length===3);
    await p.selectOption('#service','website-redesign');await p.waitForFunction(()=>document.querySelectorAll('summary').length===1);
    await story(0);
    for(const [name,count] of [['Terbitkan',1],['Tarik publikasi',0]]){
      await p.click('summary');await p.getByRole('button',{name,exact:true}).click();
      await p.waitForFunction(n=>document.querySelector('#pending').textContent===String(n),3-count);
      await story(count,true);
    }
    await p.click('#out');await p.locator('#moderator').waitFor();assert(await p.isHidden('#protected'));await p.close();
    feed=samples.map(r=>({...r,publication_consent:true,moderation_status:'published'}));
    await story(3);await story(3,true,390);
    feed=[{...feed[0],review_text:'<script>throw Error()</script><img onerror=alert(1)>'}];
    await story(1,false,412);mode='offline';await story(0);
    console.log('PASS mocked moderator access, count, filters, consent, publish, withdrawal, logout, zero/one/multiple stories, markup as text, backend failure');
  }
  assert.deepEqual(failures,[]);
} finally {await browser.close();}
