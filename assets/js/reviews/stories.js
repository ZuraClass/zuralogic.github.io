import {api,ready,services,serviceName} from './shared.js';
const section=document.querySelector('#client-stories');
function node(tag,text) {
  const el=document.createElement(tag);
  el.textContent=text;
  return el;
}
function card(row) {
  const item=document.createElement('article');
  const stars=node('div','★'.repeat(row.rating)+'☆'.repeat(5-row.rating));
  stars.setAttribute('role','img');
  stars.setAttribute('aria-label',row.rating+' / 5');
  item.append(stars,node('blockquote',row.review_text),node('strong',row.customer_name));
  if (row.company_name) item.append(node('span',row.company_name));
  item.append(node('small',serviceName(row.service_type)));
  return item;
}
async function load() {
  try {
    const rows=await api('/rest/v1/rpc/review_stories',{});
    if (!rows.length || !rows.every(r=>Number.isInteger(r.rating) && r.rating>=1 && r.rating<=5 &&
      Object.hasOwn(services,r.service_type) && r.review_text && r.customer_name)) return;
    const sheet=document.createElement('link');
    sheet.rel='stylesheet';
    sheet.href='/assets/css/zl-stories.css';
    sheet.onload=()=>{
      section.querySelector('.rv-stories').replaceChildren(...rows.map(card));
      // Never move the CTA while it is in view on a slow connection or deep link.
      const reveal=()=>{
        if (document.querySelector('#contact').getBoundingClientRect().top<innerHeight) return;
        section.hidden=false;
        removeEventListener('scroll',reveal);
      };
      addEventListener('scroll',reveal,{passive:true});
      reveal();
    };
    document.head.append(sheet);
  } catch { /* The rest of the homepage works independently. */ }
}
if (ready && section) {
  if (document.readyState==='complete') load();
  else addEventListener('load',load,{once:true});
  addEventListener('pageshow',event=>{if(event.persisted) {section.hidden=true;load();}});
}
