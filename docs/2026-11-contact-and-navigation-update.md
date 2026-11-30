# Contact, navigation, and sales-copy update — November 9, 2026

## Homepage

- Made it explicit that Pocket Shop selects the regular products, manages inventory and restocking, and can accommodate requested snacks and drinks when available. The location does not maintain inventory.
- Removed electrical-access and utility requirements from public marketing copy; address operational details during the site walkthrough.
- Replaced the footer slogan with a literal description of what Pocket Shop handles.
- Removed service-page links from the homepage and linked directly to the service section or contact form.

## Navigation

- Primary navigation: Home, Smart Coolers, Contact Us.
- Clicking Smart Coolers opens the complete catalog. Its separate disclosure button expands the category menu.
- Clicking Combo / Refrigerated or Freezer opens that category's filtered listing. Their disclosure buttons expand the model names.
- Removed the redundant Services and About navigation entries, the About page, the empty Ambient category route, and its catalog filter. The legacy `/services/` route remains reachable for existing bookmarks but is not linked in the primary navigation.

## Contact and storage

- Preference selector options: Email, Call, Text (values `email`, `call`, `text`). The selected field is required; the alternate remains optional and both remain mounted on preference changes.
- The client submits both fields. The API validates the selected field and any optional alternate, stores the chosen channel and its contact detail, plus an optional alternate contact value. Existing legacy `phone` submissions are accepted.
- Added `202611090001_ContactPreferenceChannels` migration for `alternate_value` and updated allowed channel check constraint. Deployment must apply this migration before the new frontend's Call/Text forms are used.
- Form no longer offers uploads, though legacy API upload support remains for backward compatibility. There is no mailing address field.
- Public contact defaults and deployment configuration: **(971) 374-6708**, **pocket-shop@my-inbox-domain.com**.

## Validation caveat

- The dependency-free test suite checks routes, source consistency, and the migration contract, but does not prove EF migrations ran or POST contact requests worked against PostgreSQL. Run `npm run check` using Node.js 24, `dotnet test`, apply the migration to a test database, and test all three preference options before release.
