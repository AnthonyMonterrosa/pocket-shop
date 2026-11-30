> Historical change log. The newer [contact, navigation, and copy update](2026-11-contact-and-navigation-update.md) supersedes the menu and public-contact details below.

# Smart cooler navigation correction — November 9, 2026

## Scope

Pocket Shop only; no AM Woodworks changes. Based on the November 9 updated Pocket Shop archive.

- Moved the six refrigerated models out of the top-level Smart Coolers navigation submenu into **Combo / Refrigerated**.
- Retained **All models**, **Ambient**, **Combo / Refrigerated**, and **Freezer** as the four entries inside Smart Coolers.
- Restored the `/smart-coolers/combo/` route as a filtered category page showing only combo models instead of redirecting to all models.
- Added the Combo / Refrigerated filter to the All models catalog category links.
- Adjusted second-level navigation flyouts to open toward the page center on desktop; retained in-menu disclosure on mobile.
- Updated frontend navigation tests and dependency-free structural checks.

## Validation

- **Passed:** 12 dependency-free Python tests using `python -m unittest discover -s tests -p 'test_*.py' -v`.
- **Passed:** TypeScript transpilation syntax checks for modified `Nav.tsx` and `nav.test.tsx`, using the globally available TypeScript compiler.
- **Passed:** PostCSS parse of the updated `global.css`.
- **Passed:** Chromium layout checks of a self-contained navigation markup fixture with the actual project CSS at widths 375, 768, 1050, 1051, 1100, 1280, 1440, and 1920 px: no horizontal page overflow and menu panels remain inside viewport. This verifies menu CSS geometry only, not the actual compiled React application.
- **Not run:** Vitest, full Astro typechecking, and production build. `npm ci --offline` could not complete because required dependencies are not available in the local npm cache (`ENOTCACHED`, `zwitch-2.0.4.tgz`). Local Node is v22.16.0, below the updated Astro packages' required v22.23.4 minimum. Run the full checks in Node 24 with registry access before deployment.

The changes affect frontend navigation and the Combo catalog page only. No backend or deployment configurations were modified.
