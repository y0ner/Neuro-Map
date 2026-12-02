# Brief NM-03 · Abrir y guardar Markdown, exportar PNG y SVG, y menú de ejemplos

- **Rama:** `feat/archivos` · **Base:** `dev`
- **Lee primero:** `AGENTS.md`, este brief, `index.html`, `assets/js/app.js`, `assets/js/mapa.js`, `assets/js/markdown.js`, `assets/css/app.css`, `docs/DISENO.md` y `ejemplos/*.md`.
- **Objetivo:** que el usuario pueda abrir un `.md` de su equipo (botón o arrastrar), que su trabajo se guarde solo en el navegador, descargar el Markdown, exportar el mapa como PNG o SVG y cambiar entre los tres ejemplos, desde un menú "Archivo" en la barra superior.

## Estructura nueva

| Archivo | Contenido |
| :--- | :--- |
| `assets/js/archivo.js` | **Puro, sin DOM** (se importa desde Node en las pruebas). Ver "Funciones puras". |
| `assets/js/ejemplos.js` | **Puro:** `export const EJEMPLOS = [...]` con `{ id, titulo, ruta }` de los tres ejemplos, en este orden: `guia-rapida` "Guía rápida", `ciclo-del-agua` "El ciclo del agua", `plan-de-proyecto` "Plan de un proyecto". `ruta` es `ejemplos/<id>.md`. |
| `assets/js/exportar.js` | Exportación con DOM: `exportarSvg(svgElemento, nombreBase)` y `exportarPng(svgElemento, nombreBase)`, ambas `async`. No uses nada del DOM en el nivel superior del módulo. |
| `tests/archivo.test.js` | Pruebas de `archivo.js` y `ejemplos.js` (`node:test`, `node:assert/strict`, `node:fs`, `node:path`). |

## Funciones puras (`assets/js/archivo.js`)

1. `nombreBase(texto)`: nombre de archivo sin extensión a partir de la primera línea `# ` del Markdown. Minúsculas, sin tildes (`normalize('NFD')` y quitar marcas diacríticas; la `ñ` pasa a `n`), todo lo que no sea `a-z0-9` se vuelve `-`, sin guiones repetidos ni al inicio o al final, máximo 60 caracteres (recorta y vuelve a quitar el guion final). Si no hay título o queda vacío: `mapa-mental`.
   - `"# Plan de acción: ¡ya!"` → `plan-de-accion-ya`; `"# Año 2026"` → `ano-2026`; `"- solo ramas"` → `mapa-mental`.
2. `validarArchivo({ name, size })` → `{ ok: true }` o `{ ok: false, motivo }` con el motivo en español para mostrarlo al usuario:
   - Extensiones aceptadas, sin importar mayúsculas: `.md`, `.markdown`, `.txt`. Otra: "Solo se pueden abrir archivos .md, .markdown o .txt."
   - `size === 0`: "El archivo está vacío."
   - `size > 1048576` (1 MB): "El archivo pasa de 1 MB."
3. `crearAlmacen(storage)` → `{ leer(), guardar(estado), borrar() }` sobre la clave `neuromap:v1:markdown` (exporta también la constante `CLAVE_MARKDOWN`). El valor es JSON `{ "texto": string, "modificado": boolean }`.
   - `leer()` devuelve `{ texto, modificado }` o `null` si no hay nada, si el JSON está dañado, si la forma no es válida o si `storage` es `null`/lanza error.
   - `guardar({ texto, modificado })` devuelve `true` o `false` (por ejemplo, cuota llena); nunca lanza.
   - Errores con `console.warn`; ningún `catch` vacío.
4. `calcularEscalaPng(ancho, alto, escalaDeseada = 2, maximo = 8192)`: la mayor escala `<= escalaDeseada` con la que ni el ancho ni el alto pasan de `maximo` píxeles. Con medidas no válidas (0, negativas, `NaN`), lanza `Error`.

## Interfaz

