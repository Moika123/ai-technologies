# Cloudflare

## Pages

Conecta el repositorio y la rama principal. El directorio de salida es la raíz
del proyecto. Las funciones están en `functions/api/`.

Configura `GEMINI_API_KEY` como secreto para la IA compartida. Para Live,
el mismo secreto se usa desde el endpoint correspondiente.

Para el perfil básico de Google configura `GOOGLE_OAUTH_CLIENT_ID` y el
binding D1 `REMINDERS_DB`. El origen autorizado debe coincidir con la URL
HTTPS de Pages. Las funciones OAuth adicionales usan
`GOOGLE_OAUTH_CLIENT_SECRET` y `GOOGLE_TOKEN_ENCRYPTION_KEY` cuando se habilitan.

Browser Run requiere `CLOUDFLARE_ACCOUNT_ID` y el secreto
`BROWSER_RUN_API_TOKEN` con los permisos necesarios. No publiques secretos.

## Worker programado

En `scheduled-worker/wrangler.toml`, sustituye el identificador de ejemplo
por el ID de tu base D1 y configura el binding del mismo nombre que Pages.
Aplica las migraciones y configura `GEMINI_API_KEY` como secreto del Worker.
El cron definido ejecuta la revisión de tareas cada minuto.

Las pruebas locales no verifican credenciales ni despliegues reales.
