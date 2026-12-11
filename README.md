# AI technologies — Soluciones a todo

Sitio web adaptable con portada, catálogo y asistente de IA. Se publica desde GitHub Pages; la IA compartida usa Cloudflare Pages. No requiere un servidor propio.

Creado por Moisés, con asistencia de ChatGPT en el diseño y desarrollo.

## Páginas

- `index.html`: portada, características y novedades.
- `apps.html`: catálogo con búsqueda, filtros, favoritos y fichas.
- `asistente.html`: conversación con IA, historial local y análisis de exportaciones TXT/ZIP.
- `privacidad.html`: proveedores, datos procesados y controles para borrar información local.

## Estructura

- `styles.css`, `assistant.css`, `enhancements.css`, `v2.css`, `v2-fixes.css` y `dark-theme.css`: estilos del sitio.
- `intro.css`, `intro.js`, `chat-intro.js` y `site-effects.js`: intros y efectos.
- `app.js`: catálogo y búsqueda.
- `assistant.js` y `profile.js`: asistente y preferencias del navegador.
- `functions/api/`: funciones Cloudflare para chat, Gemini Live y lectura web segura con Browser Run.
- `manifest.webmanifest` y `favicon.svg`: instalación web e icono.

## IA compartida

Configura `GEMINI_API_KEY` como secreto en Cloudflare Pages. La clave se usa en las funciones del servidor; nunca la incluyas en archivos públicos. Los otros proveedores se configuran desde el asistente.

### Investigación web con Browser Run

El asistente compartido puede invocar Browser Run para leer páginas públicas cuando la pregunta requiera información web. La función usa como máximo dos páginas por turno, limita el tiempo de carga y el texto que entrega a Gemini, y rechaza direcciones locales o privadas. No inicia sesión ni puede leer cuentas privadas.

Para habilitarlo en Cloudflare Pages, configura estas variables en **Settings → Variables and Secrets**:

- `CLOUDFLARE_ACCOUNT_ID`: ID de la cuenta Cloudflare (variable normal).
- `BROWSER_RUN_API_TOKEN`: secreto de un token personalizado con permiso mínimo **Browser Run Edit/Write** para esa cuenta.

No pongas el token en JavaScript, HTML, GitHub ni en la configuración pública. Si faltan estos valores, el asistente no ofrece la herramienta web. El uso está sujeto a la cuota diaria de Browser Run de la cuenta y puede responder con error 429 al agotarse.

## Desarrollo y publicación

Puedes abrir `index.html` para revisar las páginas. Para probar las funciones de Cloudflare, usa Wrangler. Publica los cambios en la rama conectada a GitHub Pages.

## Versión 0.2.8

El asistente compartido puede leer páginas públicas con Cloudflare Browser Run cuando Gemini lo solicita. La navegación está limitada a dos páginas rápidas por turno; el texto consultado vuelve a Gemini para redactar la respuesta. Se actualizó el aviso y la política de privacidad, y se añadieron límites para páginas privadas, tiempo de carga y frecuencia de navegación.

### Regla de versiones

Sube la tercera cifra en cada publicación. Al llegar a 10, aumenta la segunda y reinicia la tercera (0.2.9 → 0.3.0). Si la segunda llega a 10, aumenta la primera y reinicia las otras dos (0.9.9 → 1.0.0).
