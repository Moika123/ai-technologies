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

## Versión 0.2.7

El primer envío a la IA compartida ahora muestra un aviso con opciones para aceptar o cancelar; el permiso se puede retirar desde Ajustes. El aviso conserva el texto y los archivos al cancelarlo. Se eliminan las solicitudes de tipografía externa, se mejora la lectura de notas pequeñas en móvil y «Reducir movimiento» se respeta de forma consistente en todas las páginas.

### Regla de versiones

Sube la tercera cifra en cada publicación. Al llegar a 10, aumenta la segunda y reinicia la tercera (0.2.9 → 0.3.0). Si la segunda llega a 10, aumenta la primera y reinicia las otras dos (0.9.9 → 1.0.0).
