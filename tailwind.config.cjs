// Include dynamic templates and CMS controls. Keep conditional class names complete.
module.exports = {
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
