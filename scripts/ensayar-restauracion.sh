#!/usr/bin/env bash
# Respalda avanta_product de un contenedor, la restaura en otro desechable y compara
# filas y permisos (US-015-ST01). No modifica el origen.
# Uso: scripts/ensayar-restauracion.sh <contenedor-postgres> [usuario-administrador]
set -euo pipefail
export MSYS_NO_PATHCONV=1

origen="${1:?Indica el contenedor de PostgreSQL de origen}"
admin="${2:-postgres}"
destino="avanta-restauracion-$$"
trabajo="$(mktemp -d)"
trap 'docker rm -f "$destino" >/dev/null 2>&1 || true; rm -rf "$trabajo"' EXIT

resumen() {
  docker exec -i "$1" psql -X -At -v ON_ERROR_STOP=1 -U "$2" -d avanta_product <<'SQL'
SELECT 'filas ' || table_name || ' ' ||
       (xpath('/row/c/text()',
              query_to_xml(format('SELECT count(*) AS c FROM producto.%I', table_name), false, true, '')))[1]::text
  FROM information_schema.tables
 WHERE table_schema = 'producto' AND table_type = 'BASE TABLE'
 ORDER BY table_name;
SELECT 'permiso ' || grantee || ' ' || table_name || ' ' || privilege_type
  FROM information_schema.role_table_grants
 WHERE table_schema = 'producto'
 ORDER BY grantee, table_name, privilege_type;
SELECT 'base ' || coalesce(array_to_string(datacl, ','), 'sin restricciones')
  FROM pg_database WHERE datname = 'avanta_product';
SQL
}

# Los roles incluyen hashes de contraseñas: el archivo vive solo en el directorio temporal.
umask 077
docker exec "$origen" pg_dumpall -U "$admin" --roles-only > "$trabajo/roles.sql"
docker exec "$origen" pg_dump -U "$admin" --format=custom --create avanta_product > "$trabajo/base.dump"
resumen "$origen" "$admin" > "$trabajo/antes.txt"

imagen="$(docker inspect --format '{{.Config.Image}}' "$origen")"
docker run -d --name "$destino" -e POSTGRES_PASSWORD="restauracion-$RANDOM$RANDOM" "$imagen" >/dev/null
for _ in $(seq 1 60); do
  docker exec "$destino" pg_isready -q -h 127.0.0.1 -U postgres && break
  sleep 1
done

# Sin ON_ERROR_STOP: el rol administrador ya existe en el destino.
docker exec -i "$destino" psql -X -q -U postgres -d postgres < "$trabajo/roles.sql" >/dev/null 2>&1
docker exec -i "$destino" pg_restore -U postgres -d postgres --create --exit-on-error < "$trabajo/base.dump"
resumen "$destino" postgres > "$trabajo/despues.txt"

if diff -u "$trabajo/antes.txt" "$trabajo/despues.txt"; then
  echo "Restauración correcta: $(grep -c '^filas ' "$trabajo/antes.txt") tablas y sus permisos coinciden."
  grep '^filas ' "$trabajo/antes.txt"
else
  echo "La base restaurada difiere del origen." >&2
  exit 1
fi
