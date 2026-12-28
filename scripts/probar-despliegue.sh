#!/usr/bin/env bash
# Levanta compose.prod.yml con secretos desechables y comprueba HTTPS y puertos.
# Borra sus volúmenes al terminar. Usar solo en local o en CI, nunca en el servidor.
set -euo pipefail

proyecto="avanta-prueba-despliegue"
export API_DOMINIO=localhost
export HTTP_PORT="${HTTP_PORT:-80}" HTTPS_PORT="${HTTPS_PORT:-443}"
export JWT_SECRET=desechable-0123456789abcdef0123456789abcdef
export POSTGRES_BOOTSTRAP_PASSWORD=desechable-admin
export POSTGRES_APP_PASSWORD=desechable-app
export POSTGRES_MIGRATOR_PASSWORD=desechable-migrador
export REDIS_PASSWORD=desechable-redis
export CORS_ORIGINS=https://localhost

dc() { docker compose -p "$proyecto" -f compose.prod.yml "$@"; }
fallo() { echo "FALLO: $*" >&2; dc ps -a >&2; dc logs --no-color --tail 30 >&2; exit 1; }
trap 'dc down -v >/dev/null 2>&1 || true' EXIT

dc up -d --build --wait --wait-timeout 240

respuesta=""
for _ in $(seq 30); do
  respuesta="$(curl -sk "https://localhost:$HTTPS_PORT/health" || true)"
  [[ "$respuesta" == *'"estado":"ok"'* ]] && break
  sleep 1
done
[[ "$respuesta" == '{"estado":"ok","base":"ok","redis":"ok"}' ]] || fallo "/health por HTTPS respondió: $respuesta"

redireccion="$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:$HTTP_PORT/health")"
[[ "$redireccion" == "308" ]] || fallo "HTTP no redirige a HTTPS (respondió $redireccion)"

for servicio in postgres redis app; do
  publicados="$(docker inspect --format '{{range $p, $b := .NetworkSettings.Ports}}{{if $b}}{{$p}} {{end}}{{end}}' "$(dc ps -q "$servicio")")"
  [[ -z "${publicados// /}" ]] || fallo "$servicio publica puertos: $publicados"
done

interna="$(docker network inspect --format '{{.Internal}}' "${proyecto}_datos")"
[[ "$interna" == "true" ]] || fallo "la red de datos tiene salida al exterior"

if dc exec -T redis env -u REDISCLI_AUTH redis-cli ping 2>&1 | grep -q PONG; then
  fallo "Redis responde sin contraseña"
fi

echo "Despliegue correcto: /health por HTTPS; PostgreSQL y Redis sin puertos publicados."
