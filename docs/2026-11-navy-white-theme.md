# Pocket Shop — navy and white brand palette

Updated: November 10, 2026. This change supersedes the earlier warm ivory and charcoal colors.

| Role | Hex | Usage |
| --- | --- | --- |
| Navy (primary) | `#112C4B` | Main header, dark content sections, footer and primary buttons |
| Navy hover | `#1C4062` | Hover state for navy buttons |
| White | `#FFFFFF` | Main page background, product cards, forms and light CTAs |
| Near-black | `#171E22` | Headings and body text on white |
| Blue-green | `#91BDBE` | Accent headings and highlights on navy; small badges |
| Deep teal | `#356E72` | Accent text, icons, links and focus states on white |
| Body text | `#3B4C57` | Secondary text on white |

Design rules:
- White text on navy. Near-black text on white.
- Blue-green and deep teal are accents, not competing section backgrounds.
- Header is navy; dropdown panels are white with near-black text, mobile navigation remains navy.
- Section cards stay white with borders instead of warm cream/gray fills.
- Final navy call-to-action uses a white button to remain visible.
- The homepage tagline remains **Smart vending services, hassle free.**

Updated `src/styles/global.css`, `src/styles/home.css`, the browser theme-color, and branding assertions. No contact, navigation, catalog, backend, or carousel logic was changed.
