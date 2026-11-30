# Deploy Pocket Shop + AM Woodworks to GitHub and Render

**Target production architecture:** two separate GitHub repositories; two free Astro static-site resources; two paid ASP.NET Core Docker web services; **one paid Render PostgreSQL instance containing two separate logical databases**. The DB instance is named `pocket-shop-db` to preserve compatibility with the original Pocket Shop Blueprint; its databases are named `pocketshop` and `amwoodworks`.

Use these steps in order. **Do not upload either `.zip` file as a single file inside a GitHub repository.** Extract the ZIPs and commit the *contents of the enclosed folder* so that `render.yaml`, `package.json`, and `server/` are at the repository root.

## 1. Publish two GitHub repositories

Create two empty private repositories on your **personal GitHub account**, not the Atomic Works organization. Use `pocket-shop` and `am-woodworks`. Do not initialize the remote with a README, license or `.gitignore`; those files already exist locally where applicable.

From the parent folder containing the two extracted folders, use GitHub CLI (install `gh` if needed; run `gh auth login` and `gh auth setup-git`):

```bash
cd pocket-shop
git init -b main
git add .
git commit -m "Initial personal repository release"
gh repo create pocket-shop --private --source=. --remote=origin --push
cd ../am-woodworks
git init -b main
git add .
git commit -m "Initial personal repository release"
gh repo create am-woodworks --private --source=. --remote=origin --push
```

Use `gh auth status` to confirm your personal account is active before creating repositories. If a repository already exists, inspect it first and use its remote rather than creating another or force-pushing. Alternatively create each empty repo at https://github.com/new, add its HTTPS URL as `origin`, and `git push -u origin main`.

Both repositories retain a standalone GitHub Actions `verify` workflow on pushes to `main` and pull requests. It runs Node 24 frontend checks and .NET 10 backend checks directly, without organization workflows, organization secrets or a branch-routing validator. Confirm that Actions is enabled and that both jobs pass before initial deployment. No GitHub Actions deploy job or Render API key is needed: Render reads the linked repository itself.

Set actual public contact information and final URLs in the root `render.yaml` when known. AM Woodworks currently has blank public contact settings. Pocket Shop uses `contact@pocket-shop.info`. Public form submissions are stored in PostgreSQL, not sent automatically as email.

If you already have live Render services or a database from an older deployment, back up the database and inspect the existing Blueprint ownership and resource IDs **before** creating new Blueprints. Do not approve a plan that creates a duplicate database or accidentally replaces a live service. Reuse/relink the existing resources deliberately and ensure only one Blueprint manages each resource. The steps below assume a fresh Render deployment.

## 2. Deploy Pocket Shop FIRST (creates the shared PostgreSQL server)

