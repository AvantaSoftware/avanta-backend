\set ON_ERROR_STOP on

BEGIN;

DO $preflight$
BEGIN
    IF current_database() <> 'avanta_product' THEN
        RAISE EXCEPTION 'La importación debe ejecutarse en avanta_product';
    END IF;
    IF to_regclass('public.account') IS NULL THEN
        RAISE EXCEPTION 'Falta la copia de public.account en avanta_product';
    END IF;
END
$preflight$;

LOCK TABLE public.account IN SHARE MODE;
LOCK TABLE producto.usuario IN SHARE ROW EXCLUSIVE MODE;

DO $importacion$
BEGIN
    IF EXISTS (
        SELECT lower(email) FROM public.account
        GROUP BY lower(email) HAVING count(*) > 1
    ) THEN
        RAISE EXCEPTION 'La tabla de origen tiene correos en conflicto al normalizar a minúsculas';
    END IF;

    IF EXISTS (
        SELECT
        FROM public.account AS origen
        JOIN producto.usuario AS destino
          ON destino.id = origen.id OR destino.email = lower(origen.email)
        WHERE destino.id <> origen.id OR destino.email <> lower(origen.email)
    ) THEN
        RAISE EXCEPTION 'Hay conflicto de UUID o correo con una cuenta del producto';
    END IF;

    IF EXISTS (
        SELECT
        FROM public.account AS origen
        LEFT JOIN producto.rol AS rol_destino ON rol_destino.codigo = CASE origen.role
            WHEN 'CLIENT' THEN 'suscriptor'
            WHEN 'SUPERVISOR' THEN 'analista'
            WHEN 'ADMIN' THEN 'admin'
        END
        WHERE rol_destino.id IS NULL
    ) THEN
        RAISE EXCEPTION 'Alguna cuenta no tiene un rol equivalente en el catálogo del producto';
    END IF;
END
$importacion$;

INSERT INTO producto.usuario (
    id, rol_id, email, nombre, password_hash, creado_en, actualizado_en
)
SELECT origen.id, rol_destino.id, lower(origen.email), origen.name,
    origen.password_hash, origen.created_at, origen.created_at
FROM public.account AS origen
JOIN producto.rol AS rol_destino ON rol_destino.codigo = CASE origen.role
    WHEN 'CLIENT' THEN 'suscriptor'
    WHEN 'SUPERVISOR' THEN 'analista'
    WHEN 'ADMIN' THEN 'admin'
END
ON CONFLICT (id) DO NOTHING;

COMMIT;
