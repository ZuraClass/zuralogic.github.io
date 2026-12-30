// GitHub Pages serves committed files. No Node runtime or build step on the host.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {transformSync,buildSync} from 'esbuild';
import {icons} from 'lucide';
import config from '../tailwind.config.cjs';

const read = file => fs.readFileSync(file, 'utf8');
const write = (name, data) => fs.writeFileSync('assets/dist/' + name, data);
fs.mkdirSync('assets/dist', {recursive: true});
// Only bundle the official PKCE helpers. No session persistence or auto-refresh.
buildSync({
  entryPoints:['src/review-recovery.js'],outfile:'assets/dist/review-recovery.js',
  bundle:true,minify:true,format:'iife',platform:'browser',supported:{'template-literal':false},
  banner:{js:'/*! '+read('node_modules/@supabase/auth-js/LICENSE')+' */'}
});

execFileSync(process.execPath, ['node_modules/tailwindcss/lib/cli.js', '--minify',
  '-o', 'assets/dist/utilities.css'], {stdio:'inherit'});

for (const font of ['inter', 'sora', 'jetbrains-mono']) {
  const pkg = 'node_modules/@fontsource-variable/' + font;
  write(font + '.woff2', fs.readFileSync(pkg + '/files/' + font + '-latin-wght-normal.woff2'));
  write(font + '-LICENSE.txt', read(pkg + '/LICENSE'));
}

// Match static names as well as strings in data-driven components.
const names = new Set();
for (const file of fs.globSync(config.content)) {
  // Search records contain plain words such as "watch" that are not icon requests.
  const source = file === 'gethelp/index.html'
    ? read(file).replace(/<script type="application\/json" id="help-index">[\s\S]*?<\/script>/g, '')
    : read(file);
  for (const [, name] of source.matchAll(/["'`]([a-z][a-z0-9-]*)["'`]/g)) names.add(name);
}
const subset = {};
for (const name of [...names].sort()) {
  const key = name.split('-').map(s => s[0]?.toUpperCase() + s.slice(1)).join('');
  if (Object.hasOwn(icons, key)) subset[name] = icons[key];
}
write('lucide-LICENSE.txt', read('node_modules/lucide/LICENSE'));
const minify = (file, loader, input) => write(file, transformSync(input, {
  loader, target:'es2020', minify:true, charset:'utf8', legalComments:'inline'
}).code);
minify('icons.js', 'js', read('scripts/icons.js').replace('/* ICONS */{}', JSON.stringify(subset)));
minify('home.js', 'js', ['header','footer','leads','locale','home/main','home/studio']
  .map(name => read('assets/js/' + name + '.js')).join('\n;\n'));
// Keep the service page cascade intact while removing seven blocking requests.
// Studio itself stays on demand. These shared styles use root-relative asset URLs.
minify('website-development.css','css',[
  'css/fonts','css/zl-services','css/zl-preview','lab/nala','css/zl-header',
  'css/zl-footer','css/zl-leads','css/zl-insights'
].map(name=>read('assets/'+name+'.css')).join('\n'));

minify('home.css', 'css', ['base','tokens','studio','header','footer','leads','aurora','lab']
  .map(name => read('assets/css/zl-' + name + '.css')).join('\n'));

// The resource libraries use 18 distinct Font Awesome glyphs. Embed only those
// paths as masks so the icon color follows the surrounding text without a font.
const fa = 'node_modules/@fortawesome/fontawesome-free/';
const masks = new Map();
for (const file of fs.globSync('resources/*/index.html')) {
  for (const [, family, icon] of read(file).matchAll(/fa-(brands|regular|solid) fa-([\w-]+)/g)) {
    const name = icon === 'check-circle' ? 'circle-check' : icon;
    const svg = read(fa + 'svgs/' + family + '/' + name + '.svg');
    masks.set(icon, '.fa-' + icon + '{--icon:url("data:image/svg+xml,' + encodeURIComponent(svg) + '")}');
  }
}
write('resource-icons.css', '/*! Font Awesome Free 6.4.0 by Fonticons, Inc. CC BY 4.0. See fontawesome-LICENSE.txt */\n' +
  '.fa-solid,.fa-regular,.fa-brands{display:inline-block;width:1.1em;height:1em;vertical-align:-.12em;background:currentColor;-webkit-mask:var(--icon) center/contain no-repeat;mask:var(--icon) center/contain no-repeat}\n' +
  [...masks.values()].sort().join('\n') + '\n');
write('fontawesome-LICENSE.txt', read(fa + 'LICENSE.txt'));

// Static Pages URLs keep their paths. Version only tracked entry points, after
// localization and minification, so a rebuild without changes is a no-op.
import {createHash} from 'node:crypto';
const versions = new Map();
const versioned = /((?:src|href)="\/)(assets\/(?:dist\/[\w-]+\.(?:css|js)|js\/(?:locale|help\/(?:boot|search)|product-detail|reviews\/form)\.js|css\/zl-(?:help|reviews|product-detail)\.css))(?:\?v=[\w.-]+)?"/g;
for (const file of fs.globSync('**/*.html', {exclude:['node_modules/**','.git/**']})) {
  const original = read(file);
  const html = original.replace(versioned, (_,prefix,path) => {
    if (!versions.has(path)) {
      versions.set(path,createHash('sha256').update(read(path)).digest('hex').slice(0,12));
    }
    return prefix + path + '?v=' + versions.get(path) + '"';
  });
  if (html !== original) fs.writeFileSync(file,html);
}
