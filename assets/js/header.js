/* Native disclosure navigation: shared desktop/mobile dropdown behavior. */
(function(){
  'use strict';
  const header=document.getElementById('nav');
  if(!header)return;
  const lang=document.documentElement.lang==='en'?'en':'id';
  const main=document.querySelector('main');if(main&&!main.hasAttribute('tabindex'))main.setAttribute('tabindex','-1');
  header.querySelectorAll('nav a[href],.zl-mobile-nav a[href]').forEach(a=>{const u=new URL(a.href,location.href);if(u.origin===location.origin&&!u.hash&&!u.search&&u.pathname===location.pathname)a.setAttribute('aria-current','page');});
  const languageLink=header.querySelector('[data-language-link]');if(languageLink)languageLink.setAttribute('aria-label',lang==='id'?'ID · Switch to English':'EN · Ganti ke Bahasa Indonesia');
  const groups=Array.from(header.querySelectorAll('.zl-nav-group'));
  const menu=document.getElementById('mobileMenu'), toggle=document.getElementById('menuBtn');
  function closeGroups(except){groups.forEach(g=>{if(g!==except)g.open=false;});}
  groups.forEach(g=>{
    g.addEventListener('toggle',()=>{if(g.open)closeGroups(g);});
    g.addEventListener('click',e=>{if(e.target.closest('a'))g.open=false;});
  });
  document.addEventListener('click',e=>{groups.forEach(g=>{if(g.open&&!g.contains(e.target))g.open=false;});});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    const active=groups.find(g=>g.open&&g.contains(document.activeElement));
    if(active){active.open=false;active.querySelector('summary').focus();e.preventDefault();}
    else closeGroups();
  });
  // The same mobile-menu controller runs on every Studio header.
  if(menu&&toggle){
    function setMenu(open,focus){menu.style.display=open?'block':'none';toggle.setAttribute('aria-expanded',String(open));if(!open)closeGroups();if(focus)toggle.focus();}
    toggle.addEventListener('click',()=>setMenu(toggle.getAttribute('aria-expanded')!=='true'));
    menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&toggle.getAttribute('aria-expanded')==='true')setMenu(false,true);});
    const media=window.matchMedia('(min-width:1024px)');const resize=e=>{if(e.matches)setMenu(false);};
    if(media.addEventListener)media.addEventListener('change',resize);else if(media.addListener)media.addListener(resize);
  }
})();
