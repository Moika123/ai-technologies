# AI technologies — Soluciones a todo

Sitio web estático y adaptable con portada, catálogo de aplicaciones y asistente de IA. El sitio se publica con GitHub Pages; la IA compartida usa funciones de Cloudflare Pages. No hace falta administrar un servidor propio.

Creado por Moisés, con asistencia de ChatGPT en el diseño y desarrollo.

## Páginas

- `index.html` — portada, características y accesos principales.
- `apps.html` — catálogo con búsqueda, categorías, favoritos y fichas.
- `asistente.html` — chat, selección de proveedor, conversaciones guardadas y análisis de exportaciones TXT/ZIP de WhatsApp.
- `privacidad.html` — información sobre el procesamiento de datos, proveedores externos y almacenamiento local.

## Estructura principal

- `styles.css`, `assistant.css`, `enhancements.css`, `v2.css`, `v2-fixes.css` — estilos compartidos, de la app y ajustes adaptables.
- `intro.css`, `intro.js`, `chat-intro.js`, `site-effects.js` — intros y efectos visuales.
- `app.js` — catálogo, búsqueda, filtros y fichas de apps.
- `assistant.js`, `profile.js` — funciones del asistente y preferencias locales.
- `functions/api/chat.js` — endpoint de chat compartido.
- `functions/api/live-token.js` — emisión del token temporal para Gemini Live.
- `manifest.webmanifest`, `favicon.svg` — instalación como app web e icono.

## IA compartida

En Cloudflare Pages, configura `GEMINI_API_KEY` como secreto del entorno. La clave se utiliza desde las funciones del servidor y no debe colocarse en HTML, CSS o JavaScript público. Los demás proveedores pueden configurarse desde la interfaz del asistente.

## Desarrollo y publicación

Abre `index.html` para revisar las páginas estáticas. Para probar las funciones de Cloudflare, usa el entorno local de Pages con Wrangler. Publica los cambios en la rama conectada a GitHub Pages/Cloudflare Pages según la configuración del proyecto.

## Versión actual: 0.0.9

Esta entrega unifica las cuatro páginas con una paleta oscura cálida, reduce acentos azules y violetas, mejora el contraste y armoniza tarjetas, formularios, navegación y fondos. El tema respeta el movimiento reducido y conserva controles táctiles cómodos.

### Regla de versiones

Cada publicación sube la última cifra: 0.0.1, 0.0.2, 0.0.3 y así sucesivamente. Al llegar a 10, se aumenta la cifra intermedia y la última vuelve a 0 (por ejemplo, 0.0.9 → 0.1.0). Cuando la cifra intermedia llegue a 10, se aumenta la primera cifra y las demás vuelven a 0 (por ejemplo, 0.9.9 → 1.0.0).












\n
