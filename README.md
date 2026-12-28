# Avanta Backend

Scaffolding inicial del backend con NestJS, TypeScript y arquitectura hexagonal por capacidad.

## Runtime y comandos

Bun es el runtime y gestor principal. Node.js puede ejecutar la salida compilada.

```sh
bun install
bun run build
bun run lint
bun test
bun run start:dev
```

Con Node.js, compila primero y ejecuta `npm run start:node`. Copia `.env.example` a `.env` y configura un secreto JWT propio antes de arrancar.

## Arquitectura

Cada capacidad mantiene dominio, aplicación e infraestructura. La aplicación define puertos identificados con `Symbol`; los módulos de capacidad son sus composition roots. El dominio no importa dependencias externas y ESLint comprueba esa frontera y prohíbe importaciones de infraestructura desde aplicación.

El módulo `accounts` expone `POST /accounts` para registrar cuentas. Valida nombre, correo y contraseña, normaliza el correo, guarda el hash Argon2id y devuelve la cuenta sin el hash junto con un JWT de 15 minutos. El correo debe ser único y las cuentas nuevas reciben el rol `CLIENT`.

## Datos y servicios

El repositorio de cuentas usa Drizzle sobre `producto.usuario` y `producto.rol`. La API conserva sus roles `CLIENT`, `SUPERVISOR` y `ADMIN`, con equivalencias en el catálogo del producto.

Redis está preparado como dependencia de caché, sin sesiones. La clave de ficha será `ficha:{id}:v{ultima_ejecucion}`; la política de expiración y el provider Redis quedan pendientes de decisión.

Docker Compose incluye PostgreSQL y Redis locales. Con `docker compose up --build`, PostgreSQL crea los roles y sus contraseñas locales al crear el volumen `product_data`, y el servicio `migraciones` aplica las pendientes antes de arrancar la aplicación. Si cambias `POSTGRES_APP_PASSWORD` antes de crear el volumen, actualiza `DATABASE_URL` y `DATABASE_URL_CONTAINER` con la misma contraseña, codificada para URL. En un volumen existente, la contraseña se cambia en PostgreSQL.

### Esquema de `avanta_product`

La base dedicada PostgreSQL 16 `avanta_product` se crea con migraciones de Drizzle. Antes de la primera, un administrador de la instancia crea los roles y luego asigna las contraseñas de `product_migrator` y `backend_app`, que no están en el repositorio.

```sh
psql -X -d avanta_product -f product/000_roles.sql
MIGRATION_DATABASE_URL=postgresql://product_migrator:<clave>@<host>:5432/avanta_product bun run db:migrate
```

`db:migrate` aplica como `product_owner`, en orden y una sola vez, las migraciones de `drizzle/`: esquema (14 tablas y 2 vistas), permisos y datos iniciales. Para cambiar el esquema, edita `src/compartido/db/schema/producto.ts` y ejecuta `bun run db:generate`; los permisos, vistas y datos se escriben en una migración `--custom`. No modifiques una migración ya aplicada.

Las migraciones necesitan la base sin el esquema `producto`. Una base creada con el instalador SQL anterior debe recrearse (si solo tiene datos de prueba). En local: `docker compose down -v` borra el volumen y sus datos.

Si la instalación ya tiene cuentas, pausa las escrituras y restaura una copia de `public.account` en la base dedicada antes de arrancar esta versión del backend. Con un administrador, ejecuta `psql -X -d avanta_product -f product/importar_cuentas.sql`. La importación conserva UUID, hash y fecha de registro, normaliza el correo y asigna `CLIENT` a `suscriptor`, `SUPERVISOR` a `analista` y `ADMIN` a `admin`. Si detecta conflictos de UUID o correo, revierte toda la operación. Las filas ya importadas se conservan en los reintentos.

Los datos iniciales usan las bandas provisionales de la [guía del frontend](https://avantasede.slack.com/files/U0CS5N5AZHQ/F0CTKJECKTQ/avanta_guia_frontend.md). El SMMLV de 2022 a 2025 viene del [Gestor Normativo de Función Pública](https://www1.funcionpublica.gov.co/web/eva/decretos_salariales). Para 2026, el [Decreto 0159 de 2026](https://www.cancilleria.gov.co/normograma/compilacion/docs/decreto_0159_2026.htm) mantuvo el valor fijado en el [Decreto 1469 de 2025](https://www.cancilleria.gov.co/normograma/compilacion/docs/decreto_1469_2025.htm).

## Operación

- `GET /health`: 200 si la base responde (`degradado` si falla Redis, que es solo caché) y 503 si la base no responde.
- `docker compose up --build --wait` exige `JWT_SECRET` y termina cuando los servicios están sanos.
- `bun run contrato`: regenera `contracts/producto-v1.yaml`; las pruebas fallan si quedó desactualizado.
- `bun run test/integration/permisos.integration.ts`: compara los permisos de `backend_app` con `ownership.yaml`. Usa `PRODUCT_TEST_DATABASE_URL`.
- `bash scripts/ensayar-restauracion.sh <contenedor-postgres> [admin]`: respalda `avanta_product`, la restaura en un contenedor desechable y compara filas y permisos. No cubre MinIO.
- `bun run scripts/verificar-red.ts`: comprueba TLS y credenciales de las API de datos y de IA. Usa `DATOS_URL`, `DATOS_TOKEN`, `IA_URL` e `IA_TOKEN`.

Despliegue en producción: [docs/despliegue.md](docs/despliegue.md). El HTTPS de la API lo maneja Caddy; la misma guía detalla qué tramos no cifra.

## Decisiones pendientes

- Reglas RN-01 a RN-06, roles, permisos y política de autorización.
- Parámetros de Argon2id y límites de rate limiting.
- Política de expiración de caché y registro del provider Redis.
- Formato de errores HTTP y contratos de DTO.
