import { pages, sections, type, industry, selected } from './registry.js';
import { content } from './preview-content.js';

export function node(tag,cls='',text='') {
  const el=document.createElement(tag);
  if (cls) el.className=cls;
  if (text) el.textContent=text;
  return el;
}
export function button(text,action,value='',cls='') {
  const el=node('button',cls,text);
  el.type='button';
  el.dataset.command=action;
  el.dataset.value=value;
  return el;
}
const detailMap = {
  about:'about_intro', services:'services_grid', service_detail:'detail', products:'products_grid',
  product_detail:'detail', portfolio:'portfolio_grid',case_studies:'portfolio_grid', blog:'latest_articles',
  article_detail:'detail', team:'team_grid', gallery:'gallery', pricing:'pricing', testimonials:'testimonials',
  faq:'faq', careers:'careers', contact:'contact_form', booking:'booking_form', custom_page:'custom'
};
export const pagePart = id=>detailMap[id];
const catalogs=['product_catalog','ecommerce'];
export function context(data,local) {
  const {business,structure:s,features:f,ui:{locale}}=data;
  const sample=content(business.industry,locale);
  const {t}=sample;
  const label=(registry,key)=>registry[key]?.label[locale] || '';
  const page=id=>id==='custom_page' && s.customPage?.trim() || label(pages,id);
  const section=id=>label(sections,id);
  const feature=id=>label(selected,id);
  const has=id=>f.selected.includes(id);
  const title=business.name.trim()||sample.name;
  const category=business.customIndustry?.trim()||label(industry,business.industry)||t.explore;
  const kind=label(type,s.effectiveType);
  const links=s.navigationTarget==='sections'?s.sections:s.pages;
  return {...sample,local,locale,s,f,page,section,feature,has,title,category,kind,links};
}
function brand(c) {
  const logo=button('','home','','brand');
  logo.append(node('i','mark'),node('span','name',c.title));
  return logo;
}
export function navigation(c) {
  const {t,s,links}=c;
  const nav=node('nav',s.navigation);
  nav.setAttribute('aria-label',t.menu);
  nav.append(brand(c));
  const menu=node('div','links');
  const landing=s.navigationTarget==='sections';
  function item(id) {
    const el=button(landing?c.section(id):c.page(id),'go',id);
    if (!landing && c.local.page===id) el.setAttribute('aria-current','page');
    return el;
  }
  function disclosure(label,children,cls='') {
    const details=node('details',cls);
    const pop=node('div','pop');
    pop.append(...children);
    details.append(node('summary','',label),pop);
    return details;
  }
  const items=links.map(item);
  if (s.navigation==='simple') menu.append(...items);
  else if (s.navigation==='nested') menu.append(disclosure(t.explore,[
    item(links[0]),disclosure(t.more,items.slice(1).length?items.slice(1):items,'inner')
  ]));
  else if (s.navigation==='mega') menu.append(disclosure(t.contents,items,'wide'));
  else menu.append(disclosure(t.explore,items));
  const toggle=button('☰  '+t.menu,'menu','','hamburger');
  toggle.setAttribute('aria-expanded','false');
  nav.append(toggle,menu);
  return nav;
}

function photo(c,position=1,hero=false) {
  const frame=node('div','photo crop'+position);
  const img=node('img');
  img.alt=c.alt;
  img.width=960;
  img.height=c.src.includes('nala-')?640:720;
  img.loading=hero?'eager':'lazy';
  img.decoding='async';
  img.addEventListener('error',()=>{
    frame.classList.add('missing');
    frame.replaceChildren(node('span','',c.t.image));
  },{once:true});
  img.src=c.src;
  frame.append(img);
  return frame;
}

