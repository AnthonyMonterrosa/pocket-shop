# Pocket Shop: service-site cleanup — November 10, 2026

## Requested edits

- Removed the duplicate **How it works** hero button and the adjacent bottom-of-hero **HOW IT WORKS** jump cue. The explanatory section itself remains.
- Removed the **See what we handle** CTA immediately above the managed-service explanation.
- Changed the sentence to: **"You can request specific items, and there is no inventory to manage on your end."**
- Deleted the **Equipment we operate** homepage section, including the second model-lineup carousel and **View all models** link.
- Reduced primary navigation to **Home** and **Contact Us**. Deleted `src/pages/smart-coolers/` (all listing, category, and individual model routes), `src/components/ModelCard.astro` and the previously unlinked `src/pages/services.astro`.
- Removed the now-orphaned model interest query-parameter field in the contact form. The existing Email/Call/Text contact preference logic remains intact.
- Switched Max 620 and Max 620S active images to their **existing local front-facing product photographs** (`public/models/max-620.webp` and `public/models/max-620s.webp`). The old remote informational spec-sheet image URLs are only preserved in the source manifest as provenance. The optional photo downloader respects `preserveLocal: true` and will not replace the front views. The local assets are modest-resolution brochure photos, not newly downloaded high-resolution imagery.

## Verification

- `python -m unittest discover -s tests -p 'test_*.py'` — **19 passed**.
- CSS parsed successfully with `tinycss2`.
- A browser-rendered static layout fixture was checked at **375, 390, 600, 768, 900, 1024, 1440, 1920 px**. It had no horizontal overflow; it contained exactly one illustration carousel, no catalog section, and Home/Contact navigation. This fixture is useful for layout regression checks but is **not** an Astro build.
- `npm ci --offline` — **blocked**, because `zwitch@2.0.4` is not cached. The installed Node `v22.16.0` is also below the minimum version declared by Astro 7 (`>=22.23.4`). No frontend compilation, Vitest run, or .NET integration tests were completed in this environment.

## Deployment

Run `npm ci && npm run check` using Node 24 (or another version meeting Astro's engine constraint), then perform the usual backend/database integration and contact-form submission checks in a suitable environment. Re-deploy the static frontend so removed URLs are no longer published. Existing backend and database migrations were not changed.
