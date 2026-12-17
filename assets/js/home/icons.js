/* Local, dependency-free outline icon fallback. Only unresolved placeholders are replaced. */
(function () {
  'use strict';
  const paths = {
    'x':'M6 6l12 12M18 6 6 18','arrow-down':'M12 5v14m-7-7 7 7 7-7','chevron-down':'m6 9 6 6 6-6','chevron-left':'m15 18-6-6 6-6','chevron-right':'m9 18 6-6-6-6',
    'shopping-cart':'M2 3h3l3 12h11l2-8H6M10 20h.01M18 20h.01','eye':'M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    'image':'M3 3h18v18H3ZM3 16l5-5 4 4 3-3 6 6M16 7h.01','images':'M6 3h15v15H6ZM3 7v14h14M6 14l4-4 4 4 2-2 5 5',
    'maximize-2':'M14 3h7v7M21 3l-7 7M3 14v7h7M3 21l7-7','link':'M10 13l4-4m-6 6-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m4 10a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2',
    'share-2':'M6 12l12-7M6 12l12 7M8 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0M21 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    'headset':'M3 13V11a9 9 0 0 1 18 0v6c0 3-3 4-7 4M3 12h4v7H3ZM17 12h4v7h-4Z',
    'sparkles':'M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6ZM5 16v6m-3-3h6M20 14v6m-3-3h6',
    'store':'M3 10h18v11H3ZM2 10l2-7h16l2 7M9 21v-7h6v7',
    'warehouse':'M3 9l9-6 9 6v12H3ZM7 21v-9h10v9M7 16h10',
    'arrow-left':'M19 12H5m7 7-7-7 7-7','arrow-right':'M5 12h14m-7-7 7 7-7 7','arrow-up-right':'M7 17 17 7M7 7h10v10',
    'menu':'M4 6h16M4 12h16M4 18h16','check':'m5 12 4 4L19 6','check-circle-2':'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M7 12l3 3 7-7',
    'message-circle':'M21 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 15-4Z','messages-square':'M3 4h14v11H7l-4 3V4Zm16 4h2v12l-4-3h-6',
    'globe':'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
    'smartphone':'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm4 17h2',
    'layout-dashboard':'M3 3h8v11H3V3Zm10 0h8v6h-8V3ZM3 16h8v5H3v-5Zm10-5h8v10h-8V11Z',
    'layout-template':'M3 4h18v16H3V4Zm0 5h18M9 9v11',
    'workflow':'M3 3h6v6H3V3Zm12 12h6v6h-6v-6ZM9 6h6a3 3 0 0 1 3 3v6M6 9v6a3 3 0 0 0 3 3h6',
    'boxes':'M3 4h8v8H3V4Zm10 8h8v8h-8v-8ZM3 14h8v6H3v-6Z',
    'package':'m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5M12 12v10',
    'package-check':'m12 2 9 5v6M3 7l9 5 9-5M12 12v10L3 17V7l9-5m3 15 2 2 5-5',
    'shield-check':'m12 2 9 4v6c0 5-5 9-9 10-4-1-9-5-9-10V6l9-4Zm-4 10 3 3 5-6',
    'map-pin':'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    'shopping-bag':'M4 7h16l1 14H3L4 7Zm4 0V6a4 4 0 0 1 8 0v1',
    'receipt':'M5 3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2V3Zm4 6h6m-6 4h6m-6 4h3',
    'bar-chart-3':'M3 3v18h18M8 17v-5m5 5V7m5 10V4',
    'graduation-cap':'m2 9 10-5 10 5-10 5-10-5Zm4 2v6c4 3 8 3 12 0v-6m4-2v7',
    'languages':'M3 5h12M9 2v3m3 0c-1 6-4 9-9 12m2-8c2 4 5 6 9 8m0 4 4-10 4 10m-7-3h6',
    'mail':'M3 5h18v14H3V5Zm0 1 9 7 9-7','send':'m22 2-7 20-4-9-9-4 20-7ZM11 13 22 2',
    'play':'m8 4 13 8-13 8V4Z','youtube':'M3 5h18v14H3V5Zm7 3 6 4-6 4V8Z',
    'instagram':'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm9 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0m2-6h.01',
    'facebook':'M14 21v-8h3l1-4h-4V7c0-2 1-3 4-2V2h-3c-4 0-5 3-5 5v2H7v4h3v8',
    'file-text':'M5 2h9l5 5v15H5V2Zm9 0v6h5M8 12h8m-8 4h8',
    'database':'M3 6c0-5 18-5 18 0s-18 5-18 0Zm0 0v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',
    'clock':'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
    'lock':'M5 10h14v11H5V10Zm3 0V6a4 4 0 1 1 8 0v4m-4 5v2',
    'user':'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a8 8 0 0 1 16 0v2',
    'users':'M15 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M3 21v-2a8 8 0 0 1 16 0v2m1-17a4 4 0 0 1 0 7m1 3a6 6 0 0 1 2 5',
    'search':'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
    'zap':'m13 2-9 12h7l-1 8 10-12h-7l1-8Z',
    'info':'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6m0-10h.01',
    'qr-code':'M3 3h7v7H3V3Zm11 0h7v7h-7V3ZM3 14h7v7H3v-7Zm11 0h3v3h4v4h-7v-7Z',
    'home':'m3 10 9-8 9 8v11h-7v-7h-4v7H3V10Z',
    'bell':'M5 17h14l-2-3V8a5 5 0 0 0-10 0v6l-2 3Zm5 3a2 2 0 0 0 4 0',
    'settings':'M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M19 5l-3 3m-8 8-3 3M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    'list':'M8 5h13M8 12h13M8 19h13M3 5h1m-1 7h1m-1 7h1',
    'plus-circle':'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M7 12h10m-5-5v10'
  };
  const aliases = {'check-circle':'check-circle-2','globe-2':'globe','package-open':'package','blocks':'boxes','building-2':'home','clipboard-check':'file-text','file-check-2':'file-text','folder-kanban':'layout-dashboard','gauge':'bar-chart-3','list-video':'list','video':'youtube','bell-plus':'bell','key-round':'lock','settings-2':'settings','shapes':'boxes','scan-line':'qr-code','plug-zap':'zap','rocket':'zap','flame':'zap','hammer':'settings','handshake':'users','mouse-pointer-click':'check','pen-tool':'file-text','rotate-ccw':'arrow-left','at-sign':'mail','sigma':'bar-chart-3','wifi-off':'info'};
  window.zlFallbackIcons = function () {
    document.querySelectorAll('i[data-lucide]').forEach(function (el) {
      const name = el.getAttribute('data-lucide');
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns,'svg');
      for (const [k,v] of Object.entries({viewBox:'0 0 24 24',width:'24',height:'24',fill:'none',stroke:'currentColor','stroke-width':'2','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false',class:el.className+' zl-local-icon'})) svg.setAttribute(k,v);
      const path = document.createElementNS(ns,'path');
      path.setAttribute('d',paths[name] || paths[aliases[name]] || paths.info);
      svg.appendChild(path); el.replaceWith(svg);
    });
  };
})();
