/* Studio Lab: independent from legacy dashboard and homepage initialization. */
(function () {
  'use strict';
  function init() {
    // Pause only decorative continuous animations; never hide content or stop an active interaction.
    if('IntersectionObserver' in window){
      const motion=document.querySelectorAll('.bob,.scanline,.pagescroll,.spin-slow,.ping2,.marquee-track');
      const observer=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('zl-motion-paused',!entry.isIntersecting)),{rootMargin:'120px'});
      motion.forEach(el=>observer.observe(el));
    }
    function syncVisibility(){document.documentElement.classList.toggle('zl-page-hidden',document.hidden);}
    document.addEventListener('visibilitychange',syncVisibility);syncVisibility();
    const lab = document.querySelector('.studio-lab');
    if (!lab) return;
    const tabs = Array.from(lab.querySelectorAll('[data-studio-mode]'));
    const panels = Array.from(lab.querySelectorAll('[data-studio-panel]'));
    if(!tabs.length)return;
    let current = 0, paused = false, visible = true;
    const auto = lab.querySelector("[data-studio-auto]");
    function setPaused(value) { paused = value; if (auto) auto.setAttribute("aria-pressed", String(!paused)); }
    if (auto) auto.addEventListener("click", () => setPaused(!paused));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    function select(index, focus) {
      current = (index + tabs.length) % tabs.length;
      const mode = tabs[current].dataset.studioMode;
      tabs.forEach((tab,i) => { tab.setAttribute('aria-selected', String(i === current)); tab.tabIndex = i === current ? 0 : -1; });
      panels.forEach(panel => { panel.hidden = panel.dataset.studioPanel !== mode; });
      if (focus) tabs[current].focus();
    }
    tabs.forEach((tab,i) => {
      tab.addEventListener('click', () => { setPaused(true); select(i,false); });
      tab.addEventListener('keydown', e => {
        const next = {ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1}[e.key];
        if (next === undefined) return;
        e.preventDefault(); setPaused(true); select(next,true);
      });
    });
    lab.querySelector('.studio-stage').addEventListener('click', () => setPaused(true));
    // Stop automatic cycling once the user interacts with the preview.
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, {threshold:.15}).observe(lab);
    select(0,false);
    window.setInterval(() => { if (!paused && visible && !document.hidden && !reduced.matches && !lab.matches(':hover') && !lab.contains(document.activeElement)) select(current+1,false); }, 7200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
