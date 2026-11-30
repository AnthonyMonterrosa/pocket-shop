# Pocket Shop

Personal GitHub repository setup and Render deployment: [DEPLOY_GITHUB_RENDER.md](DEPLOY_GITHUB_RENDER.md). The `main` branch is the production source.

A static-first, multipage company site for **Pocket Shop** smart cooler operations (vending, not furniture). Astro builds semantic HTML with React islands; ASP.NET Core 10 persists inquiries into PostgreSQL 17 through tracked EF Core migrations. **Render** serves the static frontend on its CDN, runs the C# API as a paid Docker web service, and provisions **one managed PostgreSQL instance shared physically with AM Woodworks**, but with **separate** `pocketshop` and `amwoodworks` logical databases. Docker Compose remains available for running all three components locally or on a self-managed VM, where Caddy serves the built frontend and reverse-proxies `/api/*`. No frontend SSR, Kubernetes, or Helm.

## Features

- Two-page, service-led website (**Home** and **Contact Us**) promoting placement, stocking, and maintenance, not sales of machines.
- Four-item vertical convenience list, three-step self-checkout explanation, equipment-example carousel, managed-service timeline, and contact CTA.
- Responsive navy/white presentation with touch-friendly navigation. No models menu, public equipment catalog, individual model pages, or redundant Services/About pages.
- Seven model-specific front-facing images can appear in the optional homepage equipment-example carousel. The Max 620/620S use the bundled, clean front photographs instead of remote spec sheets. The underlying model data is for internal display only, not a product catalog.
- Contact form offers **Email**, **Call**, and **Text**. Email is required for Email; a cell number is required for Call/Text; the other field is optional. No attachments are requested publicly.
- ASP.NET Core API validates and persists inquiries, rate-limits submissions, and uses tracked EF Core/PostgreSQL migrations.
- Vitest/Testing Library frontend tests, xUnit validation/model tests, and a deployment smoke script.

## Quick start: full stack

Install Docker Engine and the Compose plugin on your VM, then from the **repository root**:

```bash
cp .env.example .env
# Edit .env: set a unique POSTGRES_PASSWORD (for example, generate one using `openssl rand -hex 24`) and your desired public settings. Compose deliberately refuses to start while the password is empty.
docker compose up --build -d
docker compose ps
```

For the **two-site, one-Postgres Render production setup**, start with **[DEPLOY_GITHUB_RENDER.md](DEPLOY_GITHUB_RENDER.md)** (GitHub upload, Render order, SQL command and secrets). See [docs/deployment-render.md](docs/deployment-render.md) for Pocket Shop-specific details. Local Compose remains independent.

Visit `https://localhost` for local Compose. Caddy's locally generated certificate may need to be trusted in your browser. To serve the site publicly, set `SITE_DOMAIN=www.yourdomain.com` and `PUBLIC_SITE_URL=https://www.yourdomain.com`, point DNS at the VM, and allow inbound TCP 80/443. Caddy handles HTTPS certificates automatically. Do **not** publish ports 5432 or 8080 from the API/database containers.

The database health check must pass before the API starts. The API automatically applies the tracked initial EF migration and seeds six statuses. Caddy forwards same-origin requests beginning `/api/` to `api:8080`.

### Configure business contact details

The published contact details are **(971) 374-6708** and **contact@pocket-shop.info**. `PUBLIC_CONTACT_EMAIL` and `PUBLIC_CONTACT_PHONE` are optional build-time overrides; the frontend defaults to these provided details. There is no mailing address field. Rebuild the frontend after changing public values.

`PUBLIC_SITE_URL` is used for canonical Astro site generation. The homepage hero currently shows the Ultra 1200 product photograph; a video can replace it later. If adding autoplay video: default to **muted, playsinline**, provide a pause control, a poster image, captions/transcript if audio has useful content, and honor `prefers-reduced-motion`.

### Develop with Node.js and .NET

Install Node.js 24 and the .NET 10 SDK. Start just PostgreSQL, exposed **only to localhost** with the optional development override:

