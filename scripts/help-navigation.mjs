// Preserve the shared button styling. Help Center visitors can skip directly to human contact.
export function helpNavigation(html, contact = false, en = false) {
  const href = contact ? '#consultation' : '/gethelp/';
  const idLabel = contact ? 'Hubungi tim' : 'Cari solusi';
  const enLabel = contact ? 'Contact the team' : 'Find a solution';
  const icon = contact
    ? '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-4a8.5 8.5 0 1 1 15-4.5Z"/>'
    : '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>';
  const link = `<a class="zl-wa" href="${href}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${icon}</svg><span data-en="${enLabel}">${en ? enLabel : idLabel}</span></a>`;
  let count = 0;
  const result = html.replace(/<header id="nav"[\s\S]*?<\/header>/, header =>
    header.replace(/<a class="zl-wa"[^>]*>[\s\S]*?<\/a>/g, () => {
      count++;
      return link;
    }));
  if (count !== 2) throw Error('Expected desktop and mobile header actions');
  return result;
}
