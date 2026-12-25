# Zuralogic customer reviews V1.0 • ZL-CRM-REV-001

## Provisioning and approval

GitHub Pages serves the bilingual frontend only. Catalog and Insights use GitHub publishing credentials, which must never be used for customer feedback. The existing /auth/ client is unrelated to the moderator allowlist. A dedicated Supabase project is recommended. Do not modify existing customer authentication or disable signups in a shared project.

1. Founder creates or designates an authorized Supabase project, chooses an appropriate data region and grants Engineering project access. In a dedicated project disable public signups, enable email/password authentication for invited moderators and set a short JWT lifetime. Keep the private schema out of exposed schemas. Enable the Data API on public for RPCs.
2. Create a managed Cloudflare Turnstile widget restricted to the approved hostname. Use separate staging credentials and a separate database for test data. Give Engineering the project URL, **publishable** key (sb_publishable_…) and public widget site key. Store secrets in the provider dashboards, never in chat, the repository or local public web root.
3. In the project SQL editor, run the reviewed migration in supabase/migrations/20261224000100_reviews.sql exactly once as the project owner. Alternatively link the intended project in Supabase CLI and review the plan before db push. Do not use both. Verify no direct Data API grants exist on zl_reviews. The public RPCs require the exact grants in this migration.
4. Create a confirmed Auth user with a unique password. Verify the user's UUID in Auth. Run the following as project owner after substituting the UUID.

```sql
insert into zl_reviews.moderators(user_id) values ('<moderator UUID>');
```

To revoke access, delete that exact allowlist row and invalidate the user's sessions. Authorization is checked on each queue and moderation request. Admin tokens stay in memory. Sign out on shared devices. The dashboard links from Insights CMS at /review-admin/ and uses Indonesian labels.

