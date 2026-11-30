> Historical change log. The newer [contact, navigation, and copy update](2026-11-contact-and-navigation-update.md) supersedes the menu and public-contact details below.

# Homepage refresh (November 2026)

- Replaced the former green design palette across Pocket Shop with navy, medium-dark blue, white and slate neutrals. Product photography is not recolored.
- Replaced two horizontal benefits displays with one four-item, accessible vertical list directly beneath the hero description.
- Removed tilted presentation on the featured model and two secondary product images. The stage label now sits above the product image without overlap.
- Retained the existing three checkout-step cards and functional descriptions, but revised marketing headlines and surrounding copy to be more direct.
- Preserved the model catalog, routes, product photos and fallbacks, backend, Render, and Docker configuration.

## Smart cooler navigation correction

- Returned the six refrigerated/combination models to **Smart Coolers → Combo / Refrigerated**. The Smart Coolers menu now contains only All models, Ambient, Combo / Refrigerated and Freezer at the first level.
- Reinstated `/smart-coolers/combo/` as a real category page; it previously redirected to the unfiltered catalog. Added a Combo / Refrigerated filter link to the complete catalog.
- Nested submenu flyouts open inward on desktop to avoid right-edge clipping. Mobile navigation keeps its existing accordion behavior.
- Updated React navigation checks and dependency-free structure tests for the correct category tree.
