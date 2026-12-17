/* Decorative animation only; no tracking. */
(function(){
'use strict';
const heroes=[...document.querySelectorAll('[data-zl-aurora]')];if(!heroes.length)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
let paused=false;try{paused=sessionStorage.getItem('zl_aurora_paused')==='1';}catch(_){}
const states=new Map();
function sync(){const en=document.documentElement.lang==='en';document.documentElement.classList.toggle('zl-aurora-hidden',document.hidden);states.forEach((s,el)=>{el.classList.toggle('zl-aurora-paused',paused||!s.visible||document.hidden||reduced.matches);if(paused||reduced.matches)el.classList.remove('zl-aurora-active');const label=paused?(en?'Resume background animation':'Lanjutkan animasi latar'):(en?'Pause background animation':'Jeda animasi latar');s.button.setAttribute('aria-label',label);s.button.title=label;s.button.setAttribute('aria-pressed',String(paused));s.button.innerHTML=paused?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m8 5 12 7-12 7Z"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>';});}
for(const el of heroes){
const button=document.createElement('button');button.type='button';button.className='zl-aurora-motion';button.addEventListener('click',()=>{paused=!paused;try{sessionStorage.setItem('zl_aurora_paused',paused?'1':'0');}catch(_){}sync();});el.append(button);el.classList.add('zl-aurora-ready');
const s={button,visible:true,frame:0};states.set(el,s);
el.addEventListener('pointermove',e=>{if(!fine.matches||reduced.matches||paused||document.hidden||s.frame)return;const x=e.clientX,y=e.clientY;s.frame=requestAnimationFrame(()=>{s.frame=0;if(paused||reduced.matches||document.hidden)return;const rect=el.getBoundingClientRect();el.style.setProperty('--zl-x',Math.round(x-rect.left)+'px');el.style.setProperty('--zl-y',Math.round(y-rect.top)+'px');el.classList.add('zl-aurora-active');});},{passive:true});
el.addEventListener('pointerleave',()=>{if(s.frame){cancelAnimationFrame(s.frame);s.frame=0;}el.classList.remove('zl-aurora-active');});
}
if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>{for(const e of entries)states.get(e.target).visible=e.isIntersecting;sync();},{rootMargin:'80px'});heroes.forEach(el=>io.observe(el));}
document.addEventListener('visibilitychange',sync);if(reduced.addEventListener)reduced.addEventListener('change',sync);else if(reduced.addListener)reduced.addListener(sync);sync();
})();