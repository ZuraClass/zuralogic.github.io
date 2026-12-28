# Help Center support · Phase 03.4

The published HTML has no active support form. A template holds the localized controls. Only scripts/support-lab.mjs injects the client module and only on 127.0.0.1 port 4354. The script refuses any mode except simulation. Never expose this listener, proxy it publicly or enter real data. No provider, database or notification is connected. A production integration requires separate reviewed code and Founder approval. There is no live switch.

From the repository root after npm ci, npm run build and npm test, run these in separate shells.

```sh
python3 -m http.server 4311 --bind 127.0.0.1
SUPPORT_MODE=simulation node scripts/support-lab.mjs
```

Open /gethelp/ or /en/gethelp/ on the second listener. Run node scripts/test-support.mjs and node scripts/test-support-browser.mjs. Use a fresh simulator process for each browser run to reset shared limits. HELP_SHOTS may name an existing directory. The browser script requires Chromium, Playwright Core and axe-core. Stop the simulation with Ctrl+C.

## Wire contract v1

Same-origin POST only. application/json, no credentials, no redirects, no CORS. Require exact Origin and Host on loopback, with no use of forwarded addresses. Live transport would require HTTPS and independent provider verification. The simulator issues one-use random challenges via /challenge for action support only. They expire after 120 seconds. They exercise consumption and retry semantics only. Any local caller can obtain one. There is no human verification in this simulation.

POST /request accepts exactly these keys. Sizes refer to JS UTF-16 code units before server validation. Body bound 12288 bytes, strict UTF-8, standard JSON parser semantics. No file, name, phone, company or hidden assessment fields.

| Key | Rule |
|---|---|
| version | number 1 |
| key | UUID v4 per attempt |
| locale | id or en from document |
| category | general, service, product, customer, technical or learning |
| email | required, simple address shape up to 254, no whitespace or header delimiters |
| message | required nonblank plain text up to 2000 |
| context | optional nonblank plain text up to 240 |
| ack | boolean true acknowledging the synthetic test |
| challenge | fresh unconsumed challenge for each transmission |

Context starts off. Checking it copies only the visible outcome heading, if present, at that instant. Users can edit it and removal clears it. No query, reason, answer, score, session or inferred identity is copied. The existing WhatsApp link opens only on click, without form content, context or a prefilled message. Review and send in WhatsApp. Local assistant language changes do not reset support. Full page language navigation discards the draft.

## Acknowledgement and recovery

The server marks all responses from the adapter with version 1 and simulation true. Accept only 201 accepted or 200 duplicate with matching key, UUID v4 id, canonical ISO received timestamp and notification disabled. Receipt means recorded in volatile test memory. A conflict returns 409. Malformed or invalid data returns 400 or 422, method 405, type 415, size 413, origin or challenge 403, rate 429, and disabled configuration or verifier outage 503. The transport can reject malformed requests before the adapter with an empty error. There is no delivery claim.

The browser makes one attempt with an 8 second combined deadline. No automatic retries. A lost receipt, unexpected response, malformed JSON or ambiguous failure after dispatch leaves an unknown outcome. Retry unedited in the same open form to reuse the last key and obtain a fresh challenge. Changing the payload produces a new key. A retry after a restart, refresh, intervening edit submitted or expiry can create a new entry. No exactly-once guarantee.

The local process compares a canonical ordered tuple without the challenge under the key. It checks and inserts synchronously in one event loop with no await between operations. Fixed windows start at the first hit. A global bucket allows 60 adapter calls per minute after basic envelope checks and five verified submissions per minute including retries. All users share these limits. Records expire after 15 minutes and are purged on access or on a 30 second sweep. Process termination loses all data. These engineering limits are local only. Multiple instances would require atomic shared limits and a durable unique constraint.

Text is never interpreted as HTML, executable code, spreadsheet formulas, URL targets, SQL or mail headers. No export sink exists. Future spreadsheet exports must write literal cells, and mail must use fixed headers and a validated reply address. Keep raw payloads and identifiers out of logs, analytics, storage APIs and error messages.
