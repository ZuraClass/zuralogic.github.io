/* Shared service-page UI. Content and inquiry links remain usable without JS. */
(function(){
  'use strict';
  let lang='id';
  try{const saved=localStorage.getItem('zl_lang');lang=saved==='en'||saved==='id'?saved:(navigator.language||'id').toLowerCase().startsWith('id')?'id':'en';}catch(e){}
  if(document.documentElement.dataset.locale)lang=document.documentElement.dataset.locale;
  const langBtn=document.getElementById('langBtn')||document.querySelector('[data-lang-toggle]');
  const trans=Array.from(document.querySelectorAll('[data-en]'));
  trans.forEach(el=>{el.dataset.id=el.textContent;});
  function apply(){
    document.documentElement.lang=lang;
    trans.forEach(el=>{const value=lang==='en'?el.dataset.en:el.dataset.id;if(el.textContent!==value)el.textContent=value;});
    if(langBtn){const label=langBtn.querySelector('#langLabel');if(label)label.textContent=lang.toUpperCase();langBtn.setAttribute('aria-label',lang==='id'?'ID · Switch to English':'EN · Ganti ke Bahasa Indonesia');}
    document.querySelectorAll('[data-wa-en]').forEach(a=>{a.href=lang==='en'?a.dataset.waEn:a.dataset.waId;});
  }
  if(langBtn)langBtn.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;if(document.documentElement.dataset.locale&&window.ZLLocale&&langBtn.hasAttribute('data-language-link')){window.ZLLocale.switchPage(e);return;}lang=lang==='id'?'en':'id';try{localStorage.setItem('zl_lang',lang);}catch(e){}apply();});
  const tabs=Array.from(document.querySelectorAll('[data-demo-tab]'));
  const panels=Array.from(document.querySelectorAll('[data-demo-panel]'));
  function select(key){tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.demoTab===key)));panels.forEach(p=>{p.hidden=p.dataset.demoPanel!==key;});}
  tabs.forEach(b=>b.addEventListener('click',()=>select(b.dataset.demoTab)));
  if(tabs.length)select(tabs[0].dataset.demoTab);
  apply();
})();