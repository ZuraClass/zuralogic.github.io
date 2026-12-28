// Include dynamic templates and CMS controls. Keep conditional class names complete.
module.exports = {
  // Keep the Phase 02 utility bundle stable during the legacy Help transition.
  safelist: ["w-[480px]", "disabled:opacity-70", "disabled:hover:bg-zura-navy", "opacity-75",
    "disabled:cursor-not-allowed", "to-[#E5F0FF]", "resize-y", "sm:px-8", "opacity-40",
    "active:scale-[.98]", "via-[#F4F8FF]", "w-[55%]", "sm:py-14", "bg-zura-navy/20",
    "via-blue-700", "text-emerald-900", "-left-24", "me-3", "text-end", "md:block",
    "opacity-25", "h-[60%]", "h-[480px]"],
  content: [
    './index.html', './privacy.html', './terms.html',
    './{about,auth,catalog,gethelp,products}/index.html',
    // Website Studio uses isolated CSS and no Lucide. Its action IDs are not utilities or icons.
    './resources/*/index.html', './assets/js/*.js', './assets/js/home/**/*.js', './assets/zl-products.js'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Sora', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      colors: {
        zura: { navy: '#0A1931', deep: '#152A4A', blue: '#2563EB', light: '#EFF6FF', ice: '#DBEAFE' }
      }
    }
  }
};
