import {categories,directory,faq,guides} from './help-content.mjs';
import assert from 'node:assert/strict';

export function buildIndex(lang,articles,routes) {
  const i=lang==='en'?1:0;
  const rows=[];
  const ids=new Set();
  function add(id,category,path,titles,summaries,keywords,related=[],type='resource'){
    assert(!ids.has(id)&&/^[a-z0-9-]+$/.test(id),id);
    ids.add(id);
    assert(categories[category]&&[...titles,...summaries].every(v=>typeof v==='string'&&v.trim()),id);
    const [base]=path.split('#');
    assert(path.startsWith('#')||routes.includes(base)||['/resources/formula-library/','/resources/svg-iconpack-free/'].includes(base),path);
    const href=i&&routes.includes(base)?'/en'+path:path;
    rows.push({id,category,type,href,title:titles[i],summary:summaries[i],
      label:categories[category][i+1],aliases:[titles[1-i],...keywords.split('|').filter(Boolean)],related});
  }
  for(const [id,g,path,a,b,c,d,k] of directory)add(id,g,path,[a,b],[c,d],k);
  for(const article of articles){
    if(!Object.hasOwn(guides,article.slug)||article.published===false||article.draft||
      (article.status && article.status!=='published'))continue;
    const [id,g,k]=guides[article.slug];
    assert(/^[a-z0-9-]+$/.test(article.slug));
    add(id,g,'/insights/'+article.slug+'/',article.title,article.summary,k,[],'article');
  }
  for(const g of Object.keys(categories)){
    assert(faq[g].length>0);
    for(const [id,related,q,r,a,b,k=''] of faq[g]){
      assert(related.length&&related.every(key=>ids.has(key)),id);
      add(id,g,'#answer-'+id,[q,r],[a,b],k,related,'faq');
    }
  }
  assert(rows.every(x=>x.title&&x.summary&&x.aliases[0]));
  return rows;
}