```bash
cp .env.example .env
# Set POSTGRES_PASSWORD before proceeding.
docker compose -f compose.yaml -f compose.dev.yaml up -d db

# Terminal 1 (replace password with your .env value)
ConnectionStrings__Contacts='Host=localhost;Port=5432;Database=pocketshop;Username=pocketshop;Password=YOUR_PASSWORD' \
DATA_PATH=./.local-data dotnet run --project server/PocketShop.Api

# Terminal 2
npm ci
npm run dev
```

Astro/Vite proxies local `/api/*` requests to `127.0.0.1:8080`. The production Caddy reverse proxy is separate; only one is used at a time. If port 5432 is occupied, change the host binding and connection string. `DATA_PATH` stores the local technical incident journal. Uploaded contact attachments are stored as PostgreSQL `bytea` records in all environments, not on the API filesystem.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start Astro dev server with API proxy |
| `npm run photos:download` | Download and self-host equipment photography (requires internet and image usage rights) |
| `npm run test` | Run Vitest and Testing Library |
| `npm run typecheck` | Run Astro/TypeScript checks |
| `npm run build` | Generate production site in `dist/` |
| `npm run check` | Typecheck, tests, and build |
| `dotnet test server/PocketShop.Api.Tests/PocketShop.Api.Tests.csproj` | Backend unit/model tests |
| `docker compose up --build -d` | Build/run web, API, and PostgreSQL |
| `docker compose logs -f api` | Review backend operation/errors |
| `./scripts/smoke.sh` | Smoke-test a *disposable* deployment (inserts test contact) |

Astro uses Vite's production bundling/minification and tree shaking. Frontend test files are excluded from the Docker build and are never served. The committed `package-lock.json` pins the npm dependency tree; use `npm ci` for reproducible installation.

## Data model

The initial five tables are created by `server/PocketShop.Api/Migrations/202610270001_InitialContacts.cs`; the sixth is added by `202611060001_PersistContactAttachments.cs`. The `202611090001_ContactPreferenceChannels.cs` migration extends contact preferences and preserves existing `phone` records:

| Relation | Key / linkage | Stored fact |
|---|---|---|
| `contact_infos` | UUID PK; `status_id` FK | Inquiry anchor, UTC timestamp, status; legacy attachment key retained for upgrades |
| `contact_statuses` | Integer PK; unique code | Status lookup |
| `contact_names` | `contact_info_id` PK + FK | Submitted name |
| `contact_methods` | `contact_info_id` PK + FK | Preferred channel (`email`, `call`, `text`; legacy `phone` accepted), its value, plus optional alternate contact detail |
| `contact_messages` | `contact_info_id` PK + FK | Message text and optional model slug |
| `contact_attachments` | `contact_info_id` PK + FK | Optional validated binary file (PostgreSQL `bytea`) and MIME type |

The status enum is backed by six seeded lookup rows: `received_uninvestigated`, `under_investigation`, `completed`, `rejected`, `invalid`, and `duplicate`. New inquiries start as **Received and uninvestigated**. Future admin workflows may update status; no public management or contact-reading route exists.

Foreign keys are indexed: `contact_infos` has a composite `(status_id, submitted_at_utc)` index with `status_id` leading; dependent one-to-one tables use shared primary keys as their FK indexes. The contact-method table also has a `(kind, value)` composite index. These are **5NF-oriented** relations—one-to-one facts are separated and there are no repeating groups. Claiming formal 6NF would require additional projections and is unnecessary for a small contact workflow. Exact normal-form compliance should be re-evaluated if the facts/functional dependencies change.

The public form no longer offers attachments. For backward compatibility, API clients that still submit validated attachments can persist them transactionally in PostgreSQL as `bytea`, so a Render restart does not discard them and attaching an API disk is unnecessary. No public file-read endpoint exists. The legacy `contact_infos.attachment_key` column is retained only for backward compatibility: files attached in **older self-hosted deployments** remain in the old `api_data` volume until explicitly migrated. Back up PostgreSQL (and old volumes if applicable). Large volumes of uploads should eventually move to S3-compatible object storage.

For an internal query (do not expose directly to the public):

