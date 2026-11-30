# AI technologies — Soluciones a todo

Sitio estático de AI technologies dividido en dos páginas: `index.html` presenta la marca y enlaza al catálogo de `apps.html`. La tienda es adaptable a teléfonos, tabletas y computadoras, y no necesita un servidor propio ni una base de datos para funcionar.

## Archivos

- `index.html`: portada de bienvenida, animaciones y botón hacia la tienda.
- `apps.html`: catálogo de aplicaciones, categorías, búsqueda y fichas con información.
- `styles.css`: diseño adaptable, animaciones y estilos accesibles para ambas páginas.
- `app.js`: catálogo, búsqueda, filtros y ventanas de detalles interactivas.

## Preparar el catálogo

Edita el arreglo `apps` al inicio de `app.js`. Cada app tiene `name`, `category`, `description`, `symbol`, `theme`, `platforms`, `status` y `downloadUrl`. Cuando tengas el enlace de descarga, colócalo en `downloadUrl`; el botón de descarga aparecerá automáticamente.

La tienda solo enlaza a los archivos. Para publicar la web se puede usar alojamiento estático, por ejemplo GitHub Pages, Cloudflare Pages o Netlify. Eso no requiere administrar un servidor propio.

## Vista previa

Abre `index.html` para ver la bienvenida y usa «Entrar al sitio principal» para abrir `apps.html`. También puedes abrir `apps.html` directamente para ir al catálogo. Si más adelante quieres publicarlo, sube el contenido de esta carpeta a un servicio de alojamiento estático.

Creado por Moises este repositorio y la página web
(algunas partes estan hechas gracias a la ia Chatgpt Luna en codex)