1. **Botón "Archivo"** en `#controls`, antes de "Ajustar", con icono SVG en línea de carpeta y la misma regla de los otros botones (solo icono por debajo de 560 px, al menos 44 × 44 px). Tiene `aria-haspopup="menu"`, `aria-expanded` y `aria-controls`.
2. **Menú** (`role="menu"`, ítems `role="menuitem"` como `<button>`), anclado bajo el botón, con estética de cómic (`--surface`, borde `--line` de 3 px, sombra dura). Contenido, en este orden:
   - Rótulo "Ejemplos" (no interactivo) y un ítem por cada entrada de `EJEMPLOS`.
   - Separador. "Abrir archivo…" y "Descargar Markdown".
   - Separador. "Exportar PNG" y "Exportar SVG".
   - Cada ítem con su icono SVG en línea (`stroke="currentColor"`).
   - Se cierra con `Esc` (el foco vuelve al botón), con clic fuera y al elegir un ítem. Las flechas arriba y abajo mueven el foco entre ítems; al abrir, el foco va al primer ítem.
   - En celular cabe en la pantalla (sin desbordar a la derecha a 320 px).
3. **La barra superior sigue en una sola fila a 320 px** con los cuatro botones. Si no cabe, por debajo de 380 px oculta visualmente el texto "Neuro-Map" (queda para lectores de pantalla) y deja el logo.
4. **Abrir:** un `<input type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" hidden>`. Valida con `validarArchivo`, lee con `file.text()` y carga el contenido.
5. **Arrastrar y soltar:** al arrastrar archivos sobre la ventana aparece una capa a pantalla completa (`--paper` translúcido, borde discontinuo `--line`, texto "Suelta tu archivo .md para abrirlo"). Desaparece al soltar, al salir de la ventana o con `Esc`. Si se sueltan varios, se usa el primero. Arrastrar texto o elementos de la página no muestra la capa (solo `dataTransfer.types` con `Files`).
6. **Descargar Markdown:** descarga `markdownInput.value` como `<nombreBase>.md` (`text/markdown;charset=utf-8`) y deja `modificado = false`.
7. **Atajos:** `Ctrl`/`Cmd` + `O` abre el selector y `Ctrl`/`Cmd` + `S` descarga el Markdown (con `preventDefault`), también con el editor abierto.
8. **Avisos:** una región `role="status"` con `aria-live="polite"` (abajo al centro, estilo de cómic, encima del lienzo) que muestra mensajes cortos 4 s: "Archivo abierto: <nombre>", el `motivo` de un archivo no válido, "PNG exportado", "SVG exportado", errores de exportación y "Algunas imágenes no se pudieron incluir en la exportación." El nombre del archivo se escapa o se inserta con `textContent`.

## Guardado automático y reemplazo

1. Estado `{ texto, modificado }`. `modificado` pasa a `true` cuando el usuario escribe en el editor y a `false` al cargar un ejemplo, al abrir un archivo o al descargar el Markdown.
2. Se guarda con `crearAlmacen(localStorage)` cada vez que cambia el contenido del mapa (tras la espera de 400 ms del editor, al cargar un ejemplo, al abrir un archivo) y al cambiar `modificado`.
3. **Al iniciar:** si `leer()` devuelve un texto no vacío, se dibuja ese texto (sin `fetch`); si no, se carga `ejemplos/guia-rapida.md` como hoy (conserva el manejo de error actual).
4. **Antes de reemplazar** (ejemplo o archivo) con `modificado === true`: `confirm('Tienes cambios sin descargar. ¿Quieres reemplazar el mapa actual?')`. Si cancela, no cambia nada.
5. Después de cargar contenido nuevo: el editor muestra el inicio del texto (`setSelectionRange(0, 0)`, `scrollTop = 0`), se dibuja y se llama `ajustarVista({ animar: false })`.

## Exportar (`assets/js/exportar.js`)

