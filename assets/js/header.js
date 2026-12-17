/* Native disclosure navigation: shared desktop/mobile dropdown behavior. */
(function(){
  'use strict';
  const header=document.getElementById('nav');
  if(!header)return;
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
  // Homepage already owns its mobile-menu handlers; use the same controls on services.
  if(!document.body.classList.contains('studio-home')&&menu&&toggle){
    function setMenu(open,focus){menu.style.display=open?'block':'none';toggle.setAttribute('aria-expanded',String(open));if(!open)closeGroups();if(focus)toggle.focus();}
    toggle.addEventListener('click',()=>setMenu(toggle.getAttribute('aria-expanded')!=='true'));
    menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&toggle.getAttribute('aria-expanded')==='true')setMenu(false,true);});
    const media=window.matchMedia('(min-width:1024px)');const resize=e=>{if(e.matches)setMenu(false);};
    if(media.addEventListener)media.addEventListener('change',resize);else if(media.addListener)media.addListener(resize);
  }
})();
