# AI technologies — Soluciones a todo

Sitio estático de AI technologies con portada, catálogo y una primera app interactiva. Se adapta a teléfonos, tabletas y computadoras y no requiere administrar un servidor propio.

AI technologies fue creado por Moisés con asistencia de ChatGPT en diseño y desarrollo.

## Archivos

- `index.html`: portada con presentación, características, beneficios, pasos de uso y botón hacia las apps.
- `apps.html`: portal enfocado en el catálogo de aplicaciones, categorías, búsqueda y fichas con información.
- `asistente.html`: primera app, interfaz conversacional con API propia y Gemma local opcional.
- `favicon.svg`: icono vectorial de la marca para la pestaña del navegador.
- `styles.css`: diseño adaptable, animaciones y estilos accesibles para ambas páginas.
- `enhancements.css` y `site-effects.js`: detalles visuales compartidos, movimiento adaptable y efectos interactivos ligeros.
- `v2.css`: rediseño 2.0 adaptable para portada, catálogo y asistente.
- `app.js`: catálogo, búsqueda, filtros y ventanas de detalles interactivas.
- `assistant.css` y `assistant.js`: estilos, conexión de API propia e instalación/uso local de Gemma en el navegador.
- `functions/api/chat.js`: función de Cloudflare Pages para la IA compartida; la clave de Gemini se lee como secreto del entorno y no se envía al navegador.
- `functions/api/live-token.js`: crea un token efímero y de un solo uso para iniciar Gemini Live sin exponer la clave compartida.
- `profile.js`: pregunta el nombre al entrar por primera vez y lo guarda en localStorage y una cookie del navegador.

## Versión 1.4

La experiencia incluye accesos rápidos desde la portada, favoritos de apps guardados en el navegador, una lista de tareas local y detalles visuales y animaciones refinados en todas las páginas.

## Versión 1.4.1

Se restauró la apertura de las fichas al tocar cualquier parte de una tarjeta del catálogo. Las introducciones de la portada y del asistente se redujeron a 3 segundos, con una salida más rápida y nuevos efectos sutiles en las tarjetas, navegación, botones y herramientas.

## Versión 1.4.2

Se corrigieron mejoras de la antigua página de utilidades: fechas de recordatorios, reinicio del temporizador y limpieza de tareas completadas.

## Versión 1.5

La portada ahora busca apps directamente en el catálogo. Se añadió el avance de lectura de la portada y se mejoraron los mensajes de búsqueda sin resultados, favoritos vacíos y resultados individuales.

## Versión 1.5.1

Se aseguró que los elementos decorativos de la tarjeta de búsqueda no bloqueen los clics o toques en el campo de búsqueda.

## Versión 1.5.2

Se añadieron conteos dinámicos a los filtros del catálogo, se corrigieron dos enlaces y textos incoherentes de la portada, y se mejoraron las animaciones escalonadas de las secciones y herramientas.

## Versión 1.6

Se añadió inicialmente un buscador independiente de chats; después, la función se integró en Asistente IA para preguntar directamente sobre exportaciones TXT o ZIP de WhatsApp.

## Versión 1.7

Se simplificó el catálogo para las apps disponibles, se añadió búsqueda tolerante a errores tipográficos simples y controles para limpiar búsqueda y favoritos. Se actualizaron las novedades de la portada y se reforzaron los accesos de navegación.

## Versión 1.8

Se añadieron perfiles de presentación basados en ancho de pantalla, tipo de puntero y preferencia de movimiento. Se reforzó el ajuste a áreas seguras, pantallas táctiles, orientación horizontal, formularios, catálogos y diálogos para reducir desbordamientos.

## Versión 1.9

Se añadió un control de pantalla completa y una opción de instalación como app web en navegadores compatibles. En iPhone y iPad, la interfaz explica cómo añadir el sitio a la pantalla de inicio para abrirlo como app. Se sincronizó la barra de avance con las intros de tres segundos y se pulieron sus entradas y salidas, con una identidad visual distinta para la portada y el asistente.

## Versión 2.0

