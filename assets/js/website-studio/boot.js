// Keep the static consultation link independent of all Studio resources.
const section = document.getElementById('website-studio');
const app = section.querySelector('#ws-app');
const trigger = section.querySelector('[aria-controls="ws-app"]');
const error = section.querySelector('[role="status"]');
const language=document.documentElement.lang;
const analyticsSettings=null;
let emit=()=>{};
if (analyticsSettings) {
  import('./analytics.js').then(({createAnalytics})=>{
    emit=createAnalytics(analyticsSettings);
  }).catch(()=>{});
}
const report=(name,fields)=>emit(name,language,fields);
const intro=section.querySelector('.intro');
if ('IntersectionObserver' in window) {
  const observer=new IntersectionObserver(entries=>{
    if (entries.some(entry=>entry.isIntersecting)) {
      observer.disconnect();
      report('view');
    }
  });
  observer.observe(intro);
}
for (const [location,parent] of [['hero',document.querySelector('.hero .actions')],['intro',intro]]) {
  parent.querySelector('a[href^="https://wa.me/6282177755114"]')?.addEventListener('click',()=>{
    report('whatsapp_click',{cta_location:location});
  });
}
let loading;

function stylesheet() {
  return new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/assets/css/zl-website-studio.css';
    link.onload = resolve;
    link.onerror = () => {
      link.remove();
      reject(new Error('Studio CSS unavailable'));
    };
    document.head.append(link);
  });
}

async function activate(explicit=false) {
  if (loading) return;
  const fresh=app.hidden;
  const initialFocus=document.activeElement;
  const initialScroll=window.scrollY;
  if (app.hidden) {
    loading = true;
    error.hidden = true;
    section.dataset.loading='';

    trigger.setAttribute('aria-busy', 'true');
    try {
      const [studio] = await Promise.all([import('./studio.js'), stylesheet()]);
      studio.mount(app,language,(...args)=>emit(...args));
      app.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      trigger.textContent=language==='id'?'Ke pengaturan →':'Go to controls →';
    } catch {
      error.hidden = false;
      report('error',{error_code:'load'});
      return;
    } finally {
      delete section.dataset.loading;
      loading = false;
      trigger.removeAttribute('aria-busy');
    }
  }
  // Fragment visits keep native focus and history. Only an explicit opener moves to controls.
  if (!explicit) return;
  // Commit the new layout before scrolling. Never undo navigation during a slow import.
  function focusControls() {
    if (document.activeElement!==initialFocus || Math.abs(window.scrollY-initialScroll)>2) return;
    if (initialFocus!==trigger && initialFocus!==document.body) return;
    app.focus({preventScroll:true});
    app.scrollIntoView({block:'start',behavior:'instant'});
  }
  if (fresh) requestAnimationFrame(()=>requestAnimationFrame(focusControls));
  else focusControls();
}

trigger.hidden = false;
trigger.addEventListener('click',()=>activate(true));
function handleAnchor() {
  if (location.hash === '#website-studio') activate();
}
window.addEventListener('hashchange', handleAnchor);
handleAnchor();