1. Open [Render Dashboard](https://dashboard.render.com/), connect/authorize your GitHub account for both repositories.
2. Select **New > Blueprint**, choose the `pocket-shop` GitHub repository, branch `main`, and `render.yaml` at repository root.
3. Review and deploy. **Exactly three resources** should be created for a fresh deployment:
   - `pocket-shop-web` (free Render Static Site)
   - `pocket-shop-api` (paid Starter ASP.NET Core Docker Web Service)
   - `pocket-shop-db` (one paid PostgreSQL 17 instance in Ohio; 1 GB storage configured)
4. Wait until the database is available and the API passes `https://pocket-shop-api.onrender.com/api/health` (use the actual Render-assigned URL). The Pocket Shop API's `DATABASE_URL` is wired automatically via `fromDatabase` and its EF migrations run in the pre-deploy command.
5. Open Render's **`pocket-shop-db`** database page, then the **Connect** tab. Locate its **PSQL Command** / external connection information. Connect with `psql` from your computer (PostgreSQL client) or the Render CLI if available. External connections require TLS and may require appropriate inbound IP access. The dashboard contains the credential; **do not copy it into GitHub**.
6. In `psql`, execute **once**:

```sql
CREATE DATABASE amwoodworks;
```

7. Confirm both databases exist using `\l` or `SELECT datname FROM pg_database WHERE datname IN ('pocketshop','amwoodworks');`. Then exit via `\q`.

**Important:** Creating `amwoodworks` happens on the *same running Postgres instance*, not in the Render **New > Postgres** workflow. The two databases have separate tables and migrations, but by default they share the PostgreSQL login and instance capacity; they are **not separate security principals**.

## 3. Deploy AM Woodworks SECOND (reuses the existing PostgreSQL server)

1. On the `pocket-shop-db` Render page, copy its **Internal Database URL**, *not* its External URL. It resembles:

   `postgresql://USER:PASSWORD@INTERNAL_HOST:5432/pocketshop`

2. Change **only** the final database path from `/pocketshop` to `/amwoodworks`. Keep the hostname, port, username, password, and any query parameters unchanged. Do not paste this connection string into a source file or chat.
3. In Render, select **New > Blueprint**, choose GitHub repository `am-woodworks`, branch `main`, and its root `render.yaml`.
4. The Blueprint creates **exactly two resources**:
   - `am-woodworks-web` (free Static Site)
   - `am-woodworks-api` (paid Starter ASP.NET Core Docker Web Service)
5. When Render prompts for `DATABASE_URL` (declared with `sync: false`), paste the private internal URL that ends with `/amwoodworks`. Render stores it as a service environment variable/secret; it is not committed to GitHub. If an existing Blueprint does not prompt, manually set `DATABASE_URL` in the **am-woodworks-api > Environment** settings and redeploy.
6. Deploy. AM Woodworks runs EF migrations against `amwoodworks` only; it must **not** have an `am-woodworks-db` Render Postgres resource.

**Why the manual step?** Each site's Blueprint is owned by a different GitHub repository. A Blueprint `fromDatabase` reference is intended for its own declared database resource, and `connectionString` points to that resource's *default* database. We deliberately avoid declaring the same Postgres instance in a second Blueprint or hardcoding a production password. Render officially supports multiple logical databases per instance.

## 4. Verify websites, APIs, and database isolation

1. Verify the actual API URLs (`/api/health`) for **both** applications return HTTP 200; verify each static frontend renders.
2. Verify `pocket-shop-web` uses `PUBLIC_API_BASE_URL` equal to the **actual** Pocket Shop API HTTPS origin and `pocket-shop-api` uses `ALLOWED_ORIGINS` equal to the actual frontend origin.
3. Do the same for AM Woodworks. If Render assigned different `*.onrender.com` URLs from the defaults, update these values in the versioned `render.yaml` (Blueprint sync can overwrite conflicting dashboard values), push to `main`, and rebuild the static site; `PUBLIC_*` are compiled during the Astro build.
4. To attach custom domains, add them to each **static site**, update `PUBLIC_SITE_URL`, `PUBLIC_API_BASE_URL` if using custom API domains, and the **API** `ALLOWED_ORIGINS` in `render.yaml`. Push to `main`, sync the Blueprint and rebuild/redeploy. Each API needs the site's exact origin for CORS.
5. Submit a **test** contact inquiry on each site, and confirm records land in the respective DB. AM Woodworks product-list endpoint is `/api/products?status=available` (empty is expected until real inventory is added).
6. In a Postgres session connected to **each** logical DB, check `SELECT current_database();` to confirm the name. Each API should have its own tables. The sites' migration histories and customer data must not be shared.
7. Remove test inquiries, restrict external DB IP access once setup is complete, and configure monitoring/backups before collecting real customer data.

## 5. Expected Render bill (before variable usage)

| Render resource | Quantity | Approx. monthly total |
| --- | ---: | ---: |
| Static sites | 2 | $0 |
| Always-on Starter APIs | 2 × $7 | $14 |
| Small paid PostgreSQL instance | 1 × $6 | $6 |
| **Expected baseline** | **5 resources** | **$20/month** |

Prices may change. Excludes additional outbound bandwidth, build minutes, data transfer, and storage charges. Both APIs and Postgres are configured in the **Ohio** region to permit private-network connectivity.

## Operational notes

- **No code merge:** The APIs remain independent codebases and deployments. Frontends remain independent CDN sites.
- **Do not create a second managed Postgres server** for AM Woodworks. The existing Pocket Shop Blueprint is the sole owner of `pocket-shop-db`; removing or deleting that instance would affect **both** websites.
- **Local Compose is unchanged:** Each repository continues to use its own local Postgres container for development. The shared instance applies **only on Render**.
- **Secrets:** `.env.example` is a template. Do not commit `.env`, production `DATABASE_URL`, or production credentials to GitHub. Keep Render values in Render's secret/environment settings.
- **Database role isolation:** By default both logical DBs use the same Postgres instance login. If separate login privileges become necessary, create/grant distinct roles and update each connection string; that is extra administration, not a requirement for the $20 setup.
- **If you previously deployed two PostgreSQL instances:** Removing `am-woodworks-db` from its Blueprint does **not** automatically delete an existing Render database. If it contains production rows, back it up and migrate those rows into the new `amwoodworks` logical database **before** switching the API. Only after confirming data and health should you manually delete the unused old instance to stop its billing. A `CREATE DATABASE` command alone does not migrate existing data.
- **Verification:** The personal-repository release passed all Python regression tests (20 Pocket Shop, 11 AM Woodworks), and the workflow and Blueprint YAML parsed successfully. The package locks and application logic are unchanged; the Pocket Shop public email was updated. Full frontend and .NET builds, Docker startup, and Render deployment were not run in this release environment. Let GitHub Actions and Render builds complete before treating the sites as production-ready.
- **No live deployment has been performed by this package:** Repository contents and local verification do not confirm that GitHub or Render services are running. Verify API, frontend, and migrations after deployment.

Official references: [Render Blueprints](https://render.com/docs/infrastructure-as-code), [Blueprint YAML](https://render.com/docs/blueprint-spec), [Multiple logical Postgres databases](https://render.com/docs/postgresql-creating-connecting#adding-multiple-databases-to-a-single-instance).
