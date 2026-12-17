/* Footer localization follows the current page language; other languages use English. */
(function(){
  'use strict';
  const footer=document.querySelector('.zl-site-footer');
  if(!footer)return;
  const elements=Array.from(footer.querySelectorAll('[data-footer-id]'));
  function sync(){
    const id=(document.documentElement.lang||'en').toLowerCase().split('-')[0]==='id';
    elements.forEach(el=>{
      const value=id?el.dataset.footerId:el.dataset.footerEn;
      if(el.textContent!==value)el.textContent=value;
    });
    footer.querySelectorAll('[data-footer-localized-href]').forEach(a=>{a.href=id?'/insights/':'/en/insights/';});
    document.querySelectorAll('[data-insights-nav]').forEach(a=>{a.href=id?'/insights/':'/en/insights/';});
    const yr=footer.querySelector('#yr');
    if(yr)yr.textContent=String(new Date().getFullYear());
  }
  sync();
  if('MutationObserver' in window)new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