1. **Qué se exporta:** el mapa tal como se ve (ramas desplegadas o plegadas), completo aunque no quepa en pantalla, con el tema activo.
2. **Construcción del SVG:**
   - Caja: `getBBox()` de `svg .mapa-grupo` más 32 px de margen por lado.
   - Clona el `<svg>`; en la copia, el grupo lleva `transform="translate(<32 - x>, <32 - y>)"`; el `<svg>` lleva `xmlns`, `width`, `height` y `viewBox` de la caja, y un `<rect>` de fondo con el color de `--paper` ya resuelto.
   - Quita de la copia las clases y atributos de animación o interacción que no aplican (`loading="lazy"`, `is-entering`).
   - Un `<style>` con el texto de `assets/css/app.css` (obtenido con `fetch`), donde las `url(...)` de las fuentes se reemplazan por `data:font/woff2;base64,...` (también con `fetch`). Al final, una regla `svg { ... }` con **todos los tokens** (`--paper`, `--surface`, `--ink`, `--ink-muted`, `--line`, `--shadow`, `--root`, `--branch-1` a `--branch-5`, `--on-pastel`, `--pastel-line`, `--img-paper` y cualquier otro que use el CSS) con su valor de `getComputedStyle(document.documentElement)`, para que el archivo conserve el tema sin depender de `data-theme`.
   - Cada `<img>` de las tarjetas con `src` que no sea `data:` se convierte en data URL (`fetch` → `Blob` → `FileReader`). Si falla (por ejemplo, CORS de una imagen `https:` externa), se quita esa imagen de la copia, se escribe `console.warn` y, al terminar, se muestra el aviso de imágenes no incluidas.
   - Serializa con `XMLSerializer`.
3. **SVG:** descarga `<nombreBase>.svg` (`image/svg+xml;charset=utf-8`).
4. **PNG:** carga el SVG serializado como `data:image/svg+xml;charset=utf-8,` + `encodeURIComponent(...)` en un `Image`, espera `decode()`, lo dibuja en un `<canvas>` con `calcularEscalaPng(ancho, alto)` y descarga `<nombreBase>.png` con `canvas.toBlob`. Si `toBlob` devuelve `null` o hay error, muestra "No se pudo exportar el PNG." y `console.error`.
5. **Descargas:** un solo ayudante `descargarBlob(blob, nombre)` (en `exportar.js`, exportado y reutilizado por `app.js`) con `URL.createObjectURL`, un `<a download>` temporal y `URL.revokeObjectURL` después.
6. Mientras exporta, los ítems de exportar quedan deshabilitados; vuelven a habilitarse aunque haya error (`finally`).

## Pruebas (`tests/archivo.test.js`)

- `nombreBase`: los tres ejemplos de arriba, título de 100 caracteres (60 como máximo y sin guion final), título solo con signos (`# ¿¡!?` → `mapa-mental`).
- `validarArchivo`: `.md`, `.MD`, `.markdown` y `.txt` válidos; `.pdf` y sin extensión no; 0 bytes; exactamente 1048576 válido; 1048577 no.
- `crearAlmacen` con un `storage` falso basado en `Map`: guardar y leer; `leer()` con JSON dañado, con forma inválida y sin dato → `null`; `storage` que lanza en `getItem`/`setItem` → `null` y `false` sin lanzar; `storage` `null`.
- `calcularEscalaPng`: mapa pequeño → 2; 6000 × 1000 → 8192 / 6000; medidas no válidas lanzan.
- `EJEMPLOS`: tres entradas, `id` únicos, cada `ruta` existe en el repo y su contenido empieza con `# `.

## `docs/DISENO.md`

Añade el botón y el menú "Archivo", la capa de arrastrar y soltar, los avisos y las reglas de exportación (qué se exporta, escala del PNG, fondo y tema).

## Archivos permitidos

- `index.html`, `assets/css/app.css`, `assets/js/app.js`, `docs/DISENO.md`
- `assets/js/archivo.js`, `assets/js/ejemplos.js`, `assets/js/exportar.js`, `tests/archivo.test.js` (nuevos)

`assets/js/mapa.js` y `assets/js/markdown.js` **no se tocan**: si de verdad necesitas un cambio ahí, detente y explícalo en tu respuesta final.

## Criterios de aceptación

- [ ] `node --test tests/*.test.js` en verde y `node --check` sin errores en cada `assets/js/*.js`.
- [ ] `git diff --stat dev` solo muestra archivos permitidos.
- [ ] `grep -rnE "googleapis|gstatic|cdnjs|unpkg|jsdelivr" index.html assets/js assets/css` no devuelve nada.
- [ ] `grep -rniE "lorem|TODO|FIXME" index.html assets tests` no devuelve nada; `grep -n "style=\"" assets/js/*.js` no devuelve nada; ningún `catch` vacío.
- [ ] Ningún nombre de archivo ni texto del Markdown se inserta con `innerHTML` sin escapar.
- [ ] La barra superior cabe en una fila a 320 px con los cuatro botones.
