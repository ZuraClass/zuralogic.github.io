// Only replace new placeholders. A later render must not rebuild existing SVGs.
(() => {
  const icons = /* ICONS */{};
  function create([tag, attrs, children = []]) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    for (const child of children) node.append(create(child));
    return node;
  }
  window.lucide = {
    createIcons(root = document) {
      for (const el of root.querySelectorAll('i[data-lucide], svg#globalAlertIcon')) {
        const name = el.dataset.lucide;
        if (el.classList.contains('lucide-' + name)) continue;
        if (!Object.hasOwn(icons, name)) continue;
        const svg = create(icons[name]);
        for (const attr of el.attributes) svg.setAttribute(attr.name, attr.value);
        for (const key of [...svg.classList]) if (key.startsWith("lucide-")) svg.classList.remove(key);
        svg.classList.add('lucide', 'lucide-' + name);
        if (!el.hasAttribute('aria-label')) svg.setAttribute('aria-hidden', 'true');
        el.replaceWith(svg);
      }
    }
  };
})();
