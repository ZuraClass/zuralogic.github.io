// Browser -> real handler -> local SQL -> moderation -> homepage.
// Replace only hosted boundaries (Auth, challenge, gateway and PostgREST transport).
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
export async function integration({db,sql,call,post,stories,actor}){
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
  try {
    const p=await browser.newPage({reducedMotion:'reduce'});
    const base='http://127.0.0.1:4173';
    const message='TEST ONLY <img src=x onerror=alert(1)> & original punctuation.';
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('dialog',d=>d.accept());
    await p.route('**/*',async r=>{
      const req=r.request(), url=new URL(req.url());
      if (url.origin===base) {
        if (url.pathname.endsWith('/reviews/config.js')) return r.fulfill({contentType:'text/javascript',
          body:"export const project='https://fixture.supabase.co',publishableKey='sb_publishable_fixture',siteKey='fixture',reviewEndpoint='https://zuralogic-review.appsheetube-official.workers.dev/api/submit-review', submissionsEnabled=true"});
        return r.continue();
      }
      if(url.hostname==='challenges.cloudflare.com')return r.fulfill({contentType:'text/javascript',
        body:"window.turnstile={render:(s,o)=>{window.renew=()=>o.callback('fixture');window.renew();return 1},reset:id=>{if(id!==1)throw Error('widget');window.renew()}}"});
      if(url.pathname.endsWith('/submit-review'))assert.equal(url.href,'https://zuralogic-review.appsheetube-official.workers.dev/api/submit-review');
      if(!['fixture.supabase.co','zuralogic-review.appsheetube-official.workers.dev'].includes(url.hostname))return r.fulfill({status:204});
      const headers={'Access-Control-Allow-Origin':base,'Access-Control-Allow-Headers':'authorization,apikey,content-type','Access-Control-Allow-Methods':'POST'};
      if(req.method()==='OPTIONS')return r.fulfill({headers});
      const body=req.postDataJSON();
      const ok=(json,status=200)=>r.fulfill({status,headers,json});
      const rpc=url.pathname.split('/').pop();
      if(rpc==='submit-review'){
        await db.exec('set role service_role');
        const result=await post(body);
        return ok(await result.json(),result.status);
      }
      if(rpc==='review_stories'){
        await db.exec('set role anon');
        return ok(await stories());
      }
      if(rpc==='token')return ok({access_token:'fixture',expires_in:3600});
      if(req.headers().authorization!=='Bearer fixture')return ok({},403);
      await db.exec('set role authenticated');
      await sql("select set_config('test.actor',$1,false)",[actor]);
      if(rpc==='review_queue')return ok(await call('review_queue($1,$2,$3)',[body.stars,body.service,body.page_no]));
      if(rpc==='review_moderate')return ok(await call('review_moderate($1,$2,$3)',[body.entry_id,body.action,body.version_at]));
      return ok({},404);
    });
    await p.goto(base+'/en/review/?service=website-redesign');
    await p.locator('[name=rating]').first().press('Space');
    await p.fill('[name=customer_name]','TEST ONLY');
    await p.fill('textarea',message);
    await p.check('[name=publication_consent]');
    await p.click('#feedback button');
    await p.locator('#feedback[hidden]').waitFor({state:'attached'});
    await db.exec('set role anon');
    assert.deepEqual(await stories(),[]);
    async function admin(action) {
      await p.goto(base+'/review-admin/');
      await p.fill('[type=email]','test@example.invalid');
      await p.fill('[type=password]','fixture');
      await p.click('form button');
      await p.click('summary');
      assert.equal(await p.textContent('blockquote'),message);
      await p.getByRole('button',{name:action,exact:true}).click();
      await p.waitForFunction(()=>document.querySelector('#notice').textContent==='Status diperbarui.');
    }
    await admin('Terbitkan');
    await p.goto(base+'/');
    await p.locator('#client-stories').waitFor();
    assert.equal(await p.textContent('#client-stories blockquote'),message);
    assert.equal(await p.locator('#client-stories img').count(),0);
    assert.equal(await p.locator('#client-stories [role=img]').getAttribute('aria-label'),'1 / 5');
    await admin('Tarik publikasi');
    const response=p.waitForResponse(r=>r.url().endsWith('/review_stories') && r.request().method()==='POST');
    await p.goto(base+'/en/');
    assert.deepEqual(await (await response).json(),[]);
    assert(await p.isHidden('#client-stories'));
    assert.deepEqual(errors,[]);
    console.log('PASS Chromium → handler → PostgreSQL pending → admin publication → one-star story, literal HTML → withdrawal');
  } finally {await browser.close();}
}
