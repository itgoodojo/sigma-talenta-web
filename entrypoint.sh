#!/bin/sh
set -e

# Server-side env is read at request time, so it can be set per-deploy here.
# NEXT_PUBLIC_* is baked at build time — changing it needs a rebuild, not a restart.
: "${PORT:=3000}"
: "${HOSTNAME:=0.0.0.0}"
export PORT HOSTNAME

echo "[entrypoint] starting sigma-talenta-web on ${HOSTNAME}:${PORT}"
echo "[entrypoint] API_URL=${NEXT_PUBLIC_API_URL:-<baked at build>}"

exec "$@"
