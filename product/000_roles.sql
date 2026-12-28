-- Lo ejecuta un administrador una vez, antes de la primera migración. No fija contraseñas.
\set ON_ERROR_STOP on
BEGIN;

DO $bootstrap$
BEGIN
    IF current_database() <> 'avanta_product' THEN
        RAISE EXCEPTION 'Ejecuta esta instalación en avanta_product';
    END IF;

    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'product_owner') THEN
        CREATE ROLE product_owner NOLOGIN;
    END IF;
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'product_migrator') THEN
        CREATE ROLE product_migrator LOGIN NOINHERIT;
    END IF;
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'backend_app') THEN
        CREATE ROLE backend_app LOGIN NOINHERIT;
    END IF;

    IF EXISTS (
        SELECT FROM pg_catalog.pg_roles
        WHERE rolname IN ('product_owner', 'product_migrator', 'backend_app')
          AND (rolsuper OR rolcreaterole OR rolcreatedb OR rolreplication OR rolbypassrls
               OR rolcanlogin <> (rolname <> 'product_owner'))
    ) OR EXISTS (
        SELECT
        FROM pg_catalog.pg_auth_members
        WHERE member IN ('backend_app'::regrole, 'product_owner'::regrole)
           OR (member = 'product_migrator'::regrole AND roleid <> 'product_owner'::regrole)
    ) THEN
        RAISE EXCEPTION 'Los roles existentes de avanta_product tienen atributos o membresías incompatibles';
    END IF;
END
$bootstrap$;

REVOKE CONNECT, TEMPORARY ON DATABASE avanta_product FROM PUBLIC;
GRANT CONNECT ON DATABASE avanta_product TO product_migrator, backend_app;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;

GRANT product_owner TO product_migrator WITH ADMIN FALSE;
GRANT product_owner TO product_migrator WITH INHERIT FALSE;
GRANT product_owner TO product_migrator WITH SET TRUE;
-- Drizzle crea los esquemas como product_owner, que no puede iniciar sesión.
GRANT CREATE ON DATABASE avanta_product TO product_owner;

COMMIT;
