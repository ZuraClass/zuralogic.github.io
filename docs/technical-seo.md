# Technical SEO foundation (Phase 02)

- Canonical origin: https://zuralogic.com/
- Public sitemap: https://zuralogic.com/sitemap.xml
- Crawler configuration: https://zuralogic.com/robots.txt
- Default social image: /assets/og-image.png (1200 × 630).
- Organization identity: https://zuralogic.com/#organization
- Website identity: https://zuralogic.com/#website

## Maintenance rules

1. Each new indexable HTML page needs its own descriptive title, description, absolute self-referencing canonical, crawlable links and an appropriate language declaration.
2. Add canonical public URLs to sitemap.xml when published; remove URLs when retired. Do not list redirects, noindex pages, duplicate language-switch variants or unpublished products. Catalog and Auth remain noindex, and are not blocked by robots.txt so crawlers can read those directives.
3. Use accurate structured data matching visible content. Reuse the same Organization ID; do not invent customer ratings, prices, availability or business addresses. Product markup belongs on individual product pages when they are implemented.
4. Keep the current query-based product detail and share links operational until the dedicated product-page migration. New language-specific URLs and reciprocal hreflang belong to the international SEO phase.
5. Preserve the approved design system, existing Google tracking configuration, product data and Mayar/other existing checkout routing.

## Deployment verification

- Open robots.txt and sitemap.xml on the live domain; confirm HTTP 200.
- Submit sitemap.xml in the verified Google Search Console property; inspect homepage, Products, About and priority resource URLs.
- Review canonical selection, indexing and rich-result validation. The sitemap and structured data are signals, not guarantees of indexing or ranking.
- Record mobile and desktop Lighthouse/PageSpeed Insights and Core Web Vitals where field data exists. The homepage still uses Tailwind's browser CDN, Google Fonts and external media; compiling CSS and changing dependencies require separate visual regression tests.
- Verify social cards using a real social preview tool, including the new default image and existing product share cards.
