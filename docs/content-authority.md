# Phase 07 — Content & authority building

## Editorial architecture
- Insights hub: /insights/ and /en/insights/. Five initial practical guides, each in both languages. No fabricated client work, reviews, expert bylines or measured gains.
- Topics answer distinct decisions: website planning, redesign audit, platform selection, first automation workflow, and POS/template selection. Service pages remain the commercial landing pages.
- Content source: data/insights.json. Admins can now edit and publish through /insights-admin/; see docs/insights-cms.md. Each article has a stable slug, bilingual title/category/summary, sections [ID heading, EN heading, ID text, EN text], links [URL, ID label, EN label], and verified official references [URL, label].
- Run node scripts/sync-locales.mjs from repository root, inspect the diff and commit. This regenerates both hubs, article pages, locale variants, product pages and sitemap without external dependencies. Maintain links from relevant commercial pages when adding articles. Retirement requires an explicit removal or redirect plan and sitemap update.
- Catalog edits still regenerate product pages; they do not regenerate editorial articles. If a product is retired or its capabilities/terms change, review any article naming or linking to that product and regenerate Insights. Product pages themselves remain the authoritative listing for price and terms.
- Shared CSS: assets/css/zl-insights.css. Existing header/footer and language routing are reused. Keep articles static and readable without JS. Do not invent screenshots, metrics or named clients.
- Editorial QA: original useful guidance; verify any platform facts with official documentation; make hypothetical scenarios explicit; cite relevant sources; check both translations, internal links, accessibility and schema; use dateModified only for meaningful verified updates.

## Initial content map
| Guide | Reader intent | Commercial destination |
|---|---|---|
| Website brief checklist | Plan website scope | Website development |
| Website redesign checklist | Audit existing site | Website redesign |
| Choose business app platform | Evaluate implementation options | Business systems, products |
| First automation workflow | Reduce repetitive work | Automation, Formula Library |
| POS vs store management | Evaluate template purchase | ZURA POS Lite, ZURA SM |

These are intent hypotheses, not measured keyword volumes.

## Next eight weeks (proposed cadence, one substantive guide per week)
1. Website cost components: development, hosting, content and maintenance; avoid invented package prices.
2. Mobile usability checklist with actual test examples from our own site.
3. Inventory data model: product IDs, movements, reconciliation and non-stock items.
4. AppSheet setup checklist: accounts, sharing, permissions, licensing; link official current docs.
5. Apps Script web app deployment checklist: authorization and quota considerations.
6. Weekly reporting automation: worked example with a sample dataset and validation.
7. Cashier shift closing: example reconciliation and discrepancy handling, not claimed client results.
8. Internal Zuralogic redesign case study: verified before/after source and screenshots; no invented traffic claims.

## Distribution
- Publish ID and EN versions together when ready, one primary topic per guide.
- Reuse real ZuraClass videos: include a relevant existing video URL only after checking content and title; add an original written explanation and link back to guide in the video description if you control the channel. Never invent a video or imply a video exists.
- Create a short social post or checklist excerpt that links to the corresponding guide, not always the homepage.
- Keep resource library links relevant. Review article facts whenever platform or product terms change.

## Measurement
- Start in Google Search Console: compare 28-day windows for /insights/ and /en/insights/ separately, impressions, clicks, CTR, queries and indexed pages. Early traffic may be too sparse for meaningful comparisons.
- Assess article-to-service/product click behavior only if existing analytics instrumentation actually records it; WhatsApp conversations and external checkout sales require separate confirmed records. Do not infer lead counts or revenue from Search Console.
- Review low CTR only after sufficient impressions; add content in response to genuine query patterns and reader questions, not arbitrary keyword repetition.
- No new GTM configuration or purchase tracking in this phase.

Official editorial reference: https://developers.google.com/search/docs/fundamentals/creating-helpful-content
