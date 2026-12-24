import { review } from './conversion.js';
import { createStore, snapshot } from './store.js';
import { configure, errors, paintColor, refreshFeature } from './configurator.js';
import { steps, options } from './registry.js';
import { messages } from './i18n.js';

// Static markup only. Dynamic labels and configuration values use DOM text nodes.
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
      <div class="ws-fields"></div>
      <div class="ws-actions">
        <button data-action="back">← <span data-copy="back"></span></button>
        <button data-action="next"><span data-copy="next"></span> →</button>
      </div>
    </div>
    <div class="ws-preview"><p data-copy="loadingPreview"></p></div>
  </div>
  <dialog aria-labelledby="ws-question" aria-describedby="ws-warning">
    <h3 id="ws-question"></h3><p id="ws-warning"></p>
    <button data-action="confirm" data-copy="reset"></button>
    <button data-action="keep" data-copy="keep"></button>
    <button data-action="leave" data-copy="leave"></button>
    <button data-action="cancel" data-copy="cancel" autofocus></button>
  </dialog>`;

export function mount(root, host, emit=()=>{}) {
  const store = createStore(host);
  const once=new Set();
  function track(name,fields) {
    if (name==='complete' || name==='preview_view') {
      if (once.has(name)) return;
      once.add(name);
    }
    emit(name,store.current.ui.locale,fields);
  }
  const stepFields=id=>({step_id:id,step_number:steps.indexOf(id)+1});
  let lastStep;
  const find = selector => root.querySelector(selector);
  const button = action => find('[data-action="' + action + '"]');
  root.innerHTML = shell;
  root.tabIndex = -1;
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'Website Studio');
  const fields = find('.ws-fields');
  let pending;
  const language = find('select');
  const title = find('h3');
  const dialog = find('dialog');
  const other = host === 'id' ? 'en' : 'id';

  // Load on first visible preview only, including a mobile mode change.
  const preview=find('.ws-preview');
  let draw, loading=false, frame=0, clear=false;
  function schedule(reset=false) {
    clear ||= reset;
    if (frame) return;
    frame=requestAnimationFrame(async()=>{
      frame=0;
      if (!preview.clientWidth) return;
      if (!draw) {
        if (loading) return;
        loading=true;
        try {
          const module=await import('./preview.js');
          draw=await module.mountPreview(preview,track);
        } catch {
          track('error',{error_code:'preview'});
          const fallback=preview.querySelector('p');
          fallback.dataset.copy='previewError';
          fallback.textContent=messages[store.current.ui.locale].previewError;
          if (preview.shadowRoot) preview.shadowRoot.replaceChildren(document.createElement('slot'));
          return;
        }
      }
      draw(snapshot(store.current,true),clear);
      if (preview.clientWidth) track('preview_view');
      clear=false;
    });
  }
  new ResizeObserver(()=>schedule()).observe(preview);

  function render() {
    schedule();
    const { ui } = store.current;
    const copy = messages[ui.locale];
    const index = steps.indexOf(ui.step);
    root.lang = language.value = ui.locale;
    root.dataset.mode = ui.mode;
    root.querySelectorAll('[data-copy]').forEach(el => el.textContent = copy[el.dataset.copy]);
    find('ol').setAttribute('aria-label', copy.progress);
    root.querySelectorAll('li').forEach((item, i) => {
      if (i === index) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
      const done = store.current.validation.complete.includes(steps[i]) && i !== index;
      item.querySelector('b').textContent = done ? '✓' : i + 1;
      item.setAttribute('aria-label', copy[steps[i]] + (done ? ' · '+copy.complete : ''));
    });
    for (const mode of ['configure', 'preview']) {
      button(mode).setAttribute('aria-pressed', String(mode === ui.mode));
    }
    find('small').textContent = [copy.progress, index+1, copy.of, steps.length].join(' ');
    title.textContent = copy[ui.step];
    find('.ws-description').textContent = index ? copy[ui.step + 'Note'] : copy.intro;
    if (ui.step!==lastStep) {
      lastStep=ui.step;
      track('step_view',stepFields(ui.step));
    }
    if (ui.step==='review') review(fields,store,copy,schedule,track);
    else configure(fields,store.current,copy);
    button('back').disabled = !index;
    button('next').hidden = index === steps.length - 1;
  }

  function ask(kind) {
    const copy = messages[store.current.ui.locale];
    find('#ws-question').textContent = copy[kind + 'Title'];
    find('#ws-warning').textContent = copy[kind + 'Text'];
    button('confirm').hidden = kind === 'switch';
    button('confirm').textContent = kind==='change' ? copy.apply : copy.reset;
    if (kind==='change') {
      for (const {key,id,add} of pending.effects) {
        const row = document.createElement('span');
        row.textContent=(add?copy.add:copy.remove)+' · '+copy[key]+' · '+options[key][id].label[store.current.ui.locale];
        find('#ws-warning').append(row);
      }
    }
    button('keep').hidden = button('leave').hidden = kind !== 'switch';
    dialog.showModal();
  }

  function restore(id) {
    const target = id ? document.getElementById(id) : null;
    if (target && root.contains(target)) target.focus({preventScroll:true});
  }
  dialog.addEventListener('cancel', () => { pending=null; });
  // Keep the native picker mounted while it streams input events.
  function selectColor(value) {
    const color=value.toUpperCase();
    if (color===store.current.design.primaryColor) return;
    store.change('primaryColor',color);
    paintColor(fields,color);
    errors(fields,store.current,messages[store.current.ui.locale]);
    schedule();
  }
  fields.addEventListener('input', event => {
    if (store.current.ui.step==='review') return;
    const input=event.target;
    if (input.type==='color') return selectColor(input.value);
    if (!['text','textarea'].includes(input.type)) return;
    store.change(input.dataset.field,input.value,true);
    schedule();
    errors(fields,store.current,messages[store.current.ui.locale]);
  });
  fields.addEventListener('change', event => {
    if (store.current.ui.step==='review') return;
    const input=event.target;
    if (input.type==='color') return selectColor(input.value);
    if (!['select-one','checkbox','radio'].includes(input.type)) return;
    const before=store.current.structure.type;
    const proposal=store.change(input.dataset.field,input.value);
    if (before!==store.current.structure.type) track('type_select',{website_type:store.current.structure.type});
    schedule();
    if (!proposal && refreshFeature(input,store.current,messages[store.current.ui.locale])) return;
    render();
    restore(input.id);
    if (proposal) {
      pending={...proposal,focus:input.id};
      ask('change');
    }
  });
  fields.addEventListener('click',event=>{
    const color=event.target.dataset.color;
    if (color) selectColor(color);
  });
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
      case 'cancel': pending=null; return dialog.close();
      case 'leave':
        dialog.close();
        store.update('reset');
        schedule(true);
        render();
        return window.ZLLocale.switchPage();
      case 'keep':
        dialog.close();
        store.update('locale', other);
        render();
        return language.focus();
      case 'confirm':
        dialog.close();
        if (pending) {
          const proposal=pending;
          pending=null;
          const before=store.current.structure.type;
          proposal.confirm();
          if (before!==store.current.structure.type) track('type_select',{website_type:store.current.structure.type});
          render();
          restore(proposal.focus);
          return;
        }
        track('reset');
        once.clear();
        lastStep=null;
        store.update('reset');
        schedule(true);
        break;
      case 'configure':
      case 'preview':
        store.update('mode', action);
        return render();
      case 'edit':
        store.update('edit',event.target.dataset.step);
        break;
      case 'next':
      case 'back': {
        const previous=store.current.ui.step;
        store.update(action);
        if (previous===store.current.ui.step) {
          track('error',{error_code:'invalid_step'});
          render();
          find('[aria-invalid="true"]')?.focus();
          return;
        }
        if (action==='next') track('step_complete',stepFields(previous));
        break;
      }
      default: return;
    }
    render();
    title.focus();
  });
  track('start');
  render();
}
