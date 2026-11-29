# AI technologies — Soluciones a todo

Base de una tienda virtual estática para presentar aplicaciones y soluciones digitales. La portada da la bienvenida y su botón lleva directamente al catálogo principal. La interfaz es adaptable a teléfonos, tabletas y computadoras, y no necesita un servidor propio ni una base de datos para funcionar.

## Archivos

- `index.html`: estructura y contenido de la página.
- `styles.css`: diseño adaptable, animaciones y estilos accesibles.
- `app.js`: catálogo, búsqueda, filtros y detalles de cada app.

## Preparar el catálogo

Edita el arreglo `apps` al inicio de `app.js`. Cada app tiene `name`, `category`, `description`, `symbol`, `theme`, `platforms`, `status` y `downloadUrl`. Cuando tengas el enlace de descarga, colócalo en `downloadUrl`; el botón de descarga aparecerá automáticamente.

La tienda solo enlaza a los archivos. Para publicar la web se puede usar alojamiento estático, por ejemplo GitHub Pages, Cloudflare Pages o Netlify. Eso no requiere administrar un servidor propio.

## Vista previa

Abre `index.html` directamente en un navegador. Si más adelante quieres publicarla, sube el contenido de esta carpeta a un servicio de alojamiento estático.
