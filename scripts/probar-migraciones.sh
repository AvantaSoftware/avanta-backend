#!/usr/bin/env bash
# En un PostgreSQL vacío: roles con administrador, un solo comando de migración y pruebas.
# Borra la base avanta_product: usar solo en un contenedor desechable.
# Uso: scripts/probar-migraciones.sh <contenedor-postgres> <puerto-publicado>
set -euo pipefail
export MSYS_NO_PATHCONV=1

contenedor="${1:?Indica el contenedor de PostgreSQL desechable}"
puerto="${2:?Indica el puerto publicado en 127.0.0.1}"
sql() { docker exec -i "$contenedor" psql -X -q -v ON_ERROR_STOP=1 -U postgres "$@"; }

sql -d postgres -c 'DROP DATABASE IF EXISTS avanta_product' -c 'CREATE DATABASE avanta_product'
sql -d avanta_product < product/000_roles.sql
sql -d avanta_product -c "ALTER ROLE product_migrator PASSWORD 'migrator-prueba'" \
                      -c "ALTER ROLE backend_app PASSWORD 'backend-local-only'"

export MIGRATION_DATABASE_URL="postgresql://product_migrator:migrator-prueba@127.0.0.1:$puerto/avanta_product"
bun run db:migrate
sql -d avanta_product < test/integration/product-schema.sql >/dev/null
bun run db:migrate
sql -d avanta_product -At <<'SQL'
DO $$
BEGIN
    IF (SELECT count(*) FROM drizzle.__drizzle_migrations) <> 3 THEN
        RAISE EXCEPTION 'Cada migración debe quedar registrada una sola vez';
    END IF;
    IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'producto' AND tableowner <> 'product_owner') THEN
        RAISE EXCEPTION 'Las tablas deben pertenecer a product_owner';
    END IF;
END
$$;
SQL
echo "Migraciones correctas."