5. In Edge Function secrets set REVIEW_ORIGIN to the exact HTTPS origin without a trailing slash (production https://zuralogic.com), TURNSTILE_SECRET to the widget secret, and REVIEW_RATE_SALT to a private random value of at least 32 bytes. Verify hosted SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are available only in the function environment. The endpoint intentionally permits requests without a Supabase JWT for public feedback. It checks origin, body, rate and Turnstile server-side.
6. Apply the gateway migration once. Set REVIEW_GATEWAY_KEY to the same random 32-byte lowercase hex secret in the Worker and Edge Function, separate for each environment. Deploy submit-review first and then supabase/_worker.js as the production Worker. This checkout pins the production site and backend. For isolated tests use the staging build with staging-specific origins, endpoint, CSP, credentials and project checks.

The Worker reads the Cloudflare client address and signs each request. Supabase verifies the signature and timestamp and claims the nonce with the quota check. The database caps valid-shaped requests at 10 per salted address and 500 globally per 10-minute window. Expired counters are purged on the next rate check. Confirm gateway quotas and monitor denial rates. Turnstile requires hostname and action review. Do not log request bodies, tokens or addresses.
7. The public project URL, publishable key and widget site key are in assets/js/reviews/config.js. Keep submissionsEnabled false on the release branch pending verification. This blocks the form and Turnstile loader only. The hosted endpoint has its own server controls. The homepage can read the public projection and the admin can authenticate independently. Never point a test submission at production.

## Hosted verification before activation

- Prepare an isolated Supabase staging project or data-free branch with separate Auth, moderator, rate salt and Turnstile widget. Use equivalent migrations and staging-specific builds. Use an access-restricted HTTPS origin and configure both REVIEW_ORIGIN and the widget hostname accordingly. Verify the public project identifier and widget on the staging build. Never copy the production database.
- In the provider dashboards, compare deployed code and gateway settings. Check the presence of TURNSTILE_SECRET, REVIEW_RATE_SALT, REVIEW_ORIGIN and the platform-provided credentials without sharing their values. Confirm which hop appends the final X-Forwarded-For value and strips untrusted client input. The current handler uses that last value. If the provider cannot establish its trust, stop and correct the trusted address source before enabling the form.
- On staging only, observe two controlled networks with different egress addresses. Use test requests from each network with a valid form shape and invalid challenge, which should never create a review. The rate RPC runs before challenge verification. Compare baseline and subsequent counts below during the same ten-minute window. Two requests from one network must increment one bucket. One request from the other must create a second bucket. This verifies separation, not trust on its own. Do not log raw IPs, request bodies, tokens or secrets.

```sql
select count(*) as active_clients, array_agg(hits order by hits) as counts
from zl_reviews.limits where bucket <> 'global' and expires > now();
```

- Enable submissionsEnabled only in the isolated staging build once the proxy check passes. Run the staging acceptance list. Before production, review the production host and secret configuration separately, confirm the same trusted ingress contract, and obtain explicit Founder approval. Set submissionsEnabled true in the reviewed production candidate and rebuild. Do not deploy synthetic content.

## Staging acceptance

- Use synthetic data in staging. In Android Chrome, iPhone Safari and desktop, open /review/?service=website-redesign and /en/review/?service=website-redesign. Confirm both labels, service preselection, keyboard, touch, challenge completion and optional consent. Never add identity or contact information to invitations.
- Submit ratings 1 through 5. Compare each original message with the stored row. Check pending status, null publication timestamp and lack of public access. Interrupt a response after insertion and retry without edits. Confirm one row per request ID, preserved draft and no premature success. Idempotency covers identical retries in the same open form. A new page or edited submission gets a new ID.
- Exercise wrong hostname, expired challenge, tampered fields, rate limit, missing credentials, ordinary Auth account, direct table access and expired session. Require rejection. Confirm anonymous public RPC shows exactly the five display fields and no internal identifiers.
- Check pending count, filters, details and concurrent edits. Publish only authentic, relevant, consented feedback without sensitive information. Apply the same standards at every rating. Unpublish returns a story to pending. Reject or archive removes it from the public projection. The six most recently published stories appear on subsequent homepage loads, in their original language. Check zero, one and multiple cards, both languages and withdrawal on reload. No rating aggregates. No live push into already open tabs.
- Confirm the privacy notice, support and consent-withdrawal process, retention period, provider data handling and backups with the Founder. Verify an authenticated withdrawal request, immediately unpublish and archive, then process any deletion request via the project owner. No automatic retention period is assumed.
- Run existing Studio, homepage, SEO, privacy and contact regressions. Keep Website Studio analytics disabled. Record real results before requesting production approval.

## Local verification

Node 24, Playwright Core and Chromium are used by the repository. Serve the repository root on 127.0.0.1:4173. From the repository root with locked dependencies installed run npm run build, npm test, then node on each scripts/test-*.mjs file. Run node scripts/review-browser.mjs for the intercepted review flows. WS_BROWSER=webkit selects WebKit for the form. Set REVIEW_EVIDENCE to an existing private directory for screenshots. Browser fixtures never submit to a provider.

Run deno check supabase/functions/submit-review/index.ts. Install @electric-sql/pglite@0.6.4 in a disposable test directory outside the site and point PGLITE_MODULE to its absolute dist/index.js file. Run node supabase/tests/reviews.mjs. Set REVIEW_INTEGRATION=1 for the browser-to-database test with the same local server. This exercises the actual SQL and submission handler in isolated PostgreSQL with simulated provider responses. No production dependencies are added. Regenerate review pages through scripts/review-pages.mjs and scripts/sync-locales.mjs.

## Recovery

If private data appears, immediately restrict the public RPC, disable the submission function if implicated and escalate to the Founder. Disable the public display RPC in the affected project with the statement below. Verify the API and reload the site. Investigate any cached copies and notify the privacy owner.

```sql
revoke execute on function public.review_stories() from public, anon, authenticated;
```

After a Founder rollback decision, Engineering can revert the eventual release commit in a reviewed PR. Preserve existing feedback, restrict access and keep backups. Reverting the frontend alone leaves the backend running. Never drop the schema as a routine rollback.