function hero(c) {
  const {s,t,local}=c;
  const home=local.page==='home';
  const el=node('div','hero');
  const text=node('div','heroText');
  const label=node('div','eyebrow');
  label.append(node('span','category',c.category),node('span','',c.kind));
  const actions=node('div','buttons');
  const captions={ecommerce:'products_grid',product_catalog:'products_grid',booking:'booking_form',
    portfolio:'portfolio_grid',content:'latest_articles',landing_page:'featured_offer',company_profile:'services_grid'};
  const target=captions[s.effectiveType];
  const current=home?c.headline:c.page(local.page);
  const main=button(home?c.cta+'  →':'←  '+c.page('home'),home?'explore':'home',target||'','primary');
  actions.append(main);
  text.append(label,node('h2','',current),node('p','',home?c.body:t.page+' · '+c.body),actions);
  const image=photo(c,1,true);
  image.append(node('span','caption',c.items[0]));
  el.append(text,image);
  if (home && !s.type && s.sections.length===2) {
    const overview=cards(c,c.items,'services_grid','h3');
    overview.classList.add('overview');
    el.append(overview);
  }
  return el;
}

function cards(c,items,kind,heading='h4') {
  const grid=node('div','grid');
  items.forEach((item,i)=>{
    const entry=node('article','card');
    if (['gallery','portfolio_grid','products_grid'].includes(kind)) entry.append(photo(c,i));
    else entry.append(node('b','num','0'+(i+1)));
    entry.append(node(heading,'',item));
    if (['services_grid','portfolio_grid','latest_articles','products_grid','gallery'].includes(kind)) {
      entry.append(button(kind==='gallery'?c.t.view:c.t.details,'detail',String(i),'minor'));
    }
    grid.append(entry);
  });
  return grid;
}
function catalog(c) {
  const {has,t,local}=c;
  const box=node('div','catalog');
  const filters=node('div','buttons');
  if (has('product_search')) {
    const input=node('input');
    input.type='search';
    input.maxLength=80;
    input.autocomplete='off';
    input.spellcheck=false;
    input.placeholder=t.search;
    input.setAttribute('aria-label',t.search);
    input.value=local.search;
    filters.append(input);
  }
  if (has('category_filter')) {
    const select=node('select');
    select.setAttribute('aria-label',t.filters);
    [t.all,...c.items].forEach((name,i)=>select.add(new Option(name,String(i))));
    select.value=local.filter;
    filters.append(select);
  }
  const grid=cards(c,c.items,'products_grid');
  if (has('cart')) [...grid.children].forEach((card,i)=>{
    card.append(button('+ '+t.add,'add',String(i),'primary'));
  });
  const empty=node('p','empty',t.empty);
  box.append(filters,grid,empty);
  return box;
}
export function filterProducts(root,local) {
  root.querySelectorAll('.catalog').forEach(box=>{
    let visible=0;
    box.querySelectorAll('.card').forEach((card,i)=>{
      card.hidden=(local.filter!=='0' && Number(local.filter)!==i+1) ||
        !card.querySelector('h4').textContent.toLowerCase().includes(local.search.trim().toLowerCase());
      if (!card.hidden) visible++;
    });
    box.querySelector('.empty').hidden=!!visible;
  });
}
export function cart(c) {
  const {t,local}=c;
  const box=node('div','cart');
  box.append(node('h4','',t.cart+' · '+local.cart.reduce((a,b)=>a+b,0)));
  local.cart.forEach((qty,i)=>{
    if (qty) box.append(node('span','',c.items[i]+' × '+qty),button('− '+t.remove,'remove',String(i)));
  });
  if (c.has('checkout')) box.append(button(t.checkout,'simulate'));
  if (c.has('payment_gateway')) box.append(button(t.payment,'simulate'));
  return box;
}
function demo(c,book) {
  const {t,local}=c;
  const box=node('div','demo');
  const select=node('select');
  const id=book?'slot':'subject';
  const label=book?t.appointment:t.subject;
  select.setAttribute('aria-label',label);
  select.dataset.choice=id;
  (book?[t.morning,t.afternoon]:c.items).forEach((v,i)=>select.add(new Option(v,String(i))));
  select.value=local[id];
  box.append(node('span','',label),select);
  if (book && c.has('availability')) box.append(button(t.check,'simulate'));
  box.append(button(book?t.book:t.inquiry,'simulate','','primary'));
  return box;
}
function faq(c) {
  const box=node('div','questions');
  for (const id of ['','2']) {
    const details=node('details');
    details.dataset.faq=id||'1';
    details.open=c.local.faq.includes(details.dataset.faq);
    details.append(node('summary','',c.t['question'+id]),node('p','',c.t['answer'+id]));
    box.append(details);
  }
  return box;
}

