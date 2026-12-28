#!/usr/bin/env bash
# Se ejecuta en la VM, desde el código recién copiado. Los secretos viven fuera de él.
set -euo pipefail
cd "$(dirname "$0")/.."

env_file="${ENV_FILE:-$HOME/avanta/produccion.env}"
[[ -f "$env_file" ]] || { echo "Falta $env_file (ver produccion.env.example)." >&2; exit 1; }

dc() { docker compose --env-file "$env_file" -f compose.prod.yml "$@"; }

dc up -d --build --wait --wait-timeout 300 --remove-orphans || { dc logs --no-color --tail 50 >&2; exit 1; }
# El Caddyfile se monta desde esta copia: recrear para que tome los cambios.
dc up -d --no-deps --force-recreate --wait caddy
docker image prune -f >/dev/null
