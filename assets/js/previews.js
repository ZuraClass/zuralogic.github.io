// All state stays in the sample. No orders, emails or reservations are submitted.
(() => {
  const lab = document.querySelector('.studio-lab, .lab');
  if (!lab) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  lab.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-view')) {
      const comparison = button.closest('.comparison');
      comparison.querySelectorAll('[data-view]').forEach(control =>
        control.setAttribute('aria-pressed', String(button === control)));
      comparison.querySelectorAll('[data-look]').forEach(panel =>
        panel.hidden = panel.dataset.look !== button.dataset.view);
    }
    const sample = button.closest('.sample');
    if (!sample) return;
    if (sample.matches('.retreat')) {
      const copy = sample.querySelector('.retreat-copy');
      const detail = sample.querySelector('.retreat-detail');
      detail.hidden = !detail.hidden;
      copy.hidden = !detail.hidden;
      (detail.hidden ? copy : detail).querySelector('button').focus({preventScroll:true});
    } else if (sample.matches('.register')) {
      const qty = sample.querySelector('[data-qty]');
      const count = Math.max(0, Math.min(9, Number(qty.textContent) + Number(button.dataset.count)));
      const money = n => 'Rp ' + n.toLocaleString('id-ID');
      qty.textContent = count;
      sample.querySelector('[data-line]').textContent = money(count * 24000);
      const total = sample.querySelector('[data-total]');
      total.textContent = money(count * 24000 + 18000);
      sample.querySelector('[data-count="-1"]').disabled = count === 0;
      sample.querySelector('[data-count="1"]').disabled = count === 9;
      if (!reduced.matches) total.animate?.([{transform:'scale(.93)'}, {transform:'scale(1)'}], 220);
    } else if (sample.matches('.workspace')) {
      for (const item of sample.querySelectorAll('li')) {
        for (const animation of item.getAnimations()) {
          animation.currentTime = 0;
          animation.play();
        }
      }
    }
  });
})();
