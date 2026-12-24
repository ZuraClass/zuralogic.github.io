import { node, button, context, navigation, pageBody, filterProducts, cart, detail } from './preview-sections.js';
import { foreground } from './rules.js';

const devices={desktop:1440,tablet:768,phone:390};
const initial=()=>({
  page:'home', cart:[0,0,0], search:'', filter:'0', faq:[], slot:'0', subject:'0',
  device:matchMedia('(max-width: 600px)').matches?'phone':'desktop', reading:false
});

// The only input is a normalized, frozen snapshot. There is no store reference.
export async function mountPreview(host,track=()=>{}) {
  const shadow=host.attachShadow({mode:'open'});
  const sheet=node('link');
  sheet.rel='stylesheet';
  sheet.href='/assets/css/zl-website-preview.css';
  await new Promise((resolve,reject)=>{
    sheet.onload=resolve;
    sheet.onerror=reject;
    shadow.append(sheet);
  });
  let local=initial(), c, signature, lastData, noticeTimer, returnButton;
  const panel=node('div','panel');
  const toolbar=node('div','toolbar');
  const picker=node('div','picker');
  const toggle=button('','expand');
  const read=button('','read');
  const dialog=node('dialog','expanded');
  const scroller=node('div','scroller');
  scroller.tabIndex=0;
  scroller.setAttribute('role','region');
  const canvas=node('div','canvas');
  const frame=node('div','frame');
  const site=node('div','site');
  const disclaimer=node('p','disclaimer');
  const notice=node('output','notice');
  const overlay=node('div','overlay');
  overlay.hidden=true;
  const buttons=Object.keys(devices).map(id=>button('','device',id));
  picker.append(...buttons);
  toolbar.append(picker,read,toggle);
  frame.append(site);
  canvas.append(frame);
  scroller.append(canvas);
  panel.append(toolbar,scroller,overlay,notice,disclaimer);
  shadow.append(panel,dialog);

  function size() {
    if (!c || !scroller.clientWidth) return;
    const width=devices[local.device];
    const available=scroller.clientWidth;
    frame.style.width=(local.reading?Math.min(width,available):width)+'px';
    // CSS zoom changes container breakpoints in Gecko. Transform only after layout.
    const scale=local.reading?1:Math.min(1,available/width);
    frame.style.transform='translateX(-50%) scale('+scale+')';
    canvas.style.height=Math.ceil(frame.offsetHeight*scale)+'px';
    scroller.setAttribute('aria-label',c.t.preview+' · '+c.t[local.device]+' · '+(local.reading?c.t.read:width+' px'));
  }
  const resize=new ResizeObserver(size);
  resize.observe(scroller);
  resize.observe(frame);
  function controls() {
    const {t}=c;
    buttons.forEach(el=>{
      const id=el.dataset.value;
      el.textContent=t[id];
      el.title=t[id]+' · '+devices[id]+' px';
      el.setAttribute('aria-pressed',String(local.device===id));
    });
    toggle.textContent=dialog.open?'× '+t.close:'⤢ '+t.expand;
    read.textContent=local.reading?t.fit:t.read;
    read.setAttribute('aria-pressed',String(local.reading));
    disclaimer.textContent=t.disclaimer;
    dialog.setAttribute('aria-label',t.preview);
    panel.lang=c.locale;
    size();
  }
  function move(expand) {
    const top=scroller.scrollTop;
    if (expand) {
      dialog.append(panel);
      dialog.showModal();
    } else shadow.insertBefore(panel,dialog);
    controls();
    scroller.scrollTop=top;
    toggle.focus({preventScroll:true});
  }
  function collapse() {
    dialog.close();
    move(false);
  }
  dialog.addEventListener('cancel',event=>{
    event.preventDefault();
    collapse();
  });
  function closeDetail(focus=true) {
    overlay.hidden=true;
    overlay.replaceChildren();
    scroller.inert=false;
    if (focus && returnButton?.isConnected) returnButton.focus({preventScroll:true});
    returnButton=null;
  }
  function showDetail(index,opener) {
    returnButton=opener;
    overlay.hidden=false;
    scroller.inert=true;
    const back=button('← '+c.t.back,'back');
    overlay.replaceChildren(back,detail(c,index));
    back.focus({preventScroll:true});
  }
  function announce(text) {
    clearTimeout(noticeTimer);
    notice.textContent=text;
    noticeTimer=setTimeout(()=>{ notice.textContent=''; },3000);
  }
  function update(data,reset=false) {
    if (reset) {
      local=initial();
      signature=null;
      scroller.scrollTop=0;
    }
    if (lastData && data.business.industry!==lastData.business.industry) {
      local.cart=[0,0,0];
      local.search='';
      local.filter='0';
    }
    lastData=data;
    if (!data.structure.pages.includes(local.page)) {
      local.page='home';
      scroller.scrollTop=0;
    }
    c=context(data,local);
    if (!c.has('cart')) local.cart=[0,0,0];
    if (!c.has('product_search')) local.search='';
    if (!c.has('category_filter')) local.filter='0';
    const color=data.design.primaryColor||'#4F46E5';
    site.style.setProperty('--brand',color);
    site.style.setProperty('--on-brand',foreground(color));
    site.dataset.theme=data.design.theme;
    site.dataset.style=data.design.style;
    site.dataset.type=data.structure.effectiveType;
    site.dataset.page=local.page;
    const {type,effectiveType,navigation:menu,pages,sections}=c.s;
    // Text, palette and style changes keep the same DOM, focus, scroll and images.
    const next=JSON.stringify([c.locale,data.business.industry,type,effectiveType,menu,pages,sections,c.f.selected,local.page]);
    if (next!==signature) {
      const top=scroller.scrollTop;
      const open=[...site.querySelectorAll('nav details')].map(el=>el.open);
      const samePage=site.querySelector('nav')?.dataset.page===local.page;
      closeDetail(false);
      notice.textContent='';
      const nav=navigation(c);
      nav.dataset.page=local.page;
      if (samePage) nav.querySelectorAll('details').forEach((el,i)=>el.open=!!open[i]);
      site.replaceChildren(nav,pageBody(c));
      filterProducts(site,local);
      signature=next;
      controls();
      scroller.scrollTop=top;
    } else {
      const patch=(selector,text)=>{
        for (const el of site.querySelectorAll(selector)) if (el.textContent!==text) el.textContent=text;
      };
      patch('.name',c.title);
      patch('.category',c.category);
      patch('.foot > span',c.t.sample+' · '+c.category);
      patch('.languages',c.t.language+' · '+c.f.languages.join(', '));
      patch('.cms',c.f.cmsNeeds||'');
      patch('[data-command=go][data-value=custom_page]',c.page('custom_page'));
      if (local.page==='custom_page') patch('.hero h2',c.page('custom_page'));
      const req=site.querySelector('.requirements');
      if (req) {
        req.hidden=local.page==='home' && !c.s.customRequirements;
        patch('.requirements',c.s.customRequirements||c.t.placeholder);
      }
    }
  }

  function closeMenu() {
    site.querySelectorAll('nav details[open]').forEach(el=>el.open=false);
    const nav=site.querySelector('nav');
    nav.classList.remove('open');
    nav.querySelector('.hamburger').setAttribute('aria-expanded','false');
  }
  function goTo(element) {
    closeMenu();
    const top=element.getBoundingClientRect().top-scroller.getBoundingClientRect().top;
    scroller.scrollTop+=top;
    element.tabIndex=-1;
    element.focus({preventScroll:true});
  }
  function go(id) {
    closeMenu();
    if (c.s.navigationTarget==='sections' && id!=='home') {
      const section=site.querySelector('[data-section="'+id+'"]');
      if (section) goTo(section);
      return;
    }
    if (!c.s.pages.includes(id)) return;
    local.page=id;
    update(lastData);
    scroller.scrollTop=0;
    scroller.focus({preventScroll:true});
  }
  site.addEventListener('input',event=>{
    if (event.target.type!=='search') return;
    local.search=event.target.value;
    filterProducts(site,local);
  });
  site.addEventListener('change',event=>{
    const el=event.target;
    if (el.tagName!=='SELECT') return;
    if (el.dataset.choice) local[el.dataset.choice]=el.value;
    else {
      local.filter=el.value;
      filterProducts(site,local);
    }
  });
  site.addEventListener('toggle',event=>{
    const id=event.target.dataset.faq;
    if (id) local.faq=[...site.querySelectorAll('[data-faq][open]')].map(el=>el.dataset.faq);
  },true);
  panel.addEventListener('keydown',event=>{
    if (dialog.open && event.key==='Tab') {
      const tabbable=[...panel.querySelectorAll('button,summary,select,input,[tabindex="0"]')]
        .filter(el=>!el.closest('[inert]') && el.getClientRects().length && !el.disabled);
      const boundary=event.shiftKey?tabbable[0]:tabbable.at(-1);
      if (shadow.activeElement===boundary) {
        event.preventDefault();
        (event.shiftKey?tabbable.at(-1):tabbable[0]).focus();
      }
    }
    if (event.key!=='Escape') return;
    const active=site.querySelector('nav .inner[open]') || site.querySelector('nav details[open]');
    if (!overlay.hidden) closeDetail();
    else if (active) {
      active.open=false;
      active.querySelector('summary').focus();
    } else if (site.querySelector('nav.open')) {
      closeMenu();
      site.querySelector('.hamburger').focus();
    } else if (dialog.open) collapse();
    else return;
    event.preventDefault();
    event.stopPropagation();
  });
  panel.addEventListener('click',event=>{
    const el=event.target.closest('button');
    if (!el) return;
    const {command,value}=el.dataset;
    switch (command) {
      case 'expand': return dialog.open?collapse():move(true);
      case 'device':
        if (local.device!==value) track('device_select',{device_mode:value});
        local.device=value;
        local.reading=false;
        closeMenu();
        return controls();
      case 'read':
        local.reading=!local.reading;
        closeMenu();
        return controls();
      case 'menu':
        el.setAttribute('aria-expanded',String(el.closest('nav').classList.toggle('open')));
        return;
      case 'home': return go('home');
      case 'go': return go(value);
      case 'back': return closeDetail();
      case 'explore': {
        const target=site.querySelector('[data-section="'+value+'"],[data-example="'+value+'"]')||
          site.querySelector('.body .part');
        return target?goTo(target):showDetail(0,el);
      }
      case 'detail': return showDetail(Number(value),el);
      case 'add':
      case 'remove': {
        local.cart[Number(value)]+=command==='add'?1:-1;
        const box=cart(c);
        site.querySelector('.cart').replaceWith(box);
        if (command==='remove') {
          box.tabIndex=-1;
          (box.querySelector('button')||box).focus({preventScroll:true});
        }
        return announce(c.t.cart+' · '+local.cart.reduce((a,b)=>a+b,0));
      }
      case 'simulate': return announce(c.t.simulated);
    }
  });
  return update;
}
