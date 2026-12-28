# Help Center · Phase 03.2

Development foundation only. Do not deploy this preview. Search and support fields are disabled. No form owner, endpoint or analytics transport. Six intents use local deterministic guidance. See assistance-matrix.md for scope. Localized native disclosures use existing destinations. Direct consultation resolves the Studio allowlisted URL during generation.

Run npm ci, npm run build and npm test. Serve the checkout with python3 -m http.server 4311 --bind 127.0.0.1 and run node scripts/test-help.mjs in another shell. Set HELP_SHOTS to an existing directory for screenshots.

## Ownership

- scripts/sync-locales.mjs calls helpPages in scripts/help-pages.mjs after the About shell exists. Keep the two generated HTML pages in sync. Both have their own lang, OG, canonical and reciprocal alternates. The shared locale module stores only the language preference. Keep the Tailwind compatibility list until legacy migration is reviewed.
- assets/css/zl-help.css styles the section IDs. Lucide nodes are rendered statically from the existing package.
- assets/js/help/boot.js owns the in-memory question index, answers and active language. Local language changes preserve answers. Document navigation clears them. config.js carries hc-1.0.0 and copy.js holds bilingual text. engine.js exposes pure path, update, eligibility, score, rank, resolve and summary functions. No tracking sink.
- Keep rules independent of DOM, search and tracking. Stable hooks include data-intent, data-journey, data-action and data-recommendation. Run node scripts/test-assistance.mjs and node scripts/test-assistance-browser.mjs. The latter requires the local server. Do not activate search or support in this build.
- Recover the unchanged former Apps Script client with git show 62df8ab94eae55f4fb4d80f530dcb37d05fafe92:gethelp/index.html in an authorized private workspace. Do not copy its endpoint into evidence. Verify ownership, validation, HTTP acknowledgements, rate limits, retention and deduplication before 03.4. Engineering owns the technical gate, Founder owns policy. No business rules are approved by this UI.
