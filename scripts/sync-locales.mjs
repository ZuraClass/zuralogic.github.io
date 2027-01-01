import {businessStudio} from './business-studio.mjs';
import {redesign} from './redesign.mjs';
import {helpNavigation} from './help-navigation.mjs';
import {helpPages} from "./help-pages.mjs";
// Run from repository root: node scripts/sync-locales.mjs
// Canonical ID HTML remains the source; EN metadata is maintained in this map.
import {reviewPages} from './review-pages.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {buyerPage,stripBuyer} from './buyer-pages.mjs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(p,'utf8');
const write=(p,s)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s);};
const context=vm.createContext({window:{}});
for(const file of ['assets/js/locale.js','assets/js/product-pages.js','assets/js/insights-pages.js'])vm.runInContext(read(file),context,{filename:file});
const L=context.window.ZLLocale,G=context.window.ZLProductPages,I=context.window.ZLInsights;
const meta={
 '/':{title:'Zuralogic | Digitalization Services for Business Optimization',description:'Zuralogic helps small businesses and enterprises build websites, develop apps for daily operations and automate routine work. Get a free consultation.'},
 '/services/':{title:'Website, Business Systems & Automation Services | Zuralogic',description:'Explore professional website development, website redesign, custom business systems and automation services from Zuralogic.',breadcrumb:'Services'},
 '/services/website-development/':{title:'Professional Website Development Services | Zuralogic',description:'Build a responsive business website, company profile or landing page with a practical SEO foundation and contact integrations.',breadcrumb:'Website development'},
 '/services/website-redesign/':{title:'Website Redesign & UI/UX Modernization | Zuralogic',description:'Refresh your business website with clearer navigation, responsive design and a plan to preserve important URLs and existing functionality.',breadcrumb:'Website redesign'},
 '/services/business-systems/':{title:'Custom Business Apps & Operational Systems | Zuralogic',description:'Develop practical business applications for inventory, inspections, attendance, sales and dashboards around your workflows and data.',breadcrumb:'Custom business systems'},
 '/services/automation/':{title:'Business Process Automation & Reporting | Zuralogic',description:'Simplify recurring tasks, data integration and reporting with Google Apps Script or other solutions suited to your business.',breadcrumb:'Business automation'},
 '/products/':{title:'Ready-to-Use Business Apps & Templates | Zuralogic',description:'Explore POS apps, store management and digital business templates. Review features, pricing, package contents and payment options.'},
 '/about/':{title:'About Zuralogic | Technology Studio & Digital Products',description:'Meet Zuralogic, an Indonesia-based technology studio offering practical digital products, custom business systems, automation and education.'}
};
// ID sharing tags and the versioned image URL come from index.html.
// Override only EN homepage cards after variant() applies its SEO defaults.
function englishHomeCards(html) {
 // Use the same localized Service identifiers as the linked detail pages.
 html=html.replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/gi,(_,open,raw,close)=>{
  const schema=JSON.parse(raw);
  for(const node of schema['@graph']||[schema]){
   if(node['@type']!=='Service'||!node.url?.startsWith(origin+'/services/'))continue;
   const localized=origin+L.urlFor(node.url.slice(origin.length),routes);
   if(node['@id']===node.url+'#service')node['@id']=localized+'#service';
   node.url=localized;
  }
  return open+JSON.stringify(schema).replace(/</g,'\\u003c')+close;
 });
 const copy = {
  title: meta['/'].title,
  description: meta['/'].description,
  'image:alt': 'Zuralogic — Build smarter. Grow with technology. Dashboard with a donut chart and a bar chart.'
 };
 return html.replace(/(<meta (?:property="og|name="twitter):(title|description|image:alt)" content=")[^"]*"/g,
  (_, prefix, field) => prefix + copy[field].replaceAll('&', '&amp;').replaceAll('"', '&quot;') + '"');
}
const data=JSON.parse(read('data/products.json')),insights=JSON.parse(read('data/insights.json')),old=JSON.parse(read('data/product-pages.json')),next=G.manifest(data.products);
const productRoutes=data.products.filter(p=>G.published(p)&&L.complete(p)).map(G.href);
const insightRoutes=['/insights/',...insights.articles.map(I.route)];
const routes=[...L.core,'/gethelp/',...insightRoutes,...productRoutes];
const origin='https://zuralogic.com';
const outputs=new Map();
for(const route of L.core){
 const file=route==='/'?'index.html':route.slice(1)+'index.html';
 const source=helpNavigation(stripBuyer(read(file)));
 const local=(html,lang)=>{
  const page=buyerPage(html,route,lang);
  if(route==='/services/business-systems/')return businessStudio(page,lang,data.products);
  if(route==='/services/website-redesign/')return redesign(page,lang);
  return route==='/products/'?G.catalogIndex(page,data.products,lang):page;
 };
 outputs.set(file,local(L.variant(source,route,'id',{},routes),'id'));
 const english=L.variant(source,route,'en',meta[route],routes);
 outputs.set('en/'+file,route==='/' ? englishHomeCards(english) : local(english,'en'));
}
for (const [file,page] of helpPages(outputs,L,routes,insights.articles)) outputs.set(file,page);
for (const [file,page] of reviewPages(outputs.get('about/index.html'),L,routes)) outputs.set(file,page);
const shell=G.shellFrom(outputs.get('index.html'));
for(const page of next.pages)outputs.set(page.path,G.build(data.products.find(p=>String(p.id)===page.id),data.products,shell,page.lang));
let xml=G.sitemap(read('sitemap.xml'),old,next);
const coreUrls=[...L.core,'/gethelp/'].map(p=>origin+'/en'+p);
xml=xml.replace('</urlset>',coreUrls.filter(u=>!xml.includes('<loc>'+u+'</loc>')).map(u=>'  <url><loc>'+u+'</loc></url>\n').join('')+'</urlset>');
for(const f of I.publication(insights,outputs.get('index.html'),xml,productRoutes))outputs.set(f.path,f.text);
outputs.set('data/product-pages.json',JSON.stringify(next,null,2)+'\n');
const active=new Set(next.pages.map(p=>p.path));
const stale=old.pages.filter(p=>!active.has(p.path)&&/^(?:en\/)?products\/[a-z0-9-]+\/index\.html$/.test(p.path)&&!p.path.endsWith('/share/index.html'));
for(const [file,body] of outputs)write(file,body);
for(const page of stale)fs.rmSync(page.path,{force:true});
console.log('Synchronized '+L.core.length+' core language pairs, '+next.pages.length+' product pages and '+insightRoutes.length+' Insights language pairs.');
