# AI technologies — Soluciones a todo

Sitio estático de AI technologies dividido en dos páginas. `index.html` presenta la marca, sus características y el recorrido de uso; `apps.html` es un portal dedicado al catálogo y a las fichas interactivas de cada app. Ambas páginas se adaptan a teléfonos, tabletas y computadoras. El sitio no necesita un servidor propio ni una base de datos para funcionar.

AI technologies fue creado por Moisés con asistencia de ChatGPT en diseño y desarrollo.

## Archivos

- `index.html`: portada con presentación, características, beneficios, pasos de uso y botón hacia las apps.
- `apps.html`: portal enfocado en el catálogo de aplicaciones, categorías, búsqueda y fichas con información.
- `asistente.html`: primera app, un prototipo visual de asistente conversacional sin IA conectada.
- `favicon.svg`: icono vectorial de la marca para la pestaña del navegador.
- `styles.css`: diseño adaptable, animaciones y estilos accesibles para ambas páginas.
- `app.js`: catálogo, búsqueda, filtros y ventanas de detalles interactivas.
- `assistant.css` y `assistant.js`: estilos y controles locales del prototipo Asistente IA.

## Preparar el catálogo

Edita el arreglo `apps` al inicio de `app.js`. Cada app tiene `name`, `category`, `description`, `symbol`, `theme`, `platforms`, `status` y `downloadUrl`. Cuando tengas el enlace de descarga, colócalo en `downloadUrl`; el botón de descarga aparecerá automáticamente.

La primera app, Asistente IA, enlaza a `asistente.html`. Sus controles permiten recorrer la interfaz y mostrar mensajes de demostración en la página; no consulta ni envía mensajes a un modelo. Cuando se elija el proveedor, la conexión podrá añadirse por separado.

La tienda solo enlaza a los archivos. Para publicar la web se puede usar alojamiento estático, por ejemplo GitHub Pages, Cloudflare Pages o Netlify. Eso no requiere administrar un servidor propio.

## Vista previa

Abre `index.html` para ver la presentación de AI technologies, entra a `apps.html` para explorar el catálogo y abre `asistente.html` para probar la interfaz visual de la primera app. Si más adelante quieres publicarlo, sube el contenido de esta carpeta a un servicio de alojamiento estático.
