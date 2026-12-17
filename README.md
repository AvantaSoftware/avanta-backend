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

Con Node.js, compila primero y ejecuta `npm run start:node`. Copia `.env.example` a `.env` y configura una URL PostgreSQL válida antes de arrancar.

## Arquitectura

Cada capacidad mantiene dominio, aplicación e infraestructura. La aplicación define puertos identificados con `Symbol`; los módulos de capacidad son sus composition roots. El dominio no importa dependencias externas y ESLint comprueba esa frontera y prohíbe importaciones de infraestructura desde aplicación.

Los controladores no exponen rutas de negocio. Los casos de uso, modelos, DTO y adaptadores Drizzle/JWT/Argon2 permanecen pendientes de contratos aprobados. Los adaptadores en memoria no se registran en runtime.

## Datos y servicios

No se incluyen tablas ni migraciones: deben esperar al modelo aprobado. NestJS solo deberá escribir en `usuario`, `contrato_seguido` y `solicitud_analisis`; las tablas del pipeline son de solo lectura. El rol de conexión de NestJS debe recibir permisos limitados por separado del rol de ingesta.

Redis está preparado como dependencia de caché, sin sesiones. La clave de ficha será `ficha:{id}:v{ultima_ejecucion}`; la política de expiración y el provider Redis quedan pendientes de decisión.

Docker Compose incluye PostgreSQL y Redis locales. El usuario bootstrap de PostgreSQL es exclusivamente para desarrollo local; `DATABASE_URL_CONTAINER` debe apuntar al rol de aplicación con permisos mínimos, creado conforme al modelo aprobado.

## Decisiones pendientes

- Modelo de datos, entidades, invariantes y reglas RN-01 a RN-06.
- Claims, algoritmo, expiración y transporte de JWT; roles, permisos y política de autorización.
- Parámetros de Argon2id y límites de rate limiting.
- Política de expiración de caché y registro del provider Redis.
- Formato de errores HTTP y contratos de DTO.