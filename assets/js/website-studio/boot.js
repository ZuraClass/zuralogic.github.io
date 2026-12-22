// Keep the static consultation link independent of all Studio resources.
const section = document.getElementById('website-studio');
const app = section.querySelector('#ws-app');
const trigger = section.querySelector('[aria-controls="ws-app"]');
const error = section.querySelector('[role="status"]');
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

async function activate() {
  if (loading) return;
  if (app.hidden) {
    loading = true;
    error.hidden = true;
    trigger.setAttribute('aria-busy', 'true');
    try {
      const [studio] = await Promise.all([import('./studio.js'), stylesheet()]);
      studio.mount(app, document.documentElement.lang);
      app.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
    } catch {
      error.hidden = false;
      return;
    } finally {
      loading = false;
      trigger.removeAttribute('aria-busy');
    }
  }
  app.focus({preventScroll: true});
  app.scrollIntoView({block: 'start', behavior: 'instant'});
}

trigger.hidden = false;
trigger.addEventListener('click', activate);
function handleAnchor() {
  if (location.hash === '#website-studio') activate();
}
window.addEventListener('hashchange', handleAnchor);
handleAnchor();
