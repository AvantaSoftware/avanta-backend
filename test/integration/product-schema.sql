\set ON_ERROR_STOP on

BEGIN;

DO $$
DECLARE
    table_count integer;
    evidence_table text;
BEGIN
    SELECT count(*) INTO table_count
    FROM pg_tables WHERE schemaname = 'producto';
    IF table_count <> 14 THEN
        RAISE EXCEPTION 'Se esperaban 14 tablas de producto, se encontraron %', table_count;
    END IF;

    FOREACH evidence_table IN ARRAY ARRAY['producto.ficha_emitida', 'producto.alerta_emitida']
    LOOP
        IF NOT has_table_privilege('backend_app', evidence_table, 'SELECT')
           OR NOT has_table_privilege('backend_app', evidence_table, 'INSERT')
           OR has_table_privilege('backend_app', evidence_table, 'UPDATE,DELETE,TRUNCATE')
           OR has_any_column_privilege('backend_app', evidence_table, 'UPDATE') THEN
            RAISE EXCEPTION 'Permisos incorrectos de backend_app en %', evidence_table;
        END IF;
    END LOOP;

    IF has_schema_privilege('backend_app', 'producto', 'CREATE')
       OR has_table_privilege('backend_app', 'producto.rol', 'INSERT,UPDATE,DELETE,TRUNCATE')
       OR NOT has_table_privilege('backend_app', 'producto.usuario', 'INSERT')
       OR NOT has_table_privilege('backend_app', 'producto.salario_minimo', 'SELECT')
       OR pg_has_role('backend_app', 'product_owner', 'MEMBER')
       OR NOT pg_has_role('product_migrator', 'product_owner', 'SET')
       OR pg_has_role('product_migrator', 'product_owner', 'USAGE') THEN
        RAISE EXCEPTION 'Permisos incorrectos de los roles de producto';
    END IF;

    IF (SELECT count(*) FROM producto.regla_alerta) <> 6
       OR (SELECT count(*) FROM producto.salario_minimo) <> 5
       OR (SELECT valor FROM producto.salario_minimo WHERE anio = 2026) IS DISTINCT FROM 1750905.00
       OR (SELECT count(*) FROM producto.banda_riesgo) <> 3 THEN
        RAISE EXCEPTION 'Faltan datos iniciales de producto';
    END IF;
END
$$;

SET LOCAL ROLE backend_app;

INSERT INTO producto.usuario (id, rol_id, email, nombre, password_hash)
SELECT '00000000-0000-4000-8000-000000000076', id, 'fixture@example.invalid', 'Fixture', 'fixture'
FROM producto.rol WHERE codigo = 'suscriptor';

INSERT INTO producto.ficha_emitida (
    id, usuario_id, contrato_id, version_publicacion, version_reglas_id,
    probabilidad, contenido, contenido_sha256
)
SELECT '10000000-0000-4000-8000-000000000076', '00000000-0000-4000-8000-000000000076',
    'fixture-1', 1, id, 0.6000, '{}'::jsonb, repeat('a', 64)
FROM producto.version_reglas WHERE nombre = '2026.1-provisional';

INSERT INTO producto.alerta_emitida (ficha_id, regla_codigo, estado)
VALUES ('10000000-0000-4000-8000-000000000076', 'RN-04', 'no_calculable');

DO $$
BEGIN
    IF (SELECT banda FROM producto.v_ficha_emitida WHERE contrato_id = 'fixture-1')
        IS DISTINCT FROM 'alto' THEN
        RAISE EXCEPTION 'La vista debe clasificar la probabilidad 0.6000 en la banda alta';
    END IF;

    BEGIN
        DELETE FROM producto.alerta_emitida WHERE ficha_id = '10000000-0000-4000-8000-000000000076';
        RAISE EXCEPTION 'backend_app pudo borrar evidencia';
    EXCEPTION WHEN insufficient_privilege THEN
        NULL;
    END;

    BEGIN
        UPDATE producto.ficha_emitida SET probabilidad = 0.1 WHERE contrato_id = 'fixture-1';
        RAISE EXCEPTION 'backend_app pudo modificar evidencia';
    EXCEPTION WHEN insufficient_privilege THEN
        NULL;
    END;
END
$$;

ROLLBACK;
