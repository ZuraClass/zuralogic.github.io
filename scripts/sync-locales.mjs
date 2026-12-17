// Run from repository root: node scripts/sync-locales.mjs
// Canonical ID HTML remains the source; EN metadata is maintained in this map.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const read=p=>fs.readFileSync(p,'utf8');
const write=(p,s)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s);};
const context=vm.createContext({window:{}});
for(const file of ['assets/js/locale.js','assets/js/product-pages.js','assets/js/insights-pages.js'])vm.runInContext(read(file),context,{filename:file});
const L=context.window.ZLLocale,G=context.window.ZLProductPages,I=context.window.ZLInsights;
const meta={
 '/':{title:'Website Development, Business Apps & Automation | Zuralogic',description:'Zuralogic is an Indonesia-based technology studio offering professional websites, website redesign, ready-to-use apps, custom business systems and automation.'},
 '/services/':{title:'Website, Business Systems & Automation Services | Zuralogic',description:'Explore professional website development, website redesign, custom business systems and automation services from Zuralogic.',breadcrumb:'Services'},
 '/services/website-development/':{title:'Professional Website Development Services | Zuralogic',description:'Build a responsive business website, company profile or landing page with a practical SEO foundation and contact integrations.',breadcrumb:'Website development'},
 '/services/website-redesign/':{title:'Website Redesign & UI/UX Modernization | Zuralogic',description:'Refresh your business website with clearer navigation, responsive design and a plan to preserve important URLs and existing functionality.',breadcrumb:'Website redesign'},
 '/services/business-systems/':{title:'Custom Business Apps & Operational Systems | Zuralogic',description:'Develop practical business applications for inventory, inspections, attendance, sales and dashboards around your workflows and data.',breadcrumb:'Custom business systems'},
 '/services/automation/':{title:'Business Process Automation & Reporting | Zuralogic',description:'Simplify recurring tasks, data integration and reporting with Google Apps Script or other solutions suited to your business.',breadcrumb:'Business automation'},
 '/products/':{title:'Ready-to-Use Business Apps & Templates | Zuralogic',description:'Explore POS apps, store management and digital business templates. Review features, pricing, package contents and payment options.'},
 '/about/':{title:'About Zuralogic | Technology Studio & Digital Products',description:'Meet Zuralogic, an Indonesia-based technology studio offering practical digital products, custom business systems, automation and education.'}
};
const data=JSON.parse(read('data/products.json')),insights=JSON.parse(read('data/insights.json')),old=JSON.parse(read('data/product-pages.json')),next=G.manifest(data.products);
const slugs=insights.articles.map(a=>a.slug);
if(new Set(slugs).size!==slugs.length||slugs.some(s=>!(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).test(s)))throw Error('Invalid or duplicate Insights slug');
for(const a of insights.articles){
 const pair=x=>Array.isArray(x)&&x.length===2&&x.every(v=>typeof v==='string'&&v.trim());
 if(!pair(a.title)||!pair(a.summary)||!pair(a.category)||!Array.isArray(a.sections)||!a.sections.length||a.sections.some(x=>!Array.isArray(x)||x.length!==4||x.some(v=>typeof v!=='string'||!v.trim()))||!Array.isArray(a.links)||!Array.isArray(a.sources))throw Error('Incomplete bilingual article: '+a.slug);
}
const productRoutes=data.products.filter(p=>G.published(p)&&L.complete(p)).map(G.href);
const insightRoutes=['/insights/',...insights.articles.map(I.route)];
const routes=[...L.core,...insightRoutes,...productRoutes];
const outputs=new Map();
for(const route of L.core){
 const file=route==='/'?'index.html':route.slice(1)+'index.html';
 const source=read(file);
 outputs.set(file,L.variant(source,route,'id',{},routes));
 outputs.set('en/'+file,L.variant(source,route,'en',meta[route],routes));
}
const shell=G.shellFrom(outputs.get('index.html'));
for(const page of next.pages)outputs.set(page.path,G.build(data.products.find(p=>String(p.id)===page.id),data.products,shell,page.lang));
const editorialShell=I.shellFrom(outputs.get('index.html'));
for(const a of [null,...insights.articles])for(const lang of ['id','en']){
 const route=a?I.route(a):'/insights/';
 const file=(lang==='en'?'en/':'')+route.slice(1)+'index.html';
 outputs.set(file,I.build(insights,editorialShell,lang,a,productRoutes));
}
let xml=G.sitemap(read('sitemap.xml'),old,next);
const origin='https://zuralogic.com';
const editorialUrls=new Set(insightRoutes.flatMap(p=>[origin+p,origin+'/en'+p]));
// Do not silently leave deleted articles indexable. Retirement requires a deliberate redirect/removal decision.
const oldEditorial=[...xml.matchAll(/<loc>(https:\/\/zuralogic\.com\/(?:en\/)?insights\/(?:[a-z0-9-]+\/)?)<\/loc>/g)].map(m=>m[1]);
if(oldEditorial.some(u=>!editorialUrls.has(u)))throw Error('Retired Insights URLs: handle redirect/removal and sitemap explicitly before sync.');
const coreUrls=[...L.core.map(p=>origin+'/en'+p),...editorialUrls];
xml=xml.replace('</urlset>',coreUrls.filter(u=>!xml.includes('<loc>'+u+'</loc>')).map(u=>'  <url><loc>'+u+'</loc></url>\n').join('')+'</urlset>');
outputs.set('sitemap.xml',xml);outputs.set('data/product-pages.json',JSON.stringify(next,null,2)+'\n');
const active=new Set(next.pages.map(p=>p.path));
const stale=old.pages.filter(p=>!active.has(p.path)&&/^(?:en\/)?products\/[a-z0-9-]+\/index\.html$/.test(p.path)&&!p.path.endsWith('/share/index.html'));
for(const [file,body] of outputs)write(file,body);
for(const page of stale)fs.rmSync(page.path,{force:true});
console.log('Synchronized '+L.core.length+' core language pairs, '+next.pages.length+' product pages and '+insightRoutes.length+' Insights language pairs.');
