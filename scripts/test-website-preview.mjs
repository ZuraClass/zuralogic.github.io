// Run from a static server at 4173. WS_BROWSER=firefox or webkit for extra engines.
import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright-core';
import { samples } from '../assets/js/website-studio/preview-content.js';
import { pagePart } from '../assets/js/website-studio/preview-sections.js';
import { industry, pages } from '../assets/js/website-studio/registry.js';

assert.deepEqual(Object.keys(samples),Object.keys(industry));
for (const id of Object.keys(pages).slice(1)) assert(pagePart(id),id);
const engine=process.env.WS_BROWSER || 'chromium';
const browser=await ({chromium,firefox,webkit})[engine].launch(engine==='chromium'?{executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'}:{});
const base='http://127.0.0.1:4173';
const failures=[];
const urls=[];
const widths=[320,375,390,768,1024,1280,1440,1920];
const devices={desktop:1440,tablet:768,phone:390};
const path=locale=>base+(locale==='en'?'/en':'')+'/services/website-development/';
const frame=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
async function open(locale,width,fail=false) {
  const p=await browser.newPage({viewport:{width,height:920},reducedMotion:'reduce'});
  p.setDefaultTimeout(9000);
  p.on('pageerror',e=>failures.push(e.message));
  p.on('popup',()=>failures.push('Unexpected popup'));
  await p.route('**/*',r=>{
    const req=r.request(), url=new URL(req.url());
    if(url.origin!==base || req.method()!=='GET' || req.postData() || url.href.includes('TestMarker')) {
      failures.push(req.url());
      return r.abort();
    }
    urls.push(url.pathname);
    if(fail && url.pathname.endsWith('/other.webp')) return r.abort();
    return r.continue();
  });
  await p.goto(path(locale));
  return p;
}
function hostStyles(p) {
  return p.evaluate(()=>['#nav','.lab.nala','.hero .btn','.zl-site-footer','#ws-name'].map(q=>{
    const style=getComputedStyle(document.querySelector(q));
    return [style.color,style.backgroundColor,style.fontFamily,style.borderRadius,style.display];
  }));
}
async function checkLayout(p,device) {
  await frame(p);
  const result=await p.locator('.ws-preview .frame').evaluate(el=>{
    const site=el.firstChild;
    return [el.offsetWidth,getComputedStyle(site.querySelector('.hero')).gridTemplateColumns.split(' ').length,
      getComputedStyle(site.querySelector('.hamburger')).display,document.documentElement.scrollWidth<=innerWidth,
      site.scrollWidth<=site.clientWidth+1];
  });
  assert.deepEqual(result,[devices[device],device==='phone'?1:2,device==='desktop'?'none':'block',true,true],JSON.stringify(result));
}
async function live(locale,width) {
  const p=await open(locale,width);
  const app=p.locator('#ws-app'), preview=app.locator('.ws-preview');
  const field=id=>app.locator('#ws-'+id);
  const control=id=>preview.locator('[data-command="'+id+'"]').first();
  const selectDevice=async id=>{
    await preview.locator('[data-command=device][data-value='+id+']').click();
    await checkLayout(p,id);
  };
  const mobile=width<=960;
  const start=urls.length;
  await p.locator('[aria-controls=ws-app]').click();
  await field('name').waitFor();
  const styles=await hostStyles(p);
  await field('name').fill('TestMarker <b>River</b>');
  await field('industry').selectOption('hospitality');
  if (mobile) {
    assert(!urls.slice(start).some(url=>url.endsWith('/preview.js')));
    await app.locator('[data-action=preview]').click();
  }
  await preview.locator('.site').waitFor();
  await frame(p);
  assert.equal(await preview.locator('.name').first().textContent(),'TestMarker <b>River</b>');
  assert.equal(await preview.locator('.name b').count(),0);
  if (!mobile) {
    const img=await preview.locator('.hero img').elementHandle();
    await field('name').fill('TestMarker edited');
    await frame(p);
    assert(await img.evaluate(el=>el.isConnected));
    assert.equal(await preview.locator('.name').first().textContent(),'TestMarker edited');
    await field('name').fill('TestMarker <b>River</b>');
  }
  assert.equal(await preview.locator('.hero img').getAttribute('src'),'/assets/lab/nala-villa.webp');
  assert((await preview.locator('.disclaimer').innerText()).startsWith(locale==='id'?'Pratinjau ini':'This preview'));
  for (const id of Object.keys(devices)) await selectDevice(id);
  await control('expand').press('Enter');
  await preview.locator('dialog[open]').waitFor();
  await p.keyboard.press('Tab');
  assert(await preview.evaluate(el=>!!el.shadowRoot.activeElement?.closest('dialog')));
  const first=preview.locator('.picker button').first();
  await first.focus();
  await p.keyboard.press('Shift+Tab');
  assert(await preview.evaluate(el=>!!el.shadowRoot.activeElement?.closest('dialog')));
  await p.keyboard.press('Tab');
  assert(await first.evaluate(el=>el.matches(':focus')));
  await control('read').click();
  await frame(p);
  assert(await preview.locator('.frame').evaluate(el=>el.offsetWidth<=el.parentElement.clientWidth+1));
  await p.keyboard.press('Escape');
  await preview.locator('dialog[open]').waitFor({state:'hidden'});
  assert(await control('expand').evaluate(el=>el.matches(':focus')));
  await app.locator('.ws-tools select').selectOption(locale==='en'?'id':'en');
  await frame(p);
  assert.equal(await preview.locator('[data-value=phone]').first().getAttribute('aria-pressed'),'true');
  assert.equal(await preview.locator('.name').first().textContent(),'TestMarker <b>River</b>');
  if (mobile) await app.locator('[data-action=configure]').click();
  assert.deepEqual(await hostStyles(p),styles);
  assert.equal(p.url(),path(locale));
  assert(await p.evaluate(()=>!JSON.stringify([localStorage,sessionStorage,history.state,document.cookie]).includes('TestMarker')));
  await p.close();
  console.log('PASS',engine,locale,width,'live, devices, expand, keyboard, locale, isolation');
}

async function library(locale) {
  const p=await open(locale,1660,true);
  await p.locator('[aria-controls=ws-app]').click();
  const host=p.locator('.ws-preview');
  await host.locator('.missing').waitFor();
  // Separate fixture consumes actual normalized store snapshots, without a production test hook.
  await p.evaluate(async locale=>{
    const dir='/assets/js/website-studio/';
    const [{mountPreview},{createStore,snapshot},reg]=await Promise.all(
      ['preview','store','registry'].map(k=>import(dir+k+'.js')));
    const fixture=document.createElement('div');
    fixture.id='fixture';
    document.body.prepend(fixture);
    const update=await mountPreview(fixture);
    const root=fixture.shadowRoot;
    const q=s=>root.querySelector(s);
    const qa=s=>[...root.querySelectorAll(s)];
    const check=(condition,id)=>{if(!condition) throw Error('Mapping: '+id)};
    let store=createStore(locale);
    const set=(key,value)=>store.change(key,value)?.confirm();
    const draw=()=>update(snapshot(store.current));
    draw();
    check(q('.hero') && q('.foot'),'partial');
    for(const id of Object.keys(reg.industry)) {
      set('industry',id);
      draw();
      check(q('.hero img').alt && q('.hero img').src.endsWith(id==='hospitality'?'nala-villa.webp':id+'.webp'),id);
    }
    set('industry','retail');
    set('primaryObjective','online_sales');
    for(const id of Object.keys(reg.type)) {
      set('type',id);
      draw();
      check(q('.site').dataset.type===snapshot(store.current).structure.effectiveType,id);
      check(qa('[data-section]').map(el=>el.dataset.section).join()===store.current.structure.sections.join(),id+' order');
      if(id==='landing_page'){
        q('[data-command=go][data-value=benefits]').click();
        check(root.activeElement.dataset.section==='benefits','landing target');
      }
    }
    set('type','custom');
    set('customRequirements','TestMarker <script>alert(1)</script>');
    for(const key of ['pages','sections']) for (const id of Object.keys(reg[key])) {
      if(!store.current.structure[key].includes(id)) set(key,id);
    }
    set('customPage','TestMarker <img src=x>');
    for (const id of Object.keys(reg.selected)) if(!store.current.features.selected.includes(id)) set('selected',id);
    set('languageText','English, Indonesia');
    draw();
    check(qa('[data-section]').length===20,'all sections');
    check(qa('[data-feature]').length===28,'all features');
    for(const id of Object.keys(reg.selected)) check(q('[data-feature="'+id+'"]'),id);
    for(const id of Object.keys(reg.navigation)) {
      set('navigation',id);
      draw();
      check(q('nav.'+id) && q('[data-command=go][data-value=contact]'),id);
      if(id!=='simple') {
        q('nav summary').click();
        if(id==='nested') q('.inner summary').click();
        check(q('nav details[open]'),id+' open');
      }
    }
    set('navigation','simple');
    draw();
    for(const id of Object.keys(reg.pages)) {
      q('[data-command=go][data-value="'+id+'"]').click();
      check(q('.site').dataset.page===id && q('.hero h2').textContent && q('.foot'),id);
    }
    check(q('.hero h2').textContent==='TestMarker <img src=x>','text');
    store.update('locale',locale==='id'?'en':'id');
    draw();
    check(q('.site').dataset.page==='custom_page','page retained');
    q('.brand').click();
    const image=q('.hero img');
    for(const style of Object.keys(reg.style)) for(const theme of Object.keys(reg.theme)) {
      set('style',style); set('theme',theme); draw();
      check(q('.site').dataset.style===style && q('.site').dataset.theme===theme,style);
      check(image===q('.hero img'),'stable photo');
      const contrast=(a,b)=>{
        const luminance=rgb=>rgb.match(/\d+/g).slice(0,3).reduce((sum,part,i)=>{
          const n=Number(part)/255;
          return sum+[0.2126,0.7152,0.0722][i]*(n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4);
        },0);
        const x=luminance(a),y=luminance(b);
        return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);
      };
      for(const [fg,bg] of [['nav','nav'],['.hero h2','.site'],['.card h4','.card'],['.primary','.primary']]) {
        let surface=q(bg);
        while(getComputedStyle(surface).backgroundColor==='rgba(0, 0, 0, 0)') surface=surface.parentElement;
        check(contrast(getComputedStyle(q(fg)).color,getComputedStyle(surface).backgroundColor)>=4.5,'contrast '+fg);
      }
    }
    for(const color of ['#000000','#ffffff','#00ffaa','bad']) {
      set('primaryColor',color); draw();
      check(q('.site').style.getPropertyValue('--brand')===(color==='bad'?'#4F46E5':color.toUpperCase()),color);
      check(store.current.design.primaryColor===color,'preserve invalid input');
    }
    const prev=store.current;
    const search=q('[type=search]');
    search.value='TestMarker';
    search.dispatchEvent(new Event('input',{bubbles:true}));
    check(!q('.empty').hidden,'empty search');
    search.value='';
    search.dispatchEvent(new Event('input',{bubbles:true}));
    const filter=q('.catalog select');
    filter.value='2';
    filter.dispatchEvent(new Event('change',{bubbles:true}));
    check(qa('.catalog .card:not([hidden])').length===1,'filter');
    q('.catalog .card:not([hidden]) [data-command=add]').click();
    check(q('.cart h4').textContent.endsWith('1'),'cart');
    q('[data-faq] summary').click();
    check(q('[data-faq]').open,'FAQ');
    q('[data-section=gallery] [data-command=detail]').click();
    check(!q('.overlay').hidden,'gallery');
    q('[data-command=back]').click();
    for (const el of qa('[data-command=simulate]')) el.click();
    check(q('output').textContent && !q('a,form,iframe,script'),'simulation only');
    check(store.current===prev,'configuration immutable');
    window.fixture={set,draw,store,root};
  },locale);
  await frame(p);
  await p.evaluate(locale=>{
    const {store,draw}=window.fixture;
    store.update('locale',locale);draw();
  },locale);
  const fixture=p.locator('#fixture');
  assert((await fixture.locator('.cart h4').textContent()).endsWith('1'));
  assert(await fixture.locator('[data-faq]').first().evaluate(el=>el.open));
  assert.equal(await fixture.locator('.catalog select').inputValue(),'2');
  assert.equal(p.url(),path(locale));
  await p.evaluate(()=>{
    const {set,draw}=window.fixture;
    set('navigation','nested');
    draw();
  });
  await fixture.locator('nav > .links > details > summary').press('Enter');
  await fixture.locator('nav .inner summary').press('Enter');
  await p.keyboard.press('Escape');
  assert.equal(await fixture.locator('nav details[open]').count(),1);
  await p.keyboard.press('Escape');
  assert.equal(await fixture.locator('nav details[open]').count(),0);
  await p.close();
  console.log('PASS',engine,locale,'registry, failure, navigation, features, fallback, simulations');
}
try {
  console.log(engine,browser.version());
  for(const locale of ['id','en']) {
    await library(locale);
    for(const width of widths) await live(locale,width);
  }
  assert.deepEqual(failures,[]);
} finally { await browser.close(); }
