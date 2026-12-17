# V1.1 — Aurora Glass

Approved design reference: dark navy/blue/violet waves, floating light-glass sticky navigation (80% background alpha), unboxed gradient headline and interactive Studio Lab. The shared local CSS, SVG and JS apply to all 37 canonical public URLs, including ID/EN. Long-form reading, forms and transactional content retain clear light surfaces. Existing Studio Lab, service demos, product galleries, catalog controls, inquiry and payment logic remain. Catalog and Insights heroes include contextual jump controls. On fine-pointer devices the background responds subtly to pointer movement. Decorative motion pauses offscreen, when the tab is hidden or on request; system reduced-motion is respected. No external video/image services or additional tracking.

Locale themeHTML is idempotent and called by the existing generator. CMS locale cache version refreshed so future generated product and editorial pages retain the theme. Admin/auth and redirect-only share routes retain specialized UI and behavior. Legacy utility/legal headers preserve their existing navigation and controls with the updated glass treatment.

## Verification
Run node scripts/check-site.mjs before merging. Verify sticky nav, mobile/desktop, language switch, demo interactions, forms, checkout handoff, image gallery, motion pause and contrast in real browsers. Source validation cannot certify live performance or pixel-perfect mockup fidelity.
