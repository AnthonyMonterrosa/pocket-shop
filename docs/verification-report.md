# Validation report: Pocket Shop and AM Woodworks

**Date:** November 6, 2026. This report supersedes the earlier report. The test environment allowed package downloads during this follow-up, which made additional tests possible. It still did not provide a usable Docker runtime, a runnable browser within the same network namespace, or a configured Render workspace. The archives contain source, lockfiles, and tests, not installed dependencies or build output.

## Results at a glance

| Check | Pocket Shop | AM Woodworks |
|---|---|---|
| `npm ci`, frontend typecheck and production build | Pass; 15 pages built | Pass; 4 pages built |
| Frontend tests | 11 passed | 7 passed, including 4 interaction tests added during this follow-up |
| Backend `dotnet test` | 10 passed | 10 passed |
| Backend Release publish | Pass | Pass |
| Python structural tests | 7 passed | 9 passed |
| npm audit | 0 reported vulnerabilities | 0 reported vulnerabilities |
| NuGet vulnerability check, API project and transitive dependencies | No vulnerable packages reported by configured source | Same |
| PostgreSQL 17.11 fresh migrations and repeat run | Pass | Pass |
| PostgreSQL upgrade from initial migration preserving an existing row | Pass | Pass |
| Live API checks against PostgreSQL | Pass for checks listed below | Pass for checks listed below |
| Docker Compose configuration | Base and development override validated by Compose v5.2.0 | Base and development override validated by Compose v5.2.0 |
| Actual Docker Compose build/start | Blocked: container runtime cannot create its required Unix socket | Same |
| Render Blueprint | Pass against Render's published JSON Schema | Pass against Render's published JSON Schema |
| Render CLI platform validation or live deployment | Blocked: no configured Render workspace or credentials | Same |
| Real browser, visual and responsive-layout checks | Blocked: Chromium cannot create its required Unix socket; separate browser cannot reach the isolated local server | Same |

Typechecking reported zero errors and zero warnings, with two deprecation hints about React's `FormEvent` in each project. The security checks report only known advisories available to the queried registries at the time of testing; they are not a security audit.

## Changes made

### Both

- Upgraded Astro to 7.4.7, the Astro React integration to 7.1.4, and Vitest to 5.1.0 after the initially resolved trees each reported eight advisory entries, including critical findings. This is a **major dependency upgrade** and warrants visual and staging verification before release. Node.js 24 is now used in CI, Render, and frontend Docker builds. Added npm lockfiles and switched those builds to `npm ci`.
- Added a compatible EF migration ID generator. Earlier migrations used 12-digit IDs, so the standard EF tooling could not resolve `InitialContacts` by name. Existing migration IDs and database history are retained; new IDs use the standard 14-digit form. Added regression tests and verified a real upgrade from the original migration on disposable databases.
- Explicitly install PyYAML for the existing Python tests in CI.
- Pocket Shop's frontend build and CI now use Node/npm instead of Bun to match the tested Node 24 toolchain. The application's ASP.NET Core, Astro, React, PostgreSQL, Compose and Render architecture remains intact.

### AM Woodworks

- Fixed prices rounding away cents and added a regression test.
- Pass public contact information into the Compose frontend build.
- Run the existing backend test project in CI.
- Added component interaction tests for carousel controls and keyboard navigation, mobile menu state, contact failure/success, catalog search and price display. These use jsdom and mocked network responses; they do not establish visual layout or real browser compatibility.

## PostgreSQL and API evidence

Tests used an isolated local PostgreSQL **17.11** instance with two disposable databases and the locally published .NET 10 applications. The API processes were started directly, not inside containers. Each database was migrated from empty, and running the migration command again completed without applying further migrations. Separate upgrade fixtures used `dotnet ef database update InitialContacts`, inserted an existing contact record, then migrated to latest and verified the record remained. This is a targeted upgrade test, not a test of every possible historical database state.

For each API, the checks verified:

- `GET /api/health` returned 200.
- An invalid contact returned 400; a valid contact returned 201 and appeared in PostgreSQL.
- A PNG-signature test attachment was stored with matching bytes and MIME type; an invalid PNG attachment returned 400.
- A configured allowed CORS origin received the allow-origin header and an unlisted origin did not.

For AM Woodworks, an actual published test product and an unpublished draft were inserted. The catalog search, category and species filters, price in cents, unpublished exclusion, facets, and invalid-status response passed. A connected SignalR client received a notification following a PostgreSQL-triggered change. These were selected integration checks; pagination edge cases, oversized uploads, load and rate-limit behavior, failure recovery, and all possible form inputs were not exhaustively tested.

## What remains blocked and why

1. **Docker Compose runtime:** The Compose binary validated both configurations. Starting services failed because there is no accessible Docker daemon. A locally downloaded daemon was also attempted in an isolated user namespace; its `containerd` process failed with `socket: operation not permitted` while creating a Unix socket. Therefore Docker image builds, Caddy behavior, Compose startup ordering and the containers' actual integration remain untested.
2. **Browser and responsive layouts:** A built site was successfully served over local HTTP, but headless Chromium failed at startup when its Unix socket was denied. A separate available browser could not reach the isolated local server. jsdom tests covered specified component events but do not calculate layout or replace browser, accessibility, or visual checks. No screen-size or screenshot validation is claimed.
3. **Render:** Both Blueprint files passed Render's published JSON Schema. Render CLI `blueprints validate` required a workspace, which was not configured. No account, services, production database or deployment was modified; Render platform acceptance and actual deployment are not verified.

Before release, run `docker compose up --build` with a disposable password, check end-to-end behavior through Caddy, test phone/tablet/desktop layouts and real browsers, and validate and deploy to a Render staging workspace. Set the actual frontend URL, API URL and CORS origins. The dependency upgrade and the direct-API tests do not prove that Render or Docker deployments will work.

## Commands and sources

The frontend checks were `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, and `npm audit --audit-level=low`. Backend checks used `dotnet test` and `dotnet publish` in Release mode, plus `dotnet list <API project> package --vulnerable --include-transitive`. The locally installed SDK was 10.0.403; Node was 24.22.1. PostgreSQL was 17.11. Compose config was checked with the base file and with its development override. Render schema checks used the published schema with a JSON Schema validator.

- Render Blueprint schema and reference: https://render.com/docs/blueprint-spec
- EF migration overview: https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/
