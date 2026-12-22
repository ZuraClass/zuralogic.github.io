import { createStore } from './store.js';
import { steps, example } from './registry.js';
import { messages } from './i18n.js';

// Static markup only. The sample name stays in the native input and store.
const shell = `
  <div class="ws-tools">
    <strong><i aria-hidden="true"></i>Website Studio</strong>
    <label><span data-copy="language"></span>
      <select><option value="id" lang="id">Indonesia</option><option value="en" lang="en">English</option></select>
    </label>
    <button data-action="reset"><span aria-hidden="true">↺</span> <span data-copy="reset"></span></button>
  </div>
  <ol>${steps.map((id,i) => `<li><b>${i+1}</b><span data-copy="${id}"></span></li>`).join('')}</ol>
  <div class="ws-modes">
    <button data-action="configure" data-copy="configure"></button>
    <button data-action="preview" data-copy="preview"></button>
  </div>
  <div class="ws-columns">
    <div class="ws-form">
      <small></small>
      <h3 tabindex="-1"></h3>
      <p class="ws-description"></p>
      <div class="ws-fields">
        <label><span data-copy="name"></span>
          <input type="text" maxlength="80" autocomplete="off" spellcheck="false" dir="auto">
        </label>
        <div class="ws-industry">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">
            <path d="M2 21h20M5 21V4l11-2v19M16 10h4v11M8 8h2m2 0h1M8 12h2m2 0h1M8 16h2m2 0h1"/>
          </svg>
          <div><span data-copy="industry"></span><strong></strong></div>
        </div>
      </div>
      <div class="ws-actions">
        <button data-action="back">← <span data-copy="back"></span></button>
        <button data-action="next"><span data-copy="next"></span> →</button>
      </div>
    </div>
    <div class="ws-preview">
      <strong data-copy="sample"></strong>
      <div class="ws-browser" aria-hidden="true">
        <div class="ws-bar"><i></i><i></i><i></i></div>
        <div class="ws-landscape">
          <svg viewBox="0 0 500 170" preserveAspectRatio="none">
            <circle cx="366" cy="56" r="27" fill="#fff4d5"/>
            <path fill="#a6b7ef" d="M0 148L90 57L168 130L296 35L500 155V170H0Z"/>
            <path fill="#758dd6" d="M0 125Q96 65 207 120T500 66V170H0Z"/>
            <path fill="#425ab0" d="M0 116Q120 192 283 120T500 120V170H0Z"/>
            <path fill="#263976" d="M0 151Q96 108 228 151T500 136V170H0Z"/>
          </svg>
        </div>
        <div class="ws-blocks"><i></i><i></i><i></i></div>
      </div>
      <p data-copy="note"></p>
    </div>
  </div>
  <dialog aria-labelledby="ws-question" aria-describedby="ws-warning">
    <h3 id="ws-question"></h3><p id="ws-warning"></p>
    <button data-action="confirm" data-copy="reset"></button>
    <button data-action="keep" data-copy="keep"></button>
    <button data-action="leave" data-copy="leave"></button>
    <button data-action="cancel" data-copy="cancel" autofocus></button>
  </dialog>`;

export function mount(root, host) {
  const store = createStore(host);
  const find = selector => root.querySelector(selector);
  const button = action => find('[data-action="' + action + '"]');
  root.innerHTML = shell;
  root.tabIndex = -1;
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'Website Studio');
  const input = find('input');
  const language = find('select');
  const title = find('h3');
  const dialog = find('dialog');
  const other = host === 'id' ? 'en' : 'id';

  function render() {
    const { ui, business } = store.current;
    const copy = messages[ui.locale];
    const index = steps.indexOf(ui.step);
    root.lang = language.value = ui.locale;
    root.dataset.mode = ui.mode;
    root.querySelectorAll('[data-copy]').forEach(el => el.textContent = copy[el.dataset.copy]);
    find('ol').setAttribute('aria-label', copy.progress);
    root.querySelectorAll('li').forEach((item, i) => {
      if (i === index) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
      item.querySelector('b').textContent = i < index ? '✓' : i + 1;
    });
    for (const mode of ['configure', 'preview']) {
      button(mode).setAttribute('aria-pressed', String(mode === ui.mode));
    }
    find('small').textContent = [copy.progress, index+1, copy.of, steps.length].join(' ');
    title.textContent = copy[ui.step];
    find('.ws-description').textContent = index ? copy[ui.step + 'Note'] : copy.intro;
    find('.ws-fields').hidden = index !== 0;
    find('.ws-industry strong').textContent = example[ui.locale + 'Label'];
    input.placeholder = copy.hint;
    if (input.value !== business.name) input.value = business.name;
    button('back').disabled = !index;
    button('next').hidden = index === steps.length - 1;
  }

  function ask(kind) {
    const copy = messages[store.current.ui.locale];
    find('#ws-question').textContent = copy[kind + 'Title'];
    find('#ws-warning').textContent = copy[kind + 'Text'];
    button('confirm').hidden = kind !== 'reset';
    button('keep').hidden = button('leave').hidden = kind !== 'switch';
    dialog.showModal();
  }

  input.addEventListener('input', () => store.update('name', input.value));
  language.addEventListener('change', () => {
    store.update('locale', language.value);
    render();
  });
  // Capture before services.js handles the ordinary language link.
  const link = document.querySelector('#langBtn[data-language-link]');
  link?.addEventListener('click', event => {
    if (!store.current.provenance.dirty || event.button || event.ctrlKey ||
        event.shiftKey || event.altKey || event.metaKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    ask('switch');
  }, true);

  root.addEventListener('click', event => {
    const action = event.target.closest('button')?.dataset.action;
    switch (action) {
      case 'reset': return ask('reset');
      case 'cancel': return dialog.close();
      case 'leave':
        dialog.close();
        store.update('reset');
        render();
        return window.ZLLocale.switchPage();
      case 'keep':
        dialog.close();
        store.update('locale', other);
        render();
        return language.focus();
      case 'confirm':
        dialog.close();
        store.update('reset');
        break;
      case 'configure':
      case 'preview':
        store.update('mode', action);
        return render();
      case 'next':
      case 'back': {
        const index = steps.indexOf(store.current.ui.step);
        store.update('step', steps[index + (action === 'next' ? 1 : -1)]);
        break;
      }
      default: return;
    }
    render();
    title.focus();
  });
  render();
}
