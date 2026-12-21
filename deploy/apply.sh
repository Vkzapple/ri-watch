#!/usr/bin/env bash
# Run inside the dedicated Linux guest from a reviewed checkout.
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
docker compose version
docker info >/dev/null
if [[ ! -f .env ]]; then
  if docker volume ls --filter label=com.docker.compose.volume=pg --format '{{.Name}}' | grep -Fxq "${COMPOSE_PROJECT_NAME:-${PWD##*/}}_pg"; then
    echo 'Existing database volume detected. Restore .env before deploying.' >&2
    exit 1
  fi
  (
    set -C
    for key in POSTGRES_PASSWORD WRITER_PASSWORD READER_PASSWORD; do
      password=$(openssl rand -hex 32)
      printf '%s=%s\n' "$key" "$password"
    done > .env
  )
fi
docker compose config --quiet
docker compose build api import web
docker compose up -d --wait --wait-timeout 150 db
docker compose run --rm --no-deps import
docker compose up -d --no-deps api
docker compose up -d --no-deps --force-recreate web
curl --retry 12 --retry-connrefused --retry-delay 2 -fsS http://127.0.0.1:8080/health
curl --retry 12 --retry-connrefused --retry-delay 2 -fsS http://127.0.0.1:8090/ | grep 'Arsip lintas edisi' >/dev/null
curl -fsS 'http://127.0.0.1:8090/v1/series?code=NY.GDP.MKTP.KD.ZG' | grep '"IDN"' >/dev/null
echo 'RI Watch ready on http://127.0.0.1:8090'
