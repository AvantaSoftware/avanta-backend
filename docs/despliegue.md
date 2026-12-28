# Despliegue en una VM (SCRUM-30)

`compose.prod.yml` levanta Caddy (HTTPS), la aplicación, las migraciones, PostgreSQL y Redis. Solo Caddy publica puertos (80 y 443).

## Preparar la VM (una vez)

1. Ubuntu con 2 GB de RAM e IP estática. Añade 2 GB de swap: la imagen se compila en la VM.
2. Instala Docker con el plugin Compose y añade el usuario de despliegue al grupo `docker` (equivale a administrador).
3. Firewall de Lightsail: 80 y 443 abiertos; 22 abierto con acceso solo por llave, porque GitHub Actions se conecta desde IP variables.
4. Cloudflare: registro `A` de `api.<dominio>` a la IP estática, en modo **solo DNS** (nube gris) para que Caddy obtenga el certificado.
5. Copia `produccion.env.example` como `~/avanta/produccion.env`, complétalo y ejecuta `chmod 600`.

Las contraseñas de PostgreSQL se fijan al crear el volumen. Cambiarlas después exige `ALTER ROLE` en la base, además de editar el archivo.

## Configurar GitHub (una vez)

Crea una llave SSH **exclusiva para el despliegue** (no la personal) y añade su parte pública a `~/.ssh/authorized_keys` de la VM.

| Tipo | Nombre | Valor |
|---|---|---|
| Secreto del entorno `produccion` | `DEPLOY_HOST` | IP estática |
| Secreto del entorno `produccion` | `DEPLOY_USER` | usuario de la VM |
| Secreto del entorno `produccion` | `DEPLOY_SSH_KEY` | llave privada de despliegue |
| Secreto del entorno `produccion` | `DEPLOY_KNOWN_HOSTS` | salida de `ssh-keyscan <IP>`, verificada contra la huella de la VM |
| Variable del repositorio | `API_DOMINIO` | `api.<dominio>` |
| Variable del repositorio | `DEPLOY_ENABLED` | `true`, al final |

Con `DEPLOY_ENABLED=true`, cada push a `main` que pase las pruebas se despliega solo y termina comprobando `/health` por HTTPS.

## Lo que no cubre

- No hay vuelta atrás automática. Para volver, revierte el commit en `main`; las migraciones ya aplicadas no se deshacen.
- No hay respaldo programado de la base.
- Cada despliegue interrumpe el servicio unos segundos.
