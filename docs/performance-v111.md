# V1.1.1 — Performance & Hero Refinement

## Building and testing

Use Node 24 and the committed lockfile. GitHub Pages serves the checked-in output directly.

```sh
npm ci
npm run build
npm test
python3 -m http.server 4173 --bind 127.0.0.1
```

In a second terminal, run `npm run test:browser`. Set `CHROME_PATH` if Chromium is installed somewhere other than /usr/bin/chromium. The tests intercept external requests, use the current repository as a read-only GitHub fixture, and check payment URLs and a WhatsApp draft without making a purchase or sending a message.

## Maintaining the site

- Edit Indonesian sources and their data-en attributes. Run the build and commit both source and generated output. The homepage uses assets/js/home/main.js for configuration and runtime behavior. Shared changes to header, footer, locale, motion, or preview code also require a rebuild of the homepage bundle.
- Keep Tailwind classes as complete strings in the templates listed in tailwind.config.cjs. The build extracts Lucide names from quoted strings and localizes the resource pages' Font Awesome glyphs. The bundled variable fonts cover Latin text. Other scripts use system fallbacks.
- Bump URLs when changing cached bundles. GitHub Pages controls HTTP cache lifetimes. Catalog data is revalidated. Full gallery originals remain the targets of product links. The thumbnail allowlists in assets/js/locale.js cover only existing files. New CMS uploads use their originals automatically. When replacing existing images in place, refresh or remove their derivatives and allowlist entries. Current WebP derivatives fit within 136 px for thumbnails and 520 px for cards.
- The new demos are simulations. Studio Lab's optional auto-rotation is independent from the short, desktop-only Aurora entrance. Reduced motion disables both. The background no longer handles pointer events.
- Keep the YouTube Data API v3 key in the Actions secret YOUTUBE_API_KEY. Rotate the previously exposed key and restrict the replacement to the YouTube Data API. The workflow runs on main every six hours or by manual dispatch. It requires permission to commit the snapshot. Without a secret, the last good snapshot stays in place and empty lists link to the public channel or playlist. Never commit credentials.
- Use Lighthouse on the deployed URL and record the version, device profile and TBT. Report hosted PageSpeed Insights separately. Production verification must check the deployed content and YouTube JSON, not only the merge result.
