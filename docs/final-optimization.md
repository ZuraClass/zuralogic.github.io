# Phase 08 — Final website optimization / V1.0 handover

## Release scope
- Preserve approved Studio design, original brand assets, all existing canonical URLs, prices and provider checkout URLs.
- Shared navigation: keyboard-focus clearance, current page semantics, small-screen sizing, and no-JavaScript mobile menu fallback on Studio headers. About now uses the same header as home while keeping its project brief CTA.
- Homepage: pause continuous decorative animations outside viewport / hidden tabs. Existing interactive previews and manual controls remain.
- Product catalog: distinguish network failures from an empty catalog, retry without losing the original query, status announcements, search/skip labels, legacy detail dialog keyboard focus and local icon fallback. Do not change region payment logic or event definitions.
- Catalog CMS: read products and related generation inputs at one immutable commit; reject branch conflicts instead of retrying stale content. Reject editing a product version that changed after the editor opened. Existing Insights CMS conflict protection stays.
- Locale and product/Insights generators include updated shared assets and fallback markup; footer logo lazy-loads.
- Legacy Help, resource, legal and admin layouts remain specialized.

## Repeatable release gate
From repository root:
```sh
node scripts/sync-locales.mjs
node scripts/check-site.mjs
```
Inspect the diff before merging; do not publish example/test records. The checker covers sitemap, self-canonical, reciprocal language references, root-relative/same-origin static asset/link targets, anchors, H1, static IDs, inline JavaScript syntax, JSON-LD syntax and admin noindex. It is not a complete HTML validator, accessibility scanner, or runtime test.

## Live acceptance checklist
1. Verify GitHub Pages deployment for the merged commit and open the 37 sitemap URLs (HTTP status, canonical and no accidental noindex).
2. Test 320/375/768/1024/1440px desktop/mobile layouts on Homepage, About, services, Products, product details, Insights/article. Tab, Shift+Tab, Escape, language switch and reduced-motion behavior.
3. Test wizard, inquiry preselection, empty/valid project brief and WhatsApp draft (do not send a real message during testing). Check the existing direct WhatsApp path.
4. Test catalog filtering, retry on an interrupted request, both product galleries, old share/query links, and both checkout region choices up to the payment page. Do not complete a purchase solely for testing.
5. Test Catalog and Insights CMS on a separate test branch: create/edit, preview, image upload, sync, publish and conflict rejection. Use fine-grained repository-specific PAT, never share in chat; avoid persistent token storage.
6. Measure PageSpeed Insights mobile and desktop on Homepage, a service, a product detail and Insights. Record lab runs separately from CrUX field data; good field targets at p75: LCP <=2.5s, INP <=200ms, CLS <=0.1. Low traffic may mean insufficient data. Do not infer scores from static optimization.
7. Search Console: review coverage, sitemap, canonical selection and performance by ID/EN. Existing sitemap submission need not be repeated if Google can fetch it.
8. Check existing tracking and conversion data in existing analytics setup; no new GTM or purchase instrumentation in this phase.

## Deliberate limitations and ongoing work
- Tailwind runtime CDN remains on legacy/interactive pages. A precompiled build can reduce startup work, but needs full visual regression and dependency verification before migration. Do not replace it blindly.
- This phase adds no new backend, checkout provider, credential storage or tracking. Keep product and article data in the existing CMS; avoid simultaneous publishing; refresh after any rejected conflict.
- Any future design or feature updates can be developed on a review branch, validated, then merged. Keep old URLs or design explicit redirects when retiring content.
- Deployment/real-browser tests, authenticated admin writes, actual payment and indexing outcomes require independent live confirmation.
- First 28 days: monitor Search Console impressions/clicks/queries, organic landing pages and qualified WhatsApp inquiries. Compare against subsequent 28-day periods only when sample sizes are sufficient. Reconcile sales from actual payment-provider records; clicks are not purchases.

Official performance reference: https://developers.google.com/search/docs/appearance/core-web-vitals
