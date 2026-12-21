// Shared services.js owns the pressed states and panel visibility.
(() => {
  const lab = document.querySelector('.lab.nala');
  if (!lab) return;
  const find = selector => lab.querySelector(selector);
  const tabs = Array.from(lab.querySelectorAll('[data-demo-tab]'));
  const focus = node => node.focus({ preventScroll: true });
  const home = find('.nala-home');
  const story = find('.nala-story');
  const content = find('.nala-scroll');
  const dock = find('.nala-dock');
  const inquiry = find('.nala-inquiry');
  const book = find('[data-book]');
  const date = find('input');
  const guests = find('select');
  const summary = find('output');
  const menu = find('[data-mobile]');
  const links = find('#nala-links');
  const english = document.documentElement.dataset.locale === 'en';
  let opener = find('[data-about]');

  find('.lab-tabs').addEventListener('keydown', event => {
    const index = tabs.indexOf(event.target);
    const next = {ArrowRight:index+1, ArrowLeft:index-1, Home:0, End:tabs.length-1}[event.key];
    if (index < 0 || next === undefined) return;
    event.preventDefault();
    const tab = tabs[(next+tabs.length)%tabs.length];
    tab.focus();
    tab.click();
  });

  function profile(about) {
    home.hidden = about;
    story.hidden = !about;
    (about ? story : home).scrollTop = 0;
    focus(about ? find('[data-home]') : opener);
  }
  function booking(open) {
    content.hidden = dock.hidden = open;
    inquiry.hidden = !open;
    if (open) inquiry.scrollTop = 0;
    book.setAttribute('aria-expanded', String(open));
    focus(open ? date : book);
  }
  function toggleMenu(open) {
    links.hidden = !open;
    find('.nala-mobile > [data-profile]').inert = open;
    menu.setAttribute('aria-expanded', String(open));
    focus(open ? links.querySelector('button') : menu);
  }

  function scrollHint() {
    if (!content.clientHeight) return;
    const end = content.scrollTop + content.clientHeight >= content.scrollHeight - 2;
    const hint = find('[data-scroll]');
    const label = end ? (english ? 'Back to top' : 'Ke atas') : (english ? 'Scroll down' : 'Gulir ke bawah');
    if (hint.textContent !== label) hint.textContent = label;
  }
  content.addEventListener('scroll', scrollHint, {passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(scrollHint).observe(content);
  inquiry.addEventListener('input', () => { summary.textContent = ''; });
  lab.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-about')) {
      opener = button;
      profile(true);
    } else if (button.hasAttribute('data-home')) profile(false);
    else if (button.hasAttribute('data-scroll')) {
      const end = content.scrollTop + content.clientHeight >= content.scrollHeight - 2;
      content.scrollTop = end ? 0 : content.scrollTop + content.clientHeight * .8;
    } else if (button === book) booking(true);
    else if (button.hasAttribute('data-close')) booking(false);
    else if (button.hasAttribute('data-summary')) {
      if (!date.reportValidity()) return;
      const day = date.valueAsDate.toLocaleDateString(english ? 'en-GB' : 'id-ID', {dateStyle:'medium', timeZone:'UTC'});
      const party = english ? (guests.value === '1' ? '1 guest' : '2 guests') : guests.value + ' tamu';
      summary.textContent = [day, party, english ? '2 nights' : '2 malam'].join(' · ');
    } else if (button === menu) toggleMenu(links.hidden);
    else if (button.hasAttribute('data-profile')) {
      const about = button.hasAttribute('data-story');
      toggleMenu(false);
      tabs[0].click();
      opener = find('[data-about]');
      profile(about);
    }
  });
  lab.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (inquiry.contains(event.target)) booking(false);
    else if (!links.hidden && find('.nala-mobile').contains(event.target)) toggleMenu(false);
    else if (story.contains(event.target)) profile(false);
  });

  let visible = true;
  const pause = () => lab.toggleAttribute('data-paused', document.hidden || !visible);
  document.addEventListener('visibilitychange', pause);
  pause();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      pause();
    }).observe(find('.nala-devices'));
  }
})();
