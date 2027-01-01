// A local comparison and a preview. Never resolve or request an entered address.
(() => {
  const root = document.getElementById('redesign')
  const dialog = document.getElementById('rd-dialog')
  if (!root || !dialog) return
  const get = id => document.getElementById('rd-' + id)
  const sectors = [...root.querySelectorAll('[data-sector]')]
  const tabs = [...root.querySelectorAll('[data-demo-tab]')]
  const examples = [...root.querySelectorAll('[data-example]')]
  function select(name) {
    for (const button of sectors) button.setAttribute('aria-pressed', String(button.dataset.sector === name))
    for (const example of examples) example.hidden = example.dataset.example !== name
  }
  for (const button of sectors) button.onclick = () => select(button.dataset.sector)
  select(sectors[0].dataset.sector)
  // The existing shared script owns the three stage controls.
  if (tabs[0].getAttribute('aria-pressed') && document.getElementById('demo-1').hidden) {
    root.classList.add('rd-ready')
    root.querySelector('.rd-sector').hidden = false
    document.querySelector('.hero a[href="#redesign"]').addEventListener('click', () => tabs[1].click())
  } else {
    for (const example of examples) example.hidden = false
  }

  const contact = get('contact')
  const target = new URL(contact.href)
  if (typeof dialog.showModal !== 'function' || target.origin !== 'https://wa.me' ||
      target.username || target.password || !/^\/\d{9,15}$/.test(target.pathname)) return
  const opt = get('opt'), address = get('url'), focus = get('topic')
  const preview = get('preview'), confirm = get('confirm'), next = get('next')
  // Public-style ASCII origin only. Syntax is not proof of DNS, ownership or reachability.
  function origin(value) {
    if (value.length > 262 || /[^A-Za-z0-9.:/-]/.test(value)) return ''
    const match = /^https:\/\/([a-z0-9.-]{4,253})\/?$/i.exec(value)
    if (!match) return ''
    const domain = match[1].toLowerCase(), parts = domain.split('.')
    if (parts.length < 2 || !/^[a-z]{2,63}$/.test(parts.at(-1))) return ''
    if (parts.some(s => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s) ||
        /^xn--|^(localhost|localdomain|local|internal|intranet|private|lan|home|corp|invalid|test|example|onion|arpa|alt)$/.test(s))) return ''
    if (/(^|\.)(nip\.io|sslip\.io|lvh\.me|localtest\.me|example\.(org|com|net))$/.test(domain)) return ''
    return 'https://' + domain + '/'
  }
  function message() {
    let text = dialog.dataset.message
    if (focus.value) text += '\n' + (document.documentElement.lang === 'en' ? 'My goal is to ' : 'Saya ingin ') +
      focus.selectedOptions[0].dataset.purpose + '.'
    if (opt.checked) {
      const site = origin(address.value)
      if (!site) return ''
      text += '\nWebsite: ' + site
    }
    return text
  }
  function update(report = false) {
    confirm.checked = false
    next.disabled = true
    get('field').hidden = !opt.checked
    if (!opt.checked) address.value = ''
    const text = message()
    preview.textContent = text
    confirm.disabled = !text
    const invalid = !text && (report || !!address.value)
    get('error').hidden = !invalid
    address.setAttribute('aria-invalid', String(invalid))
  }
  function reset() {
    opt.checked = false
    focus.value = ''
    update()
  }
  function open(topic) {
    reset()
    focus.value = topic
    update()
    dialog.showModal()
    dialog.scrollTop = 0
  }
  opt.onchange = () => { update(); if (opt.checked) address.focus() }
  focus.onchange = address.oninput = () => update()
  address.onblur = () => { if (opt.checked && !origin(address.value)) update(true) }
  confirm.onchange = () => { next.disabled = !confirm.checked || !message() || preview.textContent !== message() }
  next.onclick = event => {
    const text = message()
    if (!event.isTrusted || !dialog.open || !confirm.checked || !text || preview.textContent !== text) return update(true)
    const destination = new URL(target.pathname, target.origin)
    destination.searchParams.set('text', text)
    window.open(destination.href, '_blank', 'noopener,noreferrer')
    reset()
    dialog.close()
  }
  get('close').onclick = () => dialog.close()
  dialog.onclose = () => { if (!dialog.open) reset() }
  const clean = () => { if (dialog.open) dialog.close(); reset() }
  window.addEventListener('pagehide', clean)
  window.addEventListener('pageshow', clean)
  contact.onclick = e => { e.preventDefault(); open('') }
  if (!root.classList.contains('rd-ready')) return
  const discuss = root.querySelector('.rd-open')
  discuss.hidden = false
  discuss.onclick = () => open(sectors.find(b => b.getAttribute('aria-pressed') === 'true').dataset.sector)
  reset()
})()
