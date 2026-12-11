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
- `functions/api/`: funciones Cloudflare para chat y Gemini Live.
- `manifest.webmanifest` y `favicon.svg`: instalación web e icono.

## IA compartida

Configura `GEMINI_API_KEY` como secreto en Cloudflare Pages. La clave se usa en las funciones del servidor; nunca la incluyas en archivos públicos. Los otros proveedores se configuran desde el asistente.

## Desarrollo y publicación

Puedes abrir `index.html` para revisar las páginas. Para probar las funciones de Cloudflare, usa Wrangler. Publica los cambios en la rama conectada a GitHub Pages.

## Versión 0.1.8

El asistente puede invocar herramientas de Google para búsquedas y consultas, crear borradores en Gmail, tareas y eventos de Calendar. Las acciones usan permisos OAuth; bajo riesgo confirma eventos y nunca envía correos. Requiere ID OAuth y APIs habilitadas en Google Cloud.

### Regla de versiones

Sube la última cifra en cada publicación. Al llegar a 10, aumenta la cifra intermedia y reinicia la última (0.0.9 → 0.0.10 → 0.1.0). Al llegar a 10 en la cifra intermedia, aumenta la primera y reinicia las demás (0.9.0 → 0.10.0 → 1.0.0).
