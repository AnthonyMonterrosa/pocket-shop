# Managed vending service homepage and carousel update — November 9, 2026

## Homepage content and positioning

- The hero now emphasizes convenient on-site refreshments for staff, customers, and visitors, with Pocket Shop taking responsibility for equipment, inventory, restocking, and ongoing operation.
- Removed the upper-left "Smart Cooler Vending" eyebrow and upper-right "Pocket Shop / 01" stage label.
- In the hero product photo, the bottom-left caption is now "Double-door smart cooler" and the bottom-right caption remains "Ultra 1200". No empty top label row remains.
- The navigation wordmark shows "Pocket Shop" as two visually separated words.
- Removed the payment-authorization disclaimer beneath the checkout explainer.
- The model showcase is explicitly a reference to *equipment Pocket Shop owns and operates*, not a product sales catalog. The oversized "Need more capacity?" equipment promotion and the homepage capacity footnote were removed.
- The service section now appears before the all-model lineup, keeping the emphasis on management rather than hardware. The final CTA focuses on offering convenience without inventory or equipment management by the host business.

## Carousels

- Replaced the static two-machine image composition in the placement section with a single-machine carousel. Each slide has a contained photograph and a concise equipment description on the bottom left with the model name on the bottom right, in the same photo-card style as the hero.
- Replaced the fixed, three-card model grid with a swipeable lineup, showing three models on desktop, two on tablet, and one on mobile.
- Both carousels have compact previous/next buttons underneath, with a small slide-position indicator. Buttons become disabled at the ends, and users can swipe/scroll or use left/right arrow keys while the track is focused. Native CSS scroll snapping minimizes extra JavaScript.
- The "View all models" button remains, without a model count.
- The reusable React `EquipmentCarousel` island is hydrated with `client:load` and uses the same photo source/fallback mapping as the model-detail pages.

## Validation and deployment

Run `npm ci && npm run check` with Node >= 22.23.4 (Node 24 is recommended by the project documentation) to run Astro type checking, Vitest, and a production build. The dependency-free structural tests can run independently with `python -m unittest discover -s tests -p 'test_*.py'`.

No API routes, contacts database, contact-form state logic, or Render deployment values were changed in this update. Use the latest source ZIP; it includes the previous contact form changes and associated EF Core migration.