Renovación completa de la experiencia: portada y catálogo con un diseño claro, nuevas tarjetas y jerarquía visual; catálogo adaptado para presentar la app disponible; asistente oscuro con tipografía legible, sugerencias más cómodas y controles reorganizados; navegación y diseño adaptable en todos los tamaños; animaciones de aparición gestionadas desde un único efecto compartido; y accesos directos al asistente y al catálogo desde la app instalada. Se mantienen las conexiones de IA, el historial local, los adjuntos y el análisis de exportaciones de WhatsApp TXT y ZIP.

## Versión 2.0.1 — Correcciones

Se unificó el fondo oscuro de las páginas públicas y el asistente, eliminando superficies claras que desentonaban con el sitio. Se ajustaron colores de texto, controles, tarjetas y ventanas; se mantuvo la ficha destacada del catálogo y se corrigieron detalles de adaptación móvil. La pantalla completa, la instalación y los accesos directos siguen disponibles.

## Versión 2.0.2 — Corrección de errores

La IA compartida queda como opción inicial si no hay otra elección guardada y se recupera un modelo disponible cuando el anterior ya no aparece. El selector muestra el estado de carga y permite reintentar. Se corrigió el formato REST del token Live y el mensaje WebSocket para que Gemini reciba la configuración de audio en `generationConfig.responseModalities`. También se manejan los errores al salir de pantalla completa o abrir la instalación para mostrar una indicación en pantalla. Esta versión solo incluye correcciones.

## Versión 2.0.3 — Estabilidad

Se limitó la descompresión de ZIP para evitar bloqueos por archivos demasiado grandes, se valida el tamaño total de adjuntos antes de procesarlos y se aplica el mismo máximo de archivos desde ambas entradas. Los archivos permanecen adjuntos si la IA compartida no está lista o se eligió otra conexión. Al cambiar o borrar conversaciones, se cancela la respuesta anterior y se limpia el contexto local para que no se mezcle con otro chat. También se corrigieron el título al abrir conversaciones guardadas, el guardado de respuestas pendientes, el acceso a las instrucciones de instalación en navegadores sin prompt y el cierre repetido de las intros. Esta versión solo incluye correcciones.

## Versión 2.0.4 — Correcciones

Se corrigió el inicio del asistente para que sus actualizaciones de estado no dependan de elementos visuales retirados. La conexión de API propia ahora recibe mensajes en formato compatible con OpenAI Chat Completions; el formato interno de Gemini se conserva solo para la IA compartida. Se quitaron parámetros exclusivos de la IA compartida al llamar proveedores propios y se normaliza el historial local para que un registro incompleto no bloquee el asistente. El formulario también rechaza direcciones que contienen nombres de parámetros típicos de claves o tokens, para evitar guardarlos en localStorage. El acceso a opciones de IA deja de abrir dos paneles a la vez. Esta versión solo incluye correcciones.

## Versión 2.1.0 — Interfaz adaptable

El asistente ahora reduce su altura mínima en ventanas bajas y permite recorrer la barra lateral si el espacio vertical es limitado, evitando controles cortados al abrir el teclado móvil. Las intros suavizan el cambio de mensajes, añaden un brillo breve a la barra de avance y respetan la preferencia de reducir movimiento en los pseudo-elementos de fondo. En pantallas pequeñas y bajas, sus elementos se compactan para mantener visibles el título, el avance y el botón para saltar la intro.

## Versión 2.2.0 — Pulido general

La intro termina antes de mostrar el cuadro para guardar el nombre del visitante, que ahora puede desplazarse dentro de la pantalla en móviles y ventanas bajas. Se uniformaron los contornos de enfoque, estados de toque y lectura de texto en portada, catálogo y asistente. Se conservaron los efectos de movimiento respetando la preferencia de reducir animaciones.

## Versión 2.2.1 — Nombre personalizable para la IA

Al abrir el asistente se puede elegir el nombre de la IA. Se guarda en el navegador y se puede cambiar tocando el nombre en el encabezado. El nombre aparece en las respuestas, el estado de conexión y la conversación Live, y se usa como presentación para los proveedores compartido, propio y Gemma local.

## Versión 2.2.2 — Pulido visual

