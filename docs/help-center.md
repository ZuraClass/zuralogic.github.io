# Help Center · Phase 03.5

Development candidate for independent review. Production requires separate authorization. Search and six deterministic journeys run locally. Native disclosures use existing destinations. Direct WhatsApp consultation resolves the Website Studio allowlist at build time. The old email flow and 12-language interface are retired on the same public path. ID and EN only.

Run npm ci, npm run build and npm test. Serve the checkout with python3 -m http.server 4311 --bind 127.0.0.1 and run node scripts/test-help.mjs in another shell. Set HELP_SHOTS to an existing directory for screenshots.

## Ownership

- scripts/sync-locales.mjs calls helpPages in scripts/help-pages.mjs after the About shell exists. Keep the two generated HTML pages in sync. Both have their own lang, OG, canonical and reciprocal alternates. The shared locale module stores only the language preference. Keep the Tailwind compatibility list until legacy migration is reviewed.
- assets/css/zl-help.css styles the section IDs. Lucide nodes are rendered statically from the existing package.
- assets/js/help/boot.js owns the in-memory question index, answers and active language. Local language changes preserve answers. Document navigation clears them. config.js carries hc-1.0.0 and copy.js holds bilingual text. engine.js exposes pure path, update, eligibility, score, rank, resolve and summary functions. No tracking sink.
- Keep rules independent of DOM, search and tracking. Stable hooks include data-intent, data-journey, data-action and data-recommendation. Run node scripts/test-assistance.mjs and node scripts/test-assistance-browser.mjs. The latter requires the local server. Do not activate support in this build.
- Inspect the retired Apps Script client with git show 62df8ab94eae55f4fb4d80f530dcb37d05fafe92:gethelp/index.html in an authorized private workspace. Do not copy its endpoint into evidence. Verify ownership, validation, HTTP acknowledgements, rate limits, retention and deduplication before any live integration. Engineering owns the technical gate, Founder owns policy. No business rules are approved by this UI.

## Discovery

Edit scripts/help-content.mjs in paired ID and EN. Each FAQ points to one or more public source IDs. Check both localized destinations before changing copy. Recheck these pointers when service copy changes. Published guide titles and summaries flow from data/insights.json via the explicit slug list at build time. Keep product links at catalog level. Do not add policy claims or private data. The two legacy tool destinations share their original routes.

scripts/help-index.mjs emits one record per stable id, with type, category, localized label, title, summary, href, aliases (alternate title plus bilingual terms) and related IDs. Inclusion in the public directory is explicit. Keep drafts outside it. The same records generate native disclosures, resource links and an escaped JSON block per page. No additional routes. Build assets skips this data block when collecting Lucide names.

assets/js/help/search.js prepares weights on first query. NFKC, lowercase, punctuation folding and a finite English plural map precede matching. Use up to ten distinct terms of three or more characters from the first 120 characters. All must match. Each earns its strongest exact field weight (8 title, 6 alias, 4 category label, 1 summary), otherwise 3 for a prefix of at least four letters or 2 for one edit including adjacent transposition with both terms at least six characters, limited to titles and aliases. Add one bonus (400 exact title, 300 whole title phrase within title, 200 exact alias in descending priority). Sort descending then stable ID ascending. No commercial modifier.

Search waits 220 ms after input and shows five more records at a time. Enter moves to the first match. Escape clears. Navigation clears the query on pagehide. The assistant language control stays local to the assistant. A site language navigation loads a new document. While the journey is visible discovery routes to other pages open in a separate tab. FAQ links focus the disclosure in place. No search analytics, URL parameters or browser storage.

After rebuilding, run node scripts/test-search.mjs and node scripts/test-discovery.mjs (local server above). SEARCH_REPORT sets the benchmark CSV path. Freeze expected IDs before evaluation. Check titles, anchors, copy, category filters and both languages before publishing. Require business, editorial and manual accessibility review under DEC-OPT-034.
## Optional WhatsApp handover

After a result, open Prepare a WhatsApp message. The browser loads handover.js on demand. Its six paired purposes receive only intent, outcome key and language from boot.js. The default text is generic. Only the five family keys can add a localized title, after explicit opt-in. Editing, switching language or resetting rebuilds the view without consent. The preview uses textContent, and personalized() encodes that same string. The direct empty WhatsApp link works independently. An outbound URL may appear in browser history and at WhatsApp. A click does not establish delivery. Never log the text or destination query.

Run node _qa/test-handover.mjs and the suites above. The underscore directory keeps this development test outside standard Pages rendering. Do not publish a raw checkout as a new hosting strategy. Confirm English homepage, service, Insights and product links keep /en/gethelp/. Keep search presentation pluralization separate from ranking.

## Archived support contract

DEC-OPT-041 through 050 defer structured support. Recover the full simulator, tests, markup and threat model together in a separate private directory with git archive fb09edba5031e3274f14e080f95183d6568a1291 and read docs/support-lab.md there. Never copy the lab into the Pages branch. A simulation receipt proves no provider capability. Require verified ownership, authorized staging, durable atomic deduplication, server validation, shared throttling, real abuse verification, truthful acknowledgements and notification failure handling, retention and operational policy, security and performance review, and fresh Founder authorization before activation.
