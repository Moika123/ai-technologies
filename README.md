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
- `scheduled-worker/`: Worker independiente con Cron Trigger y D1 para ejecutar tareas programadas aunque la página esté cerrada.
- `manifest.webmanifest`, `service-worker.js` y `favicon.svg`: instalación web, caché local de recursos estáticos e icono.

## IA compartida

Configura `GEMINI_API_KEY` como secreto en Cloudflare Pages. La clave se usa en las funciones del servidor; nunca la incluyas en archivos públicos. Los otros proveedores se configuran desde el asistente.

### Investigación web con Browser Run

El asistente compartido puede invocar Browser Run para leer páginas públicas cuando la pregunta requiera información web. La función usa como máximo dos páginas por turno, limita el tiempo de carga y el texto que entrega a Gemini, y rechaza direcciones locales o privadas. No inicia sesión ni puede leer cuentas privadas.

Para habilitarlo en Cloudflare Pages, configura estas variables en **Settings → Variables and Secrets**:

- `CLOUDFLARE_ACCOUNT_ID`: ID de la cuenta Cloudflare (variable normal).
- `BROWSER_RUN_API_TOKEN`: secreto de un token personalizado con permiso mínimo **Browser Run Edit/Write** para esa cuenta.

No pongas el token en JavaScript, HTML, GitHub ni en la configuración pública. Si faltan estos valores, el asistente no ofrece la herramienta web. El uso está sujeto a la cuota diaria de Browser Run de la cuenta y puede responder con error 429 al agotarse.

### Conexión OAuth de Google

El cliente OAuth web está configurado en `assistant.js` con su ID público; los ID de cliente no son secretos. Nunca pongas el secreto del cliente en el navegador ni en GitHub. El origen autorizado es `https://moika123.github.io`. La pantalla de consentimiento usa `privacidad.html` y permanece en modo de pruebas, así que solo las cuentas agregadas como usuarios de prueba pueden conectarse. Habilita en Google Cloud las APIs que vayas a usar. Google puede exigir verificación para publicar permisos sensibles o restringidos.

## Desarrollo y publicación

Puedes abrir `index.html` para revisar las páginas. Para probar las funciones de Cloudflare, usa Wrangler. Publica los cambios en la rama conectada a GitHub Pages.

## Versión 0.3.9

Se despejó el área debajo del cuadro de mensaje. El estado del proveedor sigue visible en la barra superior; privacidad, tratamiento de datos, historial, aviso sobre respuestas de IA, reporte y créditos se agruparon en el panel «Información y privacidad» de la barra lateral.

## Versión 0.3.8

El botón único de Google ya usa el ID público del cliente web creado en Google Cloud, así que no depende de una variable de Cloudflare para habilitarse. El cliente está limitado al origen `https://moika123.github.io`, y el consentimiento OAuth sigue en modo de pruebas: solo las cuentas añadidas como usuarios de prueba podrán conectarse. Los tokens permanecen en memoria y se envían desde el navegador a las APIs de Google. La app solo expone acciones disponibles como búsquedas, borradores, tareas y eventos. Gmail Compose también permite enviar mensajes a nivel de permiso, aunque la interfaz actual no incluye una acción de envío. Los permisos sensibles o restringidos requieren revisión de Google antes de habilitar el acceso público.

## Versión 0.3.5

La interfaz del asistente se reorganiza para teléfonos: las acciones del encabezado se desplazan en una fila accesible, la ilustración ya no cubre el texto y el estado del proveedor se lee mejor junto al campo de mensaje. Se quitaron los acentos azules residuales de la portada, el catálogo y el asistente, manteniendo el tema oscuro y la paleta verde, crema y terracota.

## Versión 0.3.4

Se corrigió la distribución en tabletas: los encabezados de portada y catálogo ya no comprimen la navegación, y el asistente abre su historial en un panel lateral con controles cómodos. Los controles y enlaces del asistente ahora siguen la paleta cálida común. Se conserva el tema oscuro y el ajuste de movimiento reducido.

## Versión 0.3.2

La IA compartida puede programar tareas desde el chat: confirma el nombre, la descripción y la hora antes de guardar. «Programaciones» muestra solo las que creó la IA y permite borrarlas. Un Worker con Cron Trigger las procesa después. La función requiere configurar D1 y desplegar el Worker siguiendo los pasos de abajo. La privacidad explica qué se guarda y cuándo se envía la instrucción.

### Tareas programadas con Cloudflare

La función aparece en «Programar para después». Para activarla, configura la misma base D1 `ai-technologies-reminders` como binding `REMINDERS_DB` en el proyecto Cloudflare Pages y en el Worker. Pages necesita el binding para crear, listar y borrar tareas; el Worker lo usa para consultar las tareas vencidas.

1. Instala Wrangler e inicia sesión en Cloudflare (`npx wrangler login`).
2. Crea la base: `npx wrangler d1 create ai-technologies-reminders`. Copia el ID que devuelve al campo `database_id` de `scheduled-worker/wrangler.toml`.
3. Crea las tablas: `npx wrangler d1 execute ai-technologies-reminders --remote --file=scheduled-worker/schema.sql`. Si la base ya existía, aplica una vez los campos nuevos antes de publicar la API: `npx wrangler d1 execute ai-technologies-reminders --remote --file=scheduled-worker/migrations/0002_ai_task_metadata.sql`.
4. En Cloudflare Pages → Settings → Functions → D1 database bindings, añade `REMINDERS_DB` y selecciónala.
5. Configura la clave de Gemini como secreto del Worker: `npx wrangler secret put GEMINI_API_KEY`.
6. Publica el Worker desde esa carpeta: `npx wrangler deploy`.

Cada navegador puede tener hasta cinco tareas activas a la vez; al completar o eliminar una, queda libre un espacio. No hay un límite diario agregado por el sitio. Gemini conserva las cuotas y límites propios de la cuenta. El Cron Trigger revisa tareas cada minuto y procesa hasta cinco vencidas por revisión; si llegan más, las siguientes se procesan en revisiones posteriores. Gemini puede tardar o alcanzar su propia cuota; hay hasta tres intentos. Los resultados se guardan durante 30 días. La persona ve el resultado al volver a «Programar para después»; no se envía una notificación push si el sitio está cerrado. Para permitir que cada visitante cree tareas, el binding `REMINDERS_DB` debe estar conectado en Pages y el Worker debe estar publicado. La instrucción se transmite a Cloudflare y, al ejecutarse, a Google Gemini; la revisión de cinco vencidas por minuto es una velocidad de procesamiento, no un límite diario.

### Regla de versiones

Sube la tercera cifra en cada publicación. Al llegar a 10, aumenta la segunda y reinicia la tercera (0.3.1 → 0.3.2). Si la segunda llega a 10, aumenta la primera y reinicia las otras dos (0.9.9 → 1.0.0).
