# Brief NM-04 · README en inglés y español, CONTRIBUTING y CHANGELOG

- **Rama:** `docs/readme` · **Base:** `dev`
- **Lee primero:** `AGENTS.md`, este brief, `LICENSE`, `THIRD_PARTY_NOTICES.md`, `docs/DISENO.md`, `docs/agentes/briefs/NM-01-nucleo.md`, `docs/agentes/briefs/NM-03-archivos.md`, `index.html`, `assets/js/markdown.js` y `ejemplos/*.md`.
- **Modelo aprobado (solo lectura):** `~/Desktop/Projects/saber-pro-evaluador/README.md`, `README.es.md`, `CONTRIBUTING.md` y `CHANGELOG.md`. Es documentación ya publicada y aprobada por el humano. Sigue **la misma estructura de cabecera, el mismo tono y las mismas reglas**, adaptando las secciones a Neuro-Map. No lo modifiques.
- **Ojo:** las funciones de abrir, guardar, exportar y el menú de ejemplos (NM-03) se implementan en paralelo en otra rama. Descríbelas **con los datos de este brief y de NM-03**, no busques su código.

## Reglas de estilo (obligatorias)

- **Cero emojis** en todos los archivos y en los commits.
- **Sin banners generados** (capsule-render, typing-svg) ni insignias de relleno. Solo dos insignias, como en el modelo: release (`https://img.shields.io/github/v/release/y0ner/Neuro-Map?label=Release`) y licencia (`https://img.shields.io/github/license/y0ner/Neuro-Map`).
- Tono sobrio y técnico, frases cortas, sin adjetivos de marketing.
- Nada inventado: cada dato sale de este brief, de NM-01, de NM-03 o del código.

## Datos del proyecto

- **Nombre visible:** Neuro-Map (repo `y0ner/Neuro-Map`). **Versión:** 1.0.0 (primera). **Licencia:** MIT (código); D3 ISC y Patrick Hand OFL 1.1 (ver `THIRD_PARTY_NOTICES.md`).
- **Frase (EN):** "Turn a Markdown outline into an interactive mind map, right in your browser." **(ES):** "Convierte un esquema en Markdown en un mapa mental interactivo, en tu navegador."
- **Web:** `https://neuro-map-app.vercel.app` · **Repo:** `https://github.com/y0ner/Neuro-Map`.
- **Icono de la cabecera:** `assets/img/favicon.svg`, `width="96"`.
- **Qué es:** una web estática que lee un Markdown con un título `#` y listas `-` y dibuja un mapa mental: el título es el nodo central, las ramas de primer nivel se reparten a derecha e izquierda y cada rama puede llevar una tarjeta con texto e imagen. Todo ocurre en el navegador. HTML, CSS y módulos ES, sin paso de compilación; la única librería es D3 7.9.0, incluida en el repo.
- **Funciones** (tabla "Features" / "Funciones"):
  - Formato Markdown: raíz `#`, ramas `-` con 2 espacios por nivel (las tabulaciones cuentan como 2 espacios), cuerpo, `**negrita**`, `*cursiva*` e imágenes.
  - Mapa interactivo: arrastrar, zoom con rueda o pellizco (de 0.15× a 3×), clic en una cápsula para desplegar o plegar; por debajo del primer nivel las ramas arrancan plegadas; botón Ajustar para encuadrar todo el mapa.
  - Editor en vivo: diálogo con el Markdown; el mapa se redibuja 400 ms después de dejar de escribir.
  - Abrir y guardar: abrir `.md`, `.markdown` o `.txt` de hasta 1 MB con el botón o arrastrándolo; descargar el Markdown; guardado automático en el navegador; aviso antes de reemplazar cambios sin descargar. Atajos `Ctrl`/`Cmd` + `O` y `Ctrl`/`Cmd` + `S`.
  - Exportar: PNG al doble de resolución (hasta 8192 px por lado) y SVG con la tipografía y las imágenes incrustadas; el mapa completo como se ve, con el tema activo.
  - Ejemplos: Guía rápida (se abre por defecto y explica la app), El ciclo del agua y Plan de un proyecto, con ilustraciones SVG propias.
  - Tema: Sistema, Claro y Oscuro, sin destello al cargar.
  - Celular: barra en una sola fila desde 320 px, botones de 44 × 44 px, editor a pantalla completa por debajo de 640 px.
  - Accesibilidad: botones con nombre accesible, menú con teclado, `prefers-reduced-motion` respetado.
  - Seguridad: el texto del Markdown se escapa siempre; las imágenes solo aceptan rutas relativas, `https:` o `data:image/`.