```bash
docker compose exec db psql -U pocketshop -d pocketshop -c \
  'SELECT ci.id, ci.submitted_at_utc, cs.display_name, cn.display_name, cm.kind, cm.value, cm.alternate_value FROM contact_infos ci JOIN contact_statuses cs ON cs.id = ci.status_id JOIN contact_names cn ON cn.contact_info_id = ci.id JOIN contact_methods cm ON cm.contact_info_id = ci.id ORDER BY ci.submitted_at_utc DESC LIMIT 10;'
```

## Security, privacy, and operational limits

- Rate limit: **4 submissions per minute per partition locally (60 on Render)**, with `429` and `Retry-After: 60`. In Compose, the private API may trust Caddy's overwritten `X-Client-IP` only when `TRUST_CADDY_CLIENT_IP=true`. On public Render, this is disabled to avoid user-supplied IP spoofing: the limiter uses the direct connection's remote IP, which can be a shared Render proxy. This can group unrelated users, so configure a provider-aware trusted proxy strategy and a shared abuse control (such as Turnstile and a distributed rate limiter) before high-traffic production. In-memory limits are per instance and reset upon restarts.
- File uploads: the public form has **no upload control**. Legacy API clients can still submit one optional PDF/JPG/PNG/WebP file, 10 MB maximum, subject to MIME/signature checks, stored within a private database table. **Magic-byte validation is not malware scanning.** Add malware scanning and a deliberate retention policy before enabling attachments for unrestricted public use.
- Input fields are validated on the server. No secrets are compiled into the frontend; `.env` is excluded from Git. Use a strong generated PostgreSQL password and restrict SSH access to the VM.
- On Compose, a PII-free technical incident is written to `api_data/incidents` where possible and `incidentRecorded: true` is returned only after persistence succeeds. On Render `INCIDENT_JOURNAL_ENABLED=false`; standard error logs go to the provider and no durable incident report is falsely claimed. On networking failures, the frontend **does not pretend** staff received the request. Logging is **not a staff notification**: configure alerting and an authenticated contact management workflow before launch.
- PostgreSQL and local incident volumes are **not backups**. Schedule encrypted off-platform backups of PostgreSQL (and legacy attachment volumes if applicable), practice restores, and establish retention/access-control policies for contact information. Consider PostgreSQL point-in-time recovery if needed later.
- This repository does not send automated emails or expose administrative views. Incoming messages are persisted for future staff tooling or authorized database access.

## Accessibility and visual design

Semantic headings and form controls, clear visible labels, skip link, keyboard focus indicators, disclosure buttons with `aria-expanded`/`aria-controls`, Escape-to-close, status live region, error `role="alert"`, and reduced-motion styles are provided. Navigation is activated **only on click**, not hover. Interactions are designed around 44–48 CSS-pixel touch targets and responsive column/viewport breakpoints.

Automated accessibility checks are only the beginning: before production, test VoiceOver and NVDA, full keyboard traversal, 200–400% zoom, touch targets, and high-contrast modes. No accessibility compliance certification is implied by the source code alone.

## Equipment imagery provenance and follow-ups

The seven displayed models, interior capacities, sample beverage quantities, and approximate temperature ranges come from the **user-supplied HAHA Vending product comparison screenshot**. Original brochure photo thumbnails remain in `public/models/`. The Max 620 and Max 620S use these bundled, clean front-facing images as their primary carousel photographs rather than remote dealer spec sheets. Other examples reference larger model-specific photos from HAHA Vending dealer listings through `src/data/productPhotoIndex.json`. If a remote image fails, a browser handler falls back to its local thumbnail. Source URLs, attributions, and usage notes are in `src/data/productPhotoSources.json`. **Remote-image availability is not guaranteed, nor does an accessible URL establish redistribution permission.** Different HAHA regional websites publish different example stocking counts; reconfirm these figures against the units actually offered by Pocket Shop. The screenshot lists no ambient-temperature model, so that empty category and route have been removed. “Combo” here indicates mixed merchandise in refrigerated models, **not** multiple independent temperature zones.