// One component per section, with shared primitives for grids and simulations.
const renderers = {
  hero,
  about_intro:c=>node('p','lead',c.body),
  benefits:c=>cards(c,[c.t.benefit1,c.t.benefit2,c.t.benefit3]),
  services_grid:c=>cards(c,c.items,'services_grid'),
  products_grid:catalog,
  featured_offer:c=>button(c.t.offer+' · '+c.items[0]+' →','detail','0','primary'),
  portfolio_grid:c=>cards(c,c.items,'portfolio_grid'),
  statistics:c=>node('p','lead',c.t.stats),
  process:c=>cards(c,[c.t.discuss,c.t.plan,c.t.deliver]),
  team_grid:c=>cards(c,[c.t.team,c.t.roles,c.t.support]),
  testimonials:c=>node('p','lead',c.t.quotes),
  gallery:c=>cards(c,c.items,'gallery'),
  pricing:c=>node('p','lead',c.t.prices),
  latest_articles:c=>cards(c,c.items.map(item=>c.t.article+' · '+item),'latest_articles'),
  faq, contact_form:c=>demo(c,false),
  map:c=>node('div','map',c.t.location),
  booking_form:c=>demo(c,true),
  cta_banner:c=>button(c.t.contact+' →','simulate','','primary'),
  footer:c=>{
    const foot=node('div','foot');
    foot.append(brand(c),node('span','',c.t.sample+' · '+c.category));
    return foot;
  },
  careers:c=>node('p','lead',c.t.opportunity),
  custom:c=>node('p','lead requirements',c.s.customRequirements||c.t.placeholder),
  detail:c=>detail(c,0)
};
export function detail(c,i) {
  const box=node('div','detail');
  box.append(photo(c,i),node('h3','',c.items[i]),node('p','',c.body));
  return box;
}

export function pageBody(c) {
  const {s,local,has,t}=c;
  const body=node('div','body');
  const home=local.page==='home';
  const parts=home?s.sections:['hero',pagePart(local.page),'footer'];
  function appendPart(id,extra=false) {
    const special=['hero','footer'].includes(id);
    const wrap=node('section',special?'edge':'part');
    if (extra) wrap.dataset.example=id;
    else wrap.dataset.section=id;
    if (!special) wrap.append(node('h3','',c.section(id)||c.page(local.page)));
    wrap.append(renderers[id](c));
    body.append(wrap);
  }
  for (const id of parts) if (id!=='footer') appendPart(id);
  if (s.effectiveType==='custom' && home) {
    const requirements=node('p','part requirements',s.customRequirements);
    requirements.hidden=!s.customRequirements;
    body.append(requirements);
  }
  const additions={
    products_grid:has('product_catalog')||catalogs.includes(s.effectiveType),
    gallery:has('gallery'),contact_form:has('contact_form'),booking_form:has('booking_form'),
    latest_articles:has('blog'),map:has('maps')
  };
  for (const [id,enabled] of Object.entries(additions)) {
    if (home && enabled && !parts.includes(id)) appendPart(id,true);
  }
  if (has('cart')) body.append(cart(c));
  if (c.f.selected.length) {
    const area=node('aside','part capabilities');
    area.append(node('h3','',t.features));
    const chips=node('div','buttons');
    for (const id of c.f.selected) {
      const text=c.feature(id)+' · '+t[selected[id].kind];
      const chip=['whatsapp','quotation','floating_cta','dark_mode','live_chat','login','video','social','calendar'].includes(id)
        ? button(text,'simulate',id,'chip') : node('span','chip',text);
      chip.dataset.feature=id;
      chips.append(chip);
    }
    area.append(chips);
    if (has('multilingual')) area.append(node('p','languages',t.language+' · '+c.f.languages.join(', ')));
    if (has('cms')) area.append(node('p','cms',c.f.cmsNeeds));

    body.append(area);
  }
  if (has('floating_cta')) body.append(button(c.cta,'simulate','','primary floating'));
  appendPart('footer');
  return body;
}