Se mejoraron el enfoque y la navegación por tarjetas del catálogo, la legibilidad y el espaciado de las notas en móvil, y el desplazamiento interno y presentación del compositor del asistente. Los nuevos estados respetan la preferencia de movimiento reducido.

## Versión 2.2.3 — Guardado y accesibilidad

El nombre elegido para la IA ahora también se conserva en una cookie cuando el navegador bloquea localStorage. Continúan las mejoras de enfoque por teclado, espaciado móvil y desplazamiento del asistente.

## Versión 2.2.4 — Legibilidad y controles

Los textos largos se ajustan dentro de los controles y secciones para evitar desbordamientos. Las fichas del catálogo y el cuadro de detalles se ajustan a pantallas pequeñas; los nuevos estados de enfoque y entrada respetan la preferencia de movimiento reducido.

## Versión 2.2.5 — Intros y estabilidad

Las intros mantienen sus animaciones diferenciadas y dejan de repetir la actualización final de estado. El controlador tolera que el botón para saltar la intro no esté presente, sin interrumpir la inicialización de la página. Se conserva la duración de tres segundos y el comportamiento de movimiento reducido.

## Versión 2.2.6 — Afinación general

Se unificaron los estados de enfoque y toque de los controles en portada, catálogo y asistente. Se refinó el acomodo de textos largos, nombres personalizados y pies de página en pantallas estrechas, respetando las preferencias de movimiento del dispositivo.

## Versión 2.2.7 — Corrección de errores

Se corrigió el filtrado de archivos de imagen en la función de IA compartida: las imágenes adjuntas ahora conservan el formato que Gemini espera y no se descartan antes de enviar la pregunta. También se reforzaron las comprobaciones del indicador de lectura y del botón para volver arriba para que el catálogo siga funcionando si esos elementos no están presentes.

## Versión 2.2.8 — Interfaz inspirada en iOS

Se actualizó el estilo de portada, catálogo y asistente con tipografía de sistema, paneles translúcidos, tarjetas y controles redondeados, acentos azules y ventanas con efecto vidrio. El diseño sigue siendo adaptable y respeta la opción de movimiento reducido.

La antigua sección de herramientas cotidianas se retiró del sitio para centrar el catálogo en las apps propias.

## Versión 1.3.3

Se actualizó la solicitud de tokens efímeros de Gemini Live y el WebSocket para usar `v1beta`, la versión indicada en la guía de Gemini.

## Versión 1.3.1

Se afinó la lista de modelos Live para dejar fuera modelos bidireccionales de robótica que no son asistentes de voz. La ruta de token valida tanto Gemini Live como los modelos Gemini Native Audio y ya no sustituye silenciosamente modelos incompatibles. La interfaz conserva el código de cierre WebSocket para facilitar el diagnóstico.

## Versión 1.3

Se añadió Gemini Live por voz en tiempo real desde el botón del compositor cuando el campo está vacío. El navegador solicita permiso de micrófono y conecta directamente por WebSocket con un token temporal creado en Cloudflare Pages. Los modelos de chat, imagen, audio, video, investigación y agentes usan interfaces y protocolos distintos; por ahora el selector normal muestra chat e imágenes, y Live se inicia desde su botón.

## Versión 1.2

Se añadieron notas rápidas, temporizador, recordatorios locales, historial de conversaciones, entrada animada y mejoras de conexión. El asistente permite elegir modelos disponibles y adjuntar imágenes, PDF y archivos de texto. Se quitaron las fichas de proyectos de ejemplo del catálogo.

## Preparar el catálogo

Edita el arreglo `apps` al inicio de `app.js`. Cada app tiene `name`, `category`, `description`, `symbol`, `theme`, `platforms`, `status` y `downloadUrl`. Cuando tengas el enlace de descarga, colócalo en `downloadUrl`; el botón de descarga aparecerá automáticamente.

