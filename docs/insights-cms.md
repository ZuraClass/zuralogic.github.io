# Insights CMS — Phase 07 refinement

## Access
- Open /insights-admin/ or the Insights CMS shortcut in the connected Catalog workspace. This is a static admin client (no new backend and no public navigation link). The route is noindex; this does not constitute authentication.
- Connect with a fine-grained GitHub personal access token restricted to ZuraClass/zuralogic.github.io and repository Contents: Read and write. Respect branch protection. The token is held only in tab memory, never written into the site repository, URL, browser storage or draft export. Do not share the token; disconnect when finished.
- The CMS requests GitHub API directly and uses local scripts only. GitHub permissions control all writes. The page does not grant access through the website's existing customer login. It is intentionally independent of Catalog's existing token-storage behavior.

## Edit and publish
1. Connect to the desired branch (default main). Use a review branch for initial authenticated testing.
2. Select an article or choose Baru. Existing slugs are locked. Complete title, category, summary, sections, links/references, alt text and diagram labels in both languages. Choose an existing illustration or upload licensed JPG/PNG/WebP (up to 8 MB); the client crops to 960 × 540 WebP.
3. Preview both languages. The sandboxed preview does not execute JavaScript. Export/Import JSON allows a local draft backup (including pending cover if selected). No draft is published until the explicit publish action.
4. Publish ID + EN, confirm branch. A single Git commit includes data/insights.json, both hub pages, all article pages, sitemap and new image blob if any. The Git ref is updated without force and only if the loaded head is unchanged. If a conflict occurs, export the draft, reconnect and import/review it against the latest data before publishing. A Git commit is not proof of deployment or indexing.
5. Existing article URL deletion, slug renaming, unpublish and redirects are intentionally excluded from this initial CMS. Handle URL retirement and inbound links deliberately in repository maintenance.

## Visuals
- assets/insights contains six original, topic-specific SVG illustrations. These are explanatory visualizations, not product screenshots, actual customer work or measured charts. They require no stock-photo license or third-party image requests.
- data/insights.json stores each article's cover path, localized alt text, caption and three workflow labels. The static renderer uses those fields in cover images, related cards and in-article workflow diagrams. Existing raster OG image remains the social-sharing fallback for SVG compatibility.
- If uploading stock imagery, verify rights/attribution, retain a record of the source and license, and do not imply depicted individuals are customers. The CMS does not verify licenses.

## Maintenance
- The same validated publication planner is used by scripts/sync-locales.mjs and the CMS.
- Keep ZLInsights validation, the CMS, and the generator versions in sync. Product changes may require updating editorial links; a link to a retired product will block an editorial publish until corrected.
- Test a real authenticated publish on a nonproduction branch before first production use. Confirm both article URLs, images, navigation and sitemap after deployment. Do not test by creating dummy articles on main.
- The existing GTM, inquiry, Catalog product data and checkout flows are outside this refinement.
