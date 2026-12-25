# AI technologies

Portal web de Moisés con portada, catálogo y asistente de IA.

## Páginas

- `index.html` — portada.
- `apps.html` — catálogo con búsqueda y favoritos.
- `asistente.html` — asistente, conversaciones y configuración.
- `arcade.html` — espacio de juegos en preparación.
- `privacidad.html` — política y controles de privacidad.

## Estructura

- `styles.css` y hojas de cada página — estilos publicados y minificados.
- `design/styles/` — fuentes editables de esos estilos.
- `app.js` — catálogo. `assistant.js` — funciones del asistente.
- `profile.js` y `google-profile.js` — preferencias y cuenta.
- `functions/api/` — endpoints de Cloudflare Pages.
- `scheduled-worker/` — Worker programado y migraciones D1.
- `scripts/` y `tests/` — construcción y comprobaciones.
- `docs/version-history.md` — notas históricas.

## Desarrollo local

Desde la raíz, ejecuta `python -m http.server 8000` y abre
`http://localhost:8000`. Las funciones de Cloudflare necesitan su entorno
configurado para funcionar.

Ejecuta `node scripts/test-all.cjs` con Node.js 18 o posterior.
Para editar estilos, modifica `design/styles/`, instala
`python -m pip install rcssmin==1.3.0` y ejecuta
`python scripts/build-styles.py`. Comprueba el resultado con
`python scripts/build-styles.py --check`.

## Publicación y servicios

GitHub conserva el código. Cloudflare Pages despliega el sitio y las funciones.
La cuenta y los recordatorios usan el binding D1 `REMINDERS_DB`. La IA
compartida requiere el secreto `GEMINI_API_KEY`. El inicio de Google requiere
su cliente OAuth configurado y el origen autorizado de Pages. Consulta
`docs/cloudflare.md` para los ajustes adicionales.

## Versión 0.7.97

Se retiraron reglas de otras páginas de las hojas específicas y se unificaron las rutas de la API del asistente. Se corrigió la espera del perfil durante la intro.

En la versión anterior se retiraron recursos antiguos de la villa y se organizaron los estilos,
las pruebas y la documentación. Los archivos de edición artística permanecen
disponibles en el repositorio.