- **Privacidad:** sin cuentas, analítica ni cookies. El Markdown y el tema se guardan solo en el `localStorage` del navegador (`neuromap:v1:markdown` y `neuromap:tema`). Los archivos abiertos se leen en el navegador y no se envían a ningún servidor. Fuentes y scripts servidos desde el propio sitio, sin CDN. La única petición externa posible es una imagen `https:` que el propio usuario escriba en su Markdown.
- **Ejecución local:** los módulos ES y los ejemplos (`fetch`) no funcionan con `file://`; servir la raíz con `python3 -m http.server 8080` y abrir `http://localhost:8080`. Pruebas: `node --test tests/*.test.js` (Node 20 o superior). Despliegue: sitio estático en Vercel, sin compilación; `.vercelignore` deja fuera pruebas y documentación.
- **Cómo se construyó:** un agente jefe (Claude Code) escribió los briefs (`docs/agentes/briefs/`), revisó cada PR, corrigió errores y tomó las capturas con Chrome headless; agentes trabajadores de Gemini implementaron cada tarea en su propia rama y *worktree*. Parte de un prototipo anterior del mismo autor, reescrito en módulos, sin recursos externos y con ejemplos nuevos.

## Imágenes (rutas fijas; el jefe las genera después)

Misma colocación y tamaños que en el modelo (`feature-graphic.png` a 820 px, celular a 200 px en dos filas de 4, escritorio a 410 px en dos filas de 2) y la misma línea en cursiva al final ("taken with headless Chrome at 412 px and 1366 px"). Textos alternativos:

| Ruta | Inglés | Español |
| :--- | :--- | :--- |
| `docs/screenshots/feature-graphic.png` | Neuro-Map on desktop and phone | Neuro-Map en escritorio y celular |
| `docs/screenshots/mobile/1.png` | Quick guide map on a phone, light theme | Mapa de la guía rápida en el celular, tema claro |
| `docs/screenshots/mobile/2.png` | Expanded branch with illustrated cards | Rama desplegada con tarjetas ilustradas |
| `docs/screenshots/mobile/3.png` | Live Markdown editor | Editor de Markdown en vivo |
| `docs/screenshots/mobile/4.png` | File menu: examples, open, download and export | Menú Archivo: ejemplos, abrir, descargar y exportar |
| `docs/screenshots/mobile/5.png` | Water cycle example | Ejemplo del ciclo del agua |
| `docs/screenshots/mobile/6.png` | Project plan example, dark theme | Ejemplo del plan de proyecto, tema oscuro |
| `docs/screenshots/mobile/7.png` | Quick guide map, dark theme | Mapa de la guía rápida, tema oscuro |
| `docs/screenshots/mobile/8.png` | Editor in dark theme | Editor en tema oscuro |
| `docs/screenshots/desktop/1.png` | Quick guide with branches expanded, light theme | Guía rápida con ramas desplegadas, tema claro |
| `docs/screenshots/desktop/2.png` | Water cycle example, dark theme | Ejemplo del ciclo del agua, tema oscuro |
| `docs/screenshots/desktop/3.png` | Editing the Markdown with the map behind | Edición del Markdown con el mapa detrás |
| `docs/screenshots/desktop/4.png` | Project plan with the File menu open, dark theme | Plan de proyecto con el menú Archivo abierto, tema oscuro |

