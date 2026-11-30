#!/usr/bin/env bash
# Execute EF Core migrations using the API's Docker image after Postgres is running.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
docker compose up -d db
docker compose run --rm api --migrate-only