En Asistente IA, la IA compartida del sitio queda seleccionada por defecto y usa Cloudflare Pages. También puedes conectar una API propia desde **Configurar API** o instalar **Gemma 3 1B int4** para ejecutarla en el dispositivo. El modelo local no consume una cuota compartida ni envía las preguntas a un servicio de IA. Para instalarlo, descarga el archivo oficial `gemma3-1b-it-int4.litertlm` (aprox. 584 MB) desde Hugging Face, acepta allí las condiciones de Gemma y selecciona el archivo en la página. La web lo conserva en IndexedDB; **Desinstalar y borrar** elimina esa copia. Se requiere un navegador con WebGPU y espacio de almacenamiento suficiente. No se incluye ningún token de Hugging Face en el repositorio.

### Publicar la IA compartida (Cloudflare Pages)

El sitio estático actual se publica en GitHub Pages. GitHub Pages no ejecuta funciones de servidor, así que la IA compartida funciona al publicar el mismo repositorio en Cloudflare Pages. GitHub seguirá siendo el repositorio y Cloudflare Pages ejecutará `functions/api/chat.js` en cada solicitud.

1. En Cloudflare, crea un proyecto de **Workers & Pages** e importa `Moika123/ai-technologies` desde GitHub. Usa la rama `main`, deja vacío el comando de compilación (o escribe `exit 0`) y selecciona `.` como directorio de salida.
2. En el proyecto de Pages ve a **Settings → Variables and Secrets → Add**. Crea el secreto `GEMINI_API_KEY`, pega la clave de Google AI Studio y selecciona **Encrypt**. No la pongas en GitHub, en variables de texto ni en el código.
3. Despliega el proyecto. Cloudflare te dará una URL `*.pages.dev`; desde esa versión abre **Configurar API → Usar la IA compartida del sitio**. La ruta `/api/chat` se sirve en el mismo dominio.

La función fija el modelo `gemini-3.5-flash-lite`, limita la salida a 384 tokens, conserva como máximo 10 mensajes y aplica una limitación básica de 12 solicitudes por minuto y dirección IP en memoria. Ese límite en memoria es una barrera ligera, no un control fuerte contra abuso; configura y vigila los límites de cuota de Google AI Studio. La cuota y posibles cargos de Gemini son independientes del nivel gratuito de Cloudflare. Workers Free documenta hasta 100.000 solicitudes por día, sujeto a los límites del plan.

La dirección de Cloudflare Pages del propio proyecto se permite automáticamente. Si alojas el frontend en otro dominio y quieres llamarlo desde allí, configura `ALLOWED_ORIGINS` en Pages con esa dirección exacta, por ejemplo `https://moika123.github.io`.

Para usar Gemini solo en tu navegador, abre **Configurar API**, pulsa **Preparar Gemini 3.5 Flash-Lite** y añade tu propia clave. La web usa el endpoint compatible con OpenAI de Gemini y limita la respuesta a 512 tokens. La clave personal solo permanece en memoria mientras la pestaña está abierta.

También puedes pegar la URL de cualquier endpoint compatible con OpenAI Chat Completions, incluidos servicios locales como LM Studio u Ollama. La URL y el modelo se guardan en el navegador; la clave API solo permanece en memoria durante la sesión. Los servicios locales pueden requerir CORS y el navegador puede bloquear HTTP desde la web HTTPS. Nunca publiques una clave compartida en los archivos del sitio: cualquier persona podría copiarla y usar la cuota del proyecto.

La tienda solo enlaza a los archivos. El sitio puede publicarse en GitHub Pages; para habilitar las funciones serverless del asistente, publícalo en Cloudflare Pages. Ninguna opción requiere administrar un servidor propio.

## Vista previa

Abre `index.html` para ver la presentación de AI technologies, entra a `apps.html` para explorar el catálogo y abre `asistente.html` para conversar con la IA o preguntar sobre un chat exportado de WhatsApp. La función de chats forma parte del asistente; ya no tiene página ni ficha separada.

## Versión 2.2.9 — Estilo iOS único y animaciones

Se retiraron las variantes visuales separadas de Windows y Android. Todo el sitio ahora comparte el estilo inspirado en iOS, sin cambiar los ajustes adaptables de tamaño, tacto y áreas seguras. Se suavizaron las entradas de fichas y ventanas, y las respuestas de botones, respetando la preferencia de movimiento reducido.