## Archivos permitidos

- `README.md` (inglés, reescribir por completo), `README.es.md` (**nuevo**), `CONTRIBUTING.md` (**nuevo**), `CHANGELOG.md` (**nuevo**, Keep a Changelog, en inglés)

## Qué hacer

1. **README.md** y **README.es.md**, con selector de idioma como el modelo. Secciones: Screenshots, About, Features, Markdown format, Privacy, Running locally, Contributing, How it was built, License (en español: Capturas, Acerca de, Funciones, Formato del Markdown, Privacidad, Ejecución local, Contribuir, Cómo se construyó, Licencia). Cabecera centrada como el modelo, con los enlaces Website · Releases · Changelog y "Current version: 1.0.0".
2. **Formato del Markdown:** un ejemplo mínimo en un bloque `markdown` (un título, tres ramas de primer nivel, una subrama, un cuerpo con negrita y una imagen relativa) y debajo una lista corta de reglas: raíz, ramas y sangría, cuerpo, estilos, imágenes permitidas, reparto derecha e izquierda y plegado inicial. Remite a `ejemplos/` para mapas completos.
3. **License:** código MIT ([LICENSE](LICENSE)), D3 (ISC) y Patrick Hand (OFL 1.1) con enlace a [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Las ilustraciones de `ejemplos/img/` son propias del proyecto y van con la licencia MIT.
4. **CONTRIBUTING.md:** como el modelo, adaptado: issues con pasos para reproducir y el Markdown mínimo que falla; PR contra `dev`; reglas (sin dependencias ni compilación, sin recursos externos, escapar todo texto del Markdown, lógica pura con su prueba en `tests/`, interfaz en español, tokens de `docs/DISENO.md`, sin emojis); **cómo agregar un ejemplo** (`ejemplos/<id>.md`, ilustraciones en `ejemplos/img/` con las reglas de NM-02: `viewBox="0 0 320 200"`, paleta, sin texto, `<title>`, menos de 4 KB, y registrarlo en `assets/js/ejemplos.js`); comprobaciones antes del PR (`node --test tests/*.test.js`, revisar a 360 y 1366 px en claro y oscuro). Resumen en español al final, como el modelo.
5. **CHANGELOG.md:** `## [Unreleased]` vacío y `## [1.0.0] - 2026-12-XX` (deja la fecha literal) con *Added* (cada función), *Changed* (reescrito en módulos ES con D3 7.9.0 incluido en el repo; tipografía e iconos locales; nueva barra superior para celular), *Removed* (carga de Google Fonts y Font Awesome desde CDN; el mapa de ejemplo original y sus imágenes, reemplazados por tres ejemplos neutrales con ilustraciones SVG propias) y *Security* (escape del Markdown y lista blanca de `src` de imágenes). Enlace al tag al final.
6. Comprueba que cada ancla interna coincida con su encabezado en los dos idiomas.

## Criterios de aceptación

- [ ] `git diff --stat dev` solo muestra los 4 archivos permitidos.
- [ ] `grep -nP '[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}\x{2B50}\x{2705}\x{274C}]' README.md README.es.md CONTRIBUTING.md CHANGELOG.md` no devuelve nada.
- [ ] `grep -niE "capsule-render|readme-typing|for-the-badge|Estado:" README.md README.es.md` no devuelve nada; `grep -c "img.shields.io" README.md` es 2.
- [ ] `grep -niE "netflix|nike|inteligencia de negocios|business intelligence|datos\.md" README.md README.es.md CONTRIBUTING.md CHANGELOG.md` no devuelve nada.
- [ ] Las 13 rutas de `docs/screenshots/` están referenciadas en ambos README.
- [ ] Ortografía y tildes correctas en español.
