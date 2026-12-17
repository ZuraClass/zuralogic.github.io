# Phase 05 — Product & sales implementation

## Source of truth
- Keep editing products through Catalog or data/products.json. Catalog saves, publishes, unpublishes, deletes, category changes, and preview syncs now generate canonical product HTML and sitemap updates in the same Git commit.
- The canonical generator is assets/js/product-pages.js. data/product-pages.json records generated paths. Do not edit generated HTML manually; the next Catalog product commit replaces it.
- The generator reads the homepage header/footer to keep the shell consistent. After changing global shell markup, run Catalog's existing Sync preview action to regenerate product pages.
- For manual edits to data/products.json outside Catalog, regenerate canonical pages, manifest and sitemap before deploying, or run Sync preview in Catalog. The generator rejects duplicate or invalid published slugs rather than producing broken routes.
- The old /products/?p=slug detail remains operational; /products/share/slug/ remains a valid share link and now forwards to the canonical page. New product links use /products/slug/.

## Checkout
- Product pages display catalog prices and link Buy Now to /products/?p=slug&checkout=1. This loads the current published product from the catalog and opens the existing region selector. No new checkout processor or purchase tracking is introduced.
- Indonesia and international checkout URLs, actual payment handling, and existing region selection/event code remain unchanged. Final pricing and methods are controlled by the payment provider.
- Product descriptions/features/package/terms are generated from original catalog text; page UI is ID/EN. Full translation of the product data is reserved for international SEO.

## Verification
- Validate canonical URL and Product/Offer JSON-LD against visible price and existing checkout links.
- Verify page rendering and gallery on desktop and mobile, both checkout choices without completing payment, and old share/deep links.
- Test admin create/edit/unpublish/delete on a non-production test product/branch. Generator and commit-preparation simulations do not replace a real authenticated Catalog publishing test.
- Do not edit production product data merely for testing. Submit priority canonical URLs in Search Console after verifying live deployment. Existing sitemap URL is unchanged.
