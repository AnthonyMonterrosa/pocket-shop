# Render deployment: Pocket Shop (first Blueprint)

Follow **[DEPLOY_GITHUB_RENDER.md](../DEPLOY_GITHUB_RENDER.md)** for the complete GitHub → Render workflow covering **both** websites. This repository is the **only** Blueprint owner of the one shared PostgreSQL instance.

## What this Blueprint provisions

| Name | Render resource | Purpose |
| --- | --- | --- |
| `pocket-shop-web` | Free static site | Astro HTML / CSS / JavaScript hosted on Render CDN |
| `pocket-shop-api` | Paid Docker web service | ASP.NET Core 10 contact API, health endpoint, EF migrations |
| `pocket-shop-db` | Paid managed Postgres 17 instance | Holds the `pocketshop` and (after you create it) `amwoodworks` logical databases |

We retain the `pocket-shop-db` resource name for compatibility. If an older deployment exists, explicitly verify resource ownership and reuse; matching names alone do not guarantee adoption. The Pocket Shop API's `DATABASE_URL` comes automatically from `fromDatabase` and resolves to the `pocketshop` database.

**After the Pocket Shop Blueprint is deployed**, connect to `pocket-shop-db` using its PSQL Command and execute **once** `CREATE DATABASE amwoodworks;`. The AM Woodworks Blueprint creates only its static site and API. It receives a different `DATABASE_URL` path for the second logical database. Do not add `am-woodworks-db` as a new Render resource.

## Deployment and configuration

1. Publish this extracted folder as a dedicated `pocket-shop` GitHub repository. `render.yaml` must be in its root.
2. In Render choose **New > Blueprint** for that repository. Review the two services plus one PostgreSQL instance; deploy.
3. Check the actual static URL and API URL that Render assigns (they may differ from the defaults).
4. In `render.yaml`, set static site `PUBLIC_SITE_URL` to its actual origin and `PUBLIC_API_BASE_URL` to its actual API HTTPS origin. These are **build-time** values; rebuild the static frontend after changing them.
5. In `render.yaml`, set `pocket-shop-api` `ALLOWED_ORIGINS` to the static frontend origin (and additional custom origins only if used); redeploy API after changes. Never use `*` with credentials.
6. Set authentic public business contact details. Pocket Shop defaults to contact@pocket-shop.info; verify the inbox before launch.
7. Verify `GET /api/health`, a test `POST /api/contact`, and the resulting row in `pocketshop`.
8. Create `amwoodworks` on the same Postgres instance as above, then deploy AM Woodworks separately.

## Migrations and storage

`preDeployCommand: dotnet PocketShop.Api.dll --migrate-only` executes Pocket Shop's tracked EF migrations against the `pocketshop` database only. The API uses `Data/PostgresConnection.cs` to convert Render's PostgreSQL URL into an Npgsql connection string. Do not run the migrations against `amwoodworks`.

Legacy contact attachments are persisted in PostgreSQL rather than an ephemeral filesystem. Manual import is required for any older local volumes, if present. Local Docker Compose uses an entirely separate local Postgres container; nothing connects to the paid Render database during local Compose runs by default.

## Costs and operational boundaries

The shared setup is approximately $7/month for each of the two APIs plus $6/month for **one** small paid Postgres instance, with two free static sites, totaling roughly $20/month before usage. Both databases share instance CPU, RAM, storage, and default owner credentials. If the instance goes down, both websites' database-dependent features fail. Configure database backups, IP access controls, and monitoring before collecting real customer data.

The public contact endpoint has basic rate-limiting but no email notification system. Public forms persist inquiries to Postgres; they do not send emails automatically.
