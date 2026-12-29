import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {routes} from '../assets/js/help/config.js';
import {copy,outcomes} from '../assets/js/help/copy.js';
import {destination} from '../assets/js/website-studio/whatsapp.js';
const origin='http://127.0.0.1:4311';
const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
const errors=[];
try{
 for(const lang of ['id','en'])for(const width of [390,768,1440]){
  const en=Number(lang==='en');
  const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce',isMobile:width<500,hasTouch:width<500});
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.origin===origin&&r.request().method()==='GET'&&!u.searchParams.has('answer'))return r.continue();
    errors.push(u.hostname);return r.abort();
  });
  const home=origin+(en?'/en':'')+'/gethelp/';
  await p.goto(home);
  const view=p.locator('[data-journey]');
  const press=async selector=>p.locator(selector).press('Enter');
  const act=k=>press('[data-action="'+k+'"]');
  const start=k=>press('[data-intent="'+k+'"]');
  const choose=k=>view.locator('input[value="'+k+'"]').press('Space');
  const shot=async key=>{
    const bad=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||
      [...document.querySelectorAll('#assistant :is(a,button,label,h2)')].some(x=>{
        const r=x.getBoundingClientRect();
        return r.width>0&&(r.left<0||r.right>innerWidth+.1||x.scrollWidth>x.clientWidth+1);
      }));
    assert.equal(bad,false,key+' '+lang+width);
    if(process.env.HELP_SHOTS && width!==768)
      await p.locator('#assistant').screenshot({path:process.env.HELP_SHOTS+'/'+lang+'-'+width+'-'+key+'.png'});
  };
  const check=async kind=>{
    assert.equal(await view.locator('[data-recommendation]').getAttribute('data-recommendation'),kind);
    assert.equal(await view.locator('h2').textContent(),outcomes[kind][en]);
    const urls=await view.locator('a').evaluateAll(as=>as.map(a=>a.getAttribute('href')));
    assert.ok(urls.includes(destination().href));
    if(routes[kind])assert.ok(urls.includes((en?'/en':'')+routes[kind]));
    else if(kind==='neutral')assert.deepEqual(urls,['#answer-map',destination().href]);
    else assert.deepEqual(urls,[destination().href]);
    assert.equal(p.url(),home);
    await shot(kind);
  };
  await shot('entry');
  await start('grow');
  await act('next');
  assert.equal(await view.locator('[role=alert]').textContent(),copy.invalid[en]);
  await choose('presence');
  await act('next');
  await choose('invisible');
  await act('language');
  assert.equal(await view.locator('h2').textContent(),copy.pain[1-en]);
  assert.ok(await view.locator('input:checked').count());
  await act('language');
  await shot('question');
  await act('back');
  assert.equal(await view.locator('input:checked').inputValue(),'presence');
  await act('next');
  await act('next');
  await choose('offline');
  await act('next');
  await act('skip');
  await act('skip');
  await check('DEV');
  await act('language');
  assert.equal(await view.locator('h2').textContent(),outcomes.DEV[1-en]);
  assert.equal(await view.locator('.hc-outcome a').first().getAttribute('href'),(en?'':'/en')+routes.studio);
  await act('language');
  await act('edit');
  await choose('outside');
  await act('next');
  await check('outside');
  await act('edit');
  await choose('improve');
  await act('next');
  assert.equal(await view.locator('input:checked').count(),0);
  await act('reset');
  const flows=[
    ['solution',['fragmented+repetitive','integrate','spreadsheets','custom','now'],'SYS'],
    ['products',[],'products'],['learn',['video'],'video'],['learn',['reading'],'reading'],
    ['support',['billing'],'support'],['talk',[],'talk'],['grow',['unsure','unsure'],'neutral'],
    ['solution',['slow_site','improve','existing_site','skip','skip'],'RED'],
    ['grow',['save_time','repetitive','spreadsheets','skip','planned'],'AUT'],
    ['grow',['ready','cashier','spreadsheets','ready_made'],'PROD'],
    ['solution',['slow_site','improve','offline'],'conflict'],
    ['solution',['fragmented','integrate','connected','limited'],'budget']
  ];
  for(const [intent,inputs,kind] of flows){
    await start(intent);
    for(const item of inputs){
      if(item==='skip'){await act('skip');continue}
      for(const token of item.split('+'))await choose(token);
      await act('next');
    }
    await check(kind);
    if(kind==='SYS')assert.equal(await view.locator('.hc-outcome a').last().textContent(),outcomes.AUT[en]);
    await act('reset');
  }
  const timing=await p.evaluate(()=>{
    const times=[];
    for(let i=0;i<50;i++){
      const t=performance.now();
      document.querySelector('[data-intent=solution]').click();
      document.querySelector('[data-journey]').getBoundingClientRect();
      times.push(performance.now()-t);
      document.querySelector('[data-action=reset]').click();
    }
    return times.sort((a,b)=>a-b)[47];
  });
  assert.deepEqual(await p.evaluate(()=>[Object.keys(localStorage),sessionStorage.length,document.cookie,location.search]),[['zl_lang'],0,'','']);
  // Fault injection restricted to a single local test DOM.
  await p.locator('[data-intent=talk]').evaluate(el=>el.dataset.intent='invalid');
  await start('invalid');
  await check('error');
  await act('reset');
  await start('products');
  assert.equal(await view.locator('h2').textContent(),outcomes.products[en]);
  console.log('PASS',lang,width,'all journeys, keyboard, recovery, privacy, warm p95 ms',timing);
  await p.close();
 }
 assert.deepEqual(errors,[]);
 console.log('PASS zero page or console errors, external requests or writes');
}finally{await b.close()}