## Versión 2.2.10 — Correcciones de contraste

Se corrigieron textos claros sobre fondos claros en portada y catálogo, incluidos títulos, notas, filtros, búsqueda, disponibilidad de apps y créditos. Se fijó el esquema de color claro de los controles del navegador en esas páginas. El asistente conserva su presentación oscura.

## Versión 2.4.3 — Verdes más claros

Se aclararon los verdes de botones, fondos, filtros e iconos hacia tonos jade y salvia. Se mantiene la paleta carbón con acentos tierra y violeta.

## Versión 2.4.2 — Paleta coherente

Se rehízo el color del sitio con carbón y verdes jade como base, y ámbar, terracota y violeta como acentos. Se quitaron las mezclas saturadas de varios colores en cada superficie.

## Versión 2.4.1 — Colores equilibrados

Se redujo el rosa y se amplió la presencia de verdes, rojos, amarillos, naranjas y turquesas en la portada, el catálogo, las intros y Live.

## Versión 2.4.0 — Paleta amplia y Live

Se ampliaron los colores de portada, catálogo e intros con verdes, rojos, naranjas, rosas y violetas. Live ahora reconoce variantes actuales del modelo Gemini 4 Live y las prioriza sobre generaciones anteriores compatibles.

## Versión 2.3.9 — Intros y animaciones

Se renovó la coreografía de las intros de portada y asistente, con identidades distintas, brillos y capas ambientales. También se suavizaron entradas de secciones, tarjetas y mensajes, respetando movimiento reducido.

## Versión 2.3.8 — Paleta variada en todo el sitio

Se extendieron los tonos cálidos, rosa, violeta, verde y turquesa a portada, catálogo e intros. Se reforzó el contraste del asistente y sus textos secundarios sobre fondos oscuros.

## Versión 2.3.7 — Contraste y variedad de color

Se aclararon textos secundarios y se sumaron acentos cálidos al asistente y al orbe Live.

## Versión 2.3.6 — Live y complementos

Live prioriza Gemini 4 Live, seguido de modelos Live anteriores y el modelo de audio nativo como respaldo. Se rediseñó su interfaz con un orbe circular y degradados multicolor. Se añadió una pestaña de complementos con interfaces de Gmail, Drive, Calendar y archivos; los conectores externos aún no están enlazados.

## Versión 2.3.5 — Renovación del asistente

Se mejoraron el inicio, la barra, los mensajes, el compositor, el selector de modelos y las ventanas del asistente con la paleta azul, cian y violeta. El indicador lateral refleja la conexión real. Gemini personal ya no aparece como conectado cuando falta la clave API.

## Versión 2.3.4 — Paleta azul y cristal

Se armonizó el tema oscuro con acentos azules, cian y violetas en portada, catálogo, asistente e intros. Se mejoraron los fondos ambientales, botones, estados y superficies translúcidas; los efectos se ajustan en móvil y respetan la preferencia de transparencia reducida.

## Versión 2.3.3 — Superficies translúcidas

Se añadieron transparencias y desenfoque moderado a las barras, tarjetas, filtros y ventanas para dar más profundidad al diseño iOS oscuro. En pantallas pequeñas se reduce el efecto y se mantienen fondos sólidos de respaldo para navegadores sin soporte.

## Versión 2.3.2 — Interfaz oscura uniforme

Se quitó la mezcla de superficies blancas y oscuras que aparecía al combinar las capas visuales de iOS. Portada y catálogo ahora usan un acabado oscuro uniforme con esquinas redondeadas, transparencias, estados legibles y controles adaptados.

## Versión 2.3.1 — Corrección de conversaciones del asistente

Se corrigió una condición de carrera al cambiar o borrar una conversación mientras el asistente seguía respondiendo. Las respuestas canceladas ya no modifican el estado del chat activo ni dejan bloqueado el compositor.

## Versión 2.3.0 — Ajustes de interfaz

Se corrigieron los colores de los controles de pantalla completa, iconos, enlaces y cuadros de nombre en las páginas claras. Se mantiene el estilo único inspirado en iOS, con el asistente en tema oscuro.
