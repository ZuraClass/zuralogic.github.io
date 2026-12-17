# Phase 06 — International SEO

## URL strategy
- Indonesian URLs remain unchanged. English equivalents use /en/ with the same route slug. No browser-language auto-redirects.
- Ten page pairs: homepage, About, Products, service directory, four services and two published product pages.
- Each pair uses self-canonical links and reciprocal HTML hreflang id, en and x-default (Indonesian URL). Sitemap lists both versions as separate URLs. Resource libraries, legal pages and the existing help form stay on their current URLs; they are not claimed as translated pairs.
- Language switch is a real link and preserves query parameters and anchor. On homepage, a short-lived same-tab session draft restores unsent inquiry values and wizard choices after a deliberate language change, then is removed.
- Existing product share URLs continue to resolve to the Indonesian canonical page. Legacy query details and checkout continue to work in each catalog locale.

## Maintenance
- Core ID pages and their existing data-en/data-i fields are the source. Update English strings there when changing visible copy. For English metadata, update scripts/sync-locales.mjs.
- From the repo root, run node scripts/sync-locales.mjs (no npm dependencies) and review the diff before committing to regenerate core language variants and dedicated product pages, manifest and sitemap. For products, Catalog remains the recommended editor because it also maintains existing share previews.
- Catalog has an English content section: title, category, description, features, package contents and terms. Check translations whenever Indonesian product details change. Partial translation is saved but no English product URL or hreflang is generated until required content is complete.
- Catalog commits regenerate both product languages with unchanged prices, checkout URLs and publication status. Removing a translation removes its English generated page and sitemap entry. Publishing a new untranslated product creates only its Indonesian page.
- Do not create duplicate /id/ URLs or translate slug paths without a redirect plan.

## Verification
- Inspect /en/ and priority English service/product URLs in Search Console after verifying live deployment.
- Verify visible translations, actual browser layout and switching, gallery and checkout without completing a payment; test authenticated Catalog publishing on a nonproduction product/branch.
- Static source and simulated JS verification are not equivalent to live rendering, indexing or revenue measurement.
