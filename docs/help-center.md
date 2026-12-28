# Help Center · Phase 03.1

Development foundation only. Do not deploy this preview. Search and support fields are disabled. No form owner, endpoint or analytics transport. The six intent controls select a demo state only. Localized native disclosures use existing destinations. Direct consultation resolves the Studio allowlisted URL during generation.

Run npm ci, npm run build and npm test. Serve the checkout with python3 -m http.server 4311 --bind 127.0.0.1 and run node scripts/test-help.mjs in another shell. Set HELP_SHOTS to an existing directory for screenshots.

## Ownership

- scripts/sync-locales.mjs calls helpPages in scripts/help-pages.mjs after the About shell exists. Keep the two generated HTML pages in sync. Both have their own lang, OG, canonical and reciprocal alternates. The shared locale module stores only the language preference. Keep the Tailwind compatibility list until legacy migration is reviewed.
- assets/css/zl-help.css styles the section IDs. Lucide nodes are rendered statically from the existing package.
- assets/js/help/boot.js owns ephemeral pressed state, progress and reset. No history or persisted answers. Future language changes during active journeys must preserve enum IDs in memory and rerender translated labels. Today a new document resets demo selection.
- Keep future pure rules independent of DOM, search and tracking. Use data-intent, data-step, data-reset, data-recommendation and data-step-error hooks. Use the navigation template only when real steps exist.
- Recover the unchanged former Apps Script client with git show 62df8ab94eae55f4fb4d80f530dcb37d05fafe92:gethelp/index.html in an authorized private workspace. Do not copy its endpoint into evidence. Verify ownership, validation, HTTP acknowledgements, rate limits, retention and deduplication before 03.4. Engineering owns the technical gate, Founder owns policy. No business rules are approved by this UI.