The manufacturer describes a **tap/swipe-to-access, grab-and-go checkout**. Do not advertise completely cardless operation or the absence of a payment reader; the intended distinction is **no conventional item-selection keypad or spiral vending mechanism**. Exterior decal branding is presented as an optional proposed configuration, subject to confirmation with the equipment supplier and Pocket Shop.

### Product photography: source URLs and self-hosting

Manufacturer-provided high-resolution photography is available from the [HAHA Vending product gallery/media kit](https://hahavending.com/media-kit/). The initial source list uses individually identified model photographs from HAHA dealers because the media kit is hosted in a third-party Drive folder. The Max 620 and Max 620S use the locally bundled front-facing photographs; their older dealer spec-sheet compositions are retained only as source references. Model identity is checked against each listing rather than inferred from a similar-looking cabinet.

`src/data/productPhotoSources.json` is the auditable source manifest; `src/data/productPhotoIndex.json` is the active homepage photo index. To make the production website independent of third-party image hosts, after confirming usage rights and with an internet connection run:

```bash
npm run photos:download
npm run build
```

The downloader skips the two approved front-view local images, validates response sizes and common image magic bytes for other models, saves successful downloads into `public/models/hires/`, and changes only those entries in `productPhotoIndex.json` to same-origin paths. It does not alter the manufacturer's original fallback thumbnails. If an image fails, it keeps using the remote image (with runtime fallback); read its warning and consider supplying the photo directly. Commit approved, downloaded images and the updated index to Git. Do not use `photos:download` during every production Docker build: vendor and review the photos once.

The provided archive includes verified URL references and bundled offline fallback images but **does not include downloaded high-resolution originals**, because this workspace does not have direct file-download access to the remote image hosts.

### Pre-launch checklist

1. Verify the provided business contact details, set the deployment domain in `.env`, rebuild the site, and review all marketing statements.
2. Confirm permission to use these model photographs, execute `npm run photos:download` with internet access to vendor them locally (or replace them with approved HAHA media-kit photos), and review capacities/features of actual inventory.
3. Add real monitoring/alerting and an authenticated way for staff to triage incoming submissions.
4. Configure off-VM backups and a documented contact-data privacy/retention process.
5. The public form does not accept attachments; review whether legacy API attachment support should remain enabled.
6. Run the Node/.NET test suites, Docker build, end-to-end smoke test, and manual mobile/assistive-technology checks in the target environment.

## Render deployment and application scope

See [docs/deployment-render.md](docs/deployment-render.md) for the static CDN + Docker API + managed PostgreSQL Blueprint, CORS/origin configuration, migrations, external database access, and outstanding production checks.

**Scope check:** This is the recovered **Pocket Shop smart-cooler/vending** site. The October 27 version included a contact workflow, not furniture products, shopping carts, inventory, customer accounts, admin interfaces, Stripe Checkout/Tax, or SignalR. None of those unimplemented features should be represented as shipping. Their backend endpoints, database migrations, and frontend modules would be separate future work. No deployments, live payments, or production database access were performed by the packaging process.

## November 9, 2026 — service-focused homepage update

The homepage presents Pocket Shop as a **managed vending service**, not a vending machine retailer. It emphasizes convenience for employees, customers, and visitors while Pocket Shop manages equipment, products, restocking, and upkeep. The earlier version introduced two responsive carousels; the current version retains one illustrative equipment carousel and removes the separate equipment/model lineup section and its dedicated public pages. See `docs/2026-11-service-homepage-carousel.md` for the original implementation history and `docs/2026-11-service-site-cleanup.md` for the latest changes.

## November 10, 2026 — simplified service site

Removed the redundant Home "How it works" button and jump cue, the "See what we handle" button, the entire "Equipment we operate" section, all `/smart-coolers/` catalog and detail routes, and the previous orphaned `/services/` route. The public menu now includes only **Home** and **Contact Us**. Updated the product-request sentence to use "and" instead of "but". Front-view Max 620/620S photo assets are now used as primary carousel images instead of dealer spec sheets. Contact copy no longer solicits a particular model.
