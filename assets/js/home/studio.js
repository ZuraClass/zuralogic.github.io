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
    const stage = lab.querySelector('.studio-stage');
    const auto = lab.querySelector('[data-studio-auto]');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let cartReady = false;
    let current = 0, paused = false, inView = !('IntersectionObserver' in window), timer;

    function report(event, interaction_type) {
      track(event, { solution: tabs[current].dataset.studioMode, interaction_type, locale: LANG });
    }

    function schedule() {
      clearTimeout(timer);
      if (paused || !inView || document.hidden || reduced.matches) return;
      // Leave the rotation control usable without moving focus after resume.
      if (lab.contains(document.activeElement) && !auto.matches(':focus')) return;
      if (matchMedia('(hover: hover)').matches && lab.matches(':hover') && !auto.matches(':hover')) return;
      timer = setTimeout(() => {
        select(current + 1);
        schedule();
      }, 7200);
    }
    function setPaused(value) {
      paused = value;
      auto.hidden = reduced.matches;
      auto.querySelector('span').textContent = paused
        ? t('Lanjutkan rotasi', 'Resume rotation') : t('Jeda rotasi', 'Pause rotation');
      auto.dataset.paused = String(paused);
      schedule();
    }
    function select(index, interaction) {
      current = (index + tabs.length) % tabs.length;
      // The static menu reserves its final space. Defer cart work until first use.
      const mode = tabs[current].dataset.studioMode;
      if (mode === 'apps' && !cartReady) {
        setupCart(lab.querySelector('.lab-pos'), action => report('studio_lab_demo_interaction', action));
        cartReady = true;
      }
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === current));
        tab.tabIndex = i === current ? 0 : -1;
      });
      panels.forEach(panel => {
        const inactive = panel.dataset.studioPanel !== mode;
        panel.inert = inactive;
        panel.setAttribute('aria-hidden', String(inactive));
      });
      if (interaction) {
        setPaused(true);
        if (interaction === 'key_select') tabs[current].focus();
        report('studio_lab_tab_select', interaction);
      }
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', e => select(i, e.detail ? 'click' : 'key_select'));
      tab.addEventListener('keydown', e => {
        const next = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:tabs.length-1}[e.key];
        if (next === undefined) return;
        e.preventDefault();
        select(next, 'key_select');
      });
    });
    auto.addEventListener('click', () => {
      setPaused(!paused);
      report('studio_lab_demo_interaction', paused ? 'pause_rotation' : 'resume_rotation');
    });
    stage.addEventListener('pointerdown', () => setPaused(true));
    stage.addEventListener('click', e => {
      setPaused(true);
      if (e.target.closest('.lab-link')) report('studio_lab_solution_click', 'explore');
      const button = e.target.closest('[data-side]');
      if (!button) return;
      const comparison = button.closest('.lab-compare');
      comparison.dataset.show = button.dataset.side;
      comparison.querySelectorAll('[data-side]').forEach(side => {
        side.setAttribute('aria-pressed', String(side === button));
      });
      report('studio_lab_demo_interaction', button.dataset.side);
    });
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', () => setPaused(paused));
    for (const event of ['pointerenter', 'pointerleave', 'focusin', 'focusout']) {
      lab.addEventListener(event, () => queueMicrotask(schedule));
    }
    auto.addEventListener('pointerleave', schedule);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.intersectionRatio >= .15;
        schedule();
      }, {threshold:.15}).observe(lab);
    }
    setPaused(false);
  }

  // The menu is the source of product names and integer prices. Keep the same
  // row nodes throughout the session so keyboard focus survives quantity edits.
  function setupCart(pos, report) {
    const items = pos.querySelector('.lab-items');
    const empty = items.querySelector('[data-empty]');
    const reset = pos.querySelector('[data-reset-cart]');
    // Prices are whole rupiah. Keep the compact Rp prefix even on a 320px screen.
    const amount = new Intl.NumberFormat(t('id-ID', 'en-US'));
    const money = value => t('Rp', 'IDR\u00a0') + amount.format(value);
    const products = Array.from(pos.querySelectorAll('[data-price]'), button => {
      const name = button.querySelector('b').textContent;
      const price = Number(button.dataset.price);
      const row = document.createElement('div');
      row.className = 'lab-line';
      row.innerHTML = '<span></span><button type="button">−</button><b></b><button type="button">+</button><strong></strong><button type="button">×</button>';
      row.querySelector('span').textContent = name;
      items.append(row);
      const product = { button, price, row, quantity:0 };
      const [minus, plus, remove] = row.querySelectorAll('button');
      minus.setAttribute('aria-label', t('Kurangi ', 'Decrease ') + name);
      plus.setAttribute('aria-label', t('Tambah ', 'Increase ') + name);
      remove.setAttribute('aria-label', t('Hapus ', 'Remove ') + name);
      button.addEventListener('click', () => change(product, 1, 'add_item'));
      minus.addEventListener('click', () => change(product, -1, 'decrease'));
      plus.addEventListener('click', () => change(product, 1, 'increase'));
      remove.addEventListener('click', () => change(product, -product.quantity, 'remove_item'));
      return product;
    });
    function change(product, delta, action) {
      product.quantity = Math.max(0, product.quantity + delta);
      if (!product.quantity && product.row.contains(document.activeElement)) product.button.focus();
      render();
      report(action);
    }
    function render() {
      let quantity = 0, total = 0;
      for (const item of products) {
        item.row.hidden = !item.quantity;
        if (!item.quantity) continue;
        const subtotal = item.price * item.quantity;
        item.row.querySelector('b').textContent = item.quantity;
        item.row.querySelector('strong').textContent = money(subtotal);
        quantity += item.quantity;
        total += subtotal;
      }
      empty.hidden = quantity > 0;
      pos.querySelector('[data-quantity]').textContent = quantity;
      pos.querySelector('[data-total]').textContent = money(total);
    }
    reset.addEventListener('click', () => {
      products.forEach(product => { product.quantity = 0; });
      render();
      report('reset_cart');
    });
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
