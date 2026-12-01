# AI technologies — Soluciones a todo

Sitio estático de AI technologies con portada, catálogo y una primera app interactiva. Se adapta a teléfonos, tabletas y computadoras y no requiere administrar un servidor propio.

AI technologies fue creado por Moisés con asistencia de ChatGPT en diseño y desarrollo.

## Archivos

- `index.html`: portada con presentación, características, beneficios, pasos de uso y botón hacia las apps.
- `apps.html`: portal enfocado en el catálogo de aplicaciones, categorías, búsqueda y fichas con información.
- `asistente.html`: primera app, interfaz conversacional con API propia y Gemma local opcional.
- `favicon.svg`: icono vectorial de la marca para la pestaña del navegador.
- `styles.css`: diseño adaptable, animaciones y estilos accesibles para ambas páginas.
- `app.js`: catálogo, búsqueda, filtros y ventanas de detalles interactivas.
- `assistant.css` y `assistant.js`: estilos, conexión de API propia e instalación/uso local de Gemma en el navegador.
- `profile.js`: pregunta el nombre al entrar por primera vez y lo guarda en localStorage y una cookie del navegador.

## Preparar el catálogo

Edita el arreglo `apps` al inicio de `app.js`. Cada app tiene `name`, `category`, `description`, `symbol`, `theme`, `platforms`, `status` y `downloadUrl`. Cuando tengas el enlace de descarga, colócalo en `downloadUrl`; el botón de descarga aparecerá automáticamente.

En Asistente IA puedes conectar una API propia desde **Configurar API** o instalar **Gemma 3 1B int4** para ejecutarla en el dispositivo. El modelo local no consume una cuota compartida ni envía las preguntas a un servicio de IA. Para instalarlo, descarga el archivo oficial `gemma3-1b-it-int4.litertlm` (aprox. 584 MB) desde Hugging Face, acepta allí las condiciones de Gemma y selecciona el archivo en la página. La web lo conserva en IndexedDB; **Desinstalar y borrar** elimina esa copia. Se requiere un navegador con WebGPU y espacio de almacenamiento suficiente. No se incluye ningún token de Hugging Face en el repositorio.

Para usar Gemini, abre **Configurar API**, pulsa **Preparar Gemini 2.5 Flash-Lite** y añade tu propia clave de Google AI Studio. La web usa el endpoint compatible con OpenAI de Gemini, limita la respuesta a 512 tokens y desactiva el razonamiento adicional en el modelo 2.5 para contener el consumo. El precio y los límites vigentes dependen del modelo y del proyecto de Google; la clave del visitante solo permanece en memoria mientras la pestaña está abierta.

También puedes pegar la URL de cualquier endpoint compatible con OpenAI Chat Completions, incluidos servicios locales como LM Studio u Ollama. La URL y el modelo se guardan en el navegador; la clave API solo permanece en memoria durante la sesión. Los servicios locales pueden requerir CORS y el navegador puede bloquear HTTP desde la web HTTPS. Nunca publiques una clave compartida en los archivos del sitio: cualquier persona podría copiarla y usar la cuota del proyecto.

La tienda solo enlaza a los archivos. Para publicar la web se puede usar alojamiento estático, por ejemplo GitHub Pages, Cloudflare Pages o Netlify. Eso no requiere administrar un servidor propio.

## Vista previa

Abre `index.html` para ver la presentación de AI technologies, entra a `apps.html` para explorar el catálogo y abre `asistente.html` para probar la interfaz visual de la primera app. Si más adelante quieres publicarlo, sube el contenido de esta carpeta a un servicio de alojamiento estático.
