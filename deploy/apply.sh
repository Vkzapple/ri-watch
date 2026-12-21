#!/usr/bin/env bash
# Run inside the dedicated Linux guest from a reviewed checkout.
set -euo pipefail
trap 'echo "::error file=deploy/apply.sh,line=$LINENO::Deployment stopped on line $LINENO"' ERR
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
docker compose build --pull api import web
docker compose up -d --wait --wait-timeout 180 db
docker compose run --rm --no-deps import
docker compose up -d --no-deps api
docker compose up -d --no-deps --force-recreate web

# Only retry read-only readiness checks, never change state while polling.
probe() {
  local path="$1" expected="$2" body
  for attempt in {1..20}; do
    if body=$(curl -fsS --max-time 8 "http://127.0.0.1:$path") && [[ "$body" == *"$expected"* ]]; then
      return 0
    fi
    sleep 2
  done
  echo "::error::Readiness check failed for $path" >&2
  return 1
}
probe '8080/health' ''
probe '8090/' 'Arsip lintas edisi'
probe '8090/v1/series?code=NY.GDP.MKTP.KD.ZG' 'IDN'
echo 'RI Watch ready on http://127.0.0.1:8090'
