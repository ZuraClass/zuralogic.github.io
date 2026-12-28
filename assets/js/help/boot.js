// Development preview only. Selection never leaves the current document.
const panel = document.querySelector('#assistant');
const choices = [...panel.querySelectorAll('[data-intent]')];
const reset = panel.querySelector('[data-reset]');
const status = panel.querySelector('[data-result]');

function select(active) {
  for (const button of choices) button.setAttribute('aria-pressed', String(button === active));
  status.textContent = active
    ? status.dataset.label + ': ' + active.querySelector('strong').textContent
    : status.dataset.empty;
  panel.querySelector('progress').value = active ? 1 : 0;
  reset.disabled = !active;
}
for (const button of choices) {
  button.disabled = false;
  button.addEventListener('click', () => select(button));
}
reset.addEventListener('click', () => {
  select(null);
  choices[0].focus();
});
select(null);
panel.querySelector('.hc-actions').hidden = false;
