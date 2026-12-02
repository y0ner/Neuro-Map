# Brief NM-01 · Núcleo de la app: módulos, tema oscuro, iconos propios y ajuste a pantalla

- **Rama:** `feat/nucleo` · **Base:** `chore/fase-0`
- **Lee primero:** `AGENTS.md`, este brief, `index.html`, `script.js` y `style.css` (la app actual).
- **Objetivo:** reescribir la app en módulos ES limpios, conservando su identidad de "cómic" (tipografía Patrick Hand, bordes negros gruesos, sombras duras y cápsulas pastel), con tema claro y oscuro, sin recursos externos, segura y usable en celular.

## Contexto

La app actual (`script.js`, ~440 líneas) convierte un Markdown en un mapa mental con D3: el título `#` es el nodo raíz, las listas `-` son ramas (2 espacios por nivel) y las líneas sin guion debajo de un elemento son su cuerpo (texto con `**negrita**`, `*cursiva*` e imágenes `![alt](ruta)`). Las ramas de primer nivel se reparten a derecha e izquierda; por debajo del primer nivel arrancan plegadas y se despliegan con clic. Problemas que hay que resolver:

- Inserta el Markdown como HTML sin escapar (`.html(...)` con `d.data.name` y `d.data.body`).
- Carga Google Fonts y Font Awesome desde CDN.
- En celular arranca con escala fija 0.8 y solo se ve el nodo raíz; la barra superior se parte en dos filas.
- Duplica el HTML de la tarjeta en `enter` y en `update`, con estilos en línea, y muestra *lorem ipsum* en hojas sin cuerpo.
- No tiene tema oscuro.

## Estructura nueva

| Archivo | Contenido |
| :--- | :--- |
| `index.html` | Documento, barra superior, lienzo SVG y diálogo del editor. Carga `assets/vendor/d3/d3.min.js` (script clásico) y `assets/js/app.js` (`type="module"`). |
| `assets/css/app.css` | Tokens de tema, `@font-face` local y todos los estilos. |
| `assets/js/markdown.js` | **Puro, sin DOM:** `parsearMarkdown(texto)`, `escaparHtml(texto)`, `esSrcPermitido(src)`, `renderizarEnLinea(texto)`. |
| `assets/js/mapa.js` | Dibujo con D3: `crearMapa(svgElemento)` devuelve `{ dibujar(arbol), ajustarVista({ animar }), }`. Un solo generador del HTML de la tarjeta. |
| `assets/js/app.js` | Arranque, tema, editor y carga del ejemplo. |
| `assets/img/favicon.svg` | Ícono: un nodo central redondeado con tres ramas cortas a nodos pastel, contorno negro de cómic. Legible a 16 px. |
| `tests/markdown.test.js` | Pruebas del parser y del escape. |
| `docs/DISENO.md` | Tokens, componentes y reglas visuales. |

Borra `script.js` y `style.css`.

## Requisitos

1. **Formato de Markdown (compatible con el actual).** `parsearMarkdown` devuelve `{ name, body, children? }`: raíz = primera línea `# `; ítems `-` con sangría de 2 espacios por nivel (acepta también tabulaciones como 2 espacios); el cuerpo son las líneas siguientes que no empiezan con `-` ni `#`, unidas con espacio. Sin `#`, la raíz se llama "Mapa mental". Ítems vacíos se ignoran. `children` vacío no se incluye.
2. **Escape y en línea.** `renderizarEnLinea` primero escapa (`& < > " '`) y luego convierte `![alt](src)` en `<img>` solo si `esSrcPermitido(src)` (ruta relativa sin `javascript:`, `https:` o `data:image/`); si no, deja el texto escapado. Después `**x**` → `<strong>` y `*x*` → `<em>`. Los títulos de nodo se escapan siempre.
3. **Sin recursos externos.** `@font-face` con `assets/fonts/patrick-hand-latin.woff2` y `patrick-hand-latin-ext.woff2` (rangos unicode de Google Fonts: latin `U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD`; latin-ext `U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF`), `font-display: swap`. Iconos SVG en línea (logo, ajustar, editar, cerrar, tema) con `stroke="currentColor"`.
4. **Tema.** Claro, oscuro y sistema, como un botón que alterna "Sistema → Claro → Oscuro" con su icono y texto. `data-theme` en `<html>`; preferencia en `localStorage` con la clave `neuromap:tema`, leída por un script en línea en `<head>` para evitar destellos (con `try/catch` que no quede vacío: si falla, sigue el sistema). Tokens:

   | Token | Claro | Oscuro |
   | :--- | :--- | :--- |
   | `--paper` (fondo) | `#F6F6F9` | `#16171C` |
   | `--surface` (tarjetas, botones, editor) | `#FFFFFF` | `#22242B` |
   | `--ink` (texto) | `#111111` | `#ECEAF2` |
   | `--ink-muted` | `#555555` | `#A9ABB6` |
   | `--line` (bordes y conectores) | `#111111` | `#ECEAF2` |
   | `--shadow` (sombra dura) | `#111111` | `rgba(0, 0, 0, 0.9)` |
   | `--root` | `#FCEAB5` | `#FCEAB5` |
   | `--branch-1..5` | `#C2B5FC #B5DAFC #FCB5B5 #B5FCC2 #FCEAB5` | iguales |
   | `--on-pastel` (texto sobre cápsulas y raíz) | `#111111` | `#111111` |

   En oscuro, las cápsulas pastel y la raíz conservan su relleno con texto `--on-pastel` y borde `#111111`; tarjetas de cuerpo, botones y editor usan `--surface`, `--ink` y borde `--line`. `meta theme-color` para claro y oscuro.
5. **Ajuste a pantalla.** `ajustarVista` calcula el `getBBox()` del grupo del mapa y aplica un `zoomIdentity` que lo centra con 32 px de margen, escala entre 0.2 y 1. Se llama al terminar el primer dibujo (sin animación) y con el botón "Ajustar" (animado, 600 ms). En celular el mapa inicial debe verse completo (raíz y ramas de primer nivel).
6. **Tarjetas.** Un solo generador de HTML para entrar y actualizar. El indicador de "+" / "−" de nodos plegados va con clases CSS (no estilos en línea) y con `aria-label` en la cápsula ("Desplegar"/"Plegar"). Las hojas sin cuerpo muestran solo la cápsula (sin texto de relleno). La cápsula del título hace `white-space: normal` con ancho máximo de la tarjeta para títulos largos. Las imágenes del cuerpo: `max-height: 140px`, `object-fit: contain`, borde `--line`, `loading="lazy"`, `alt` del Markdown.
7. **Barra superior.** Logo + "Neuro-Map" a la izquierda; a la derecha los botones Ajustar, Tema y Editar dentro de `<div class="controls" id="controls">` (la oleada 2 añadirá ahí "Archivo" y "Exportar"). En una sola fila desde 320 px: por debajo de 560 px los botones muestran solo el icono (texto visible solo para lectores de pantalla) y miden al menos 44 × 44 px. Fondo `--paper` con borde inferior `--line` de 3 px.
8. **Editor.** `<dialog>` nativo con título "Editar Markdown", texto de ayuda breve del formato, `<textarea>` con `aria-label`, botón cerrar con `aria-label="Cerrar editor"`; `Esc` cierra; al abrir, el foco va al textarea. En pantallas < 640 px ocupa toda la pantalla. Actualiza el mapa con 400 ms de espera tras escribir. Pie del diálogo: "Neuro-Map · Código fuente (`https://github.com/y0ner/Neuro-Map`) · Licencia MIT".
9. **Carga inicial.** `fetch('ejemplos/guia-rapida.md')` (lo crea otra tarea en paralelo; no lo crees tú). Si la respuesta no es `ok` o falla, dibuja una raíz "No se pudo cargar el ejemplo" y escribe el error con `console.error`.
10. **Movimiento.** Con `prefers-reduced-motion: reduce`, las transiciones de D3 y CSS duran 0.
11. **Metadatos.** `<title>Neuro-Map</title>`, `meta description` "Convierte un Markdown con títulos y listas en un mapa mental interactivo, en el navegador.", `og:title`, `og:description`, `og:url` `https://neuro-map-app.vercel.app/`, `og:type website`, `lang="es"`, favicon SVG.
12. **Pruebas** (`tests/markdown.test.js`, `node:test`): raíz y niveles; sangría con tabulación; cuerpo multilínea; sin `#`; escape de `<script>`; `![x](javascript:alert(1))` no produce `<img>`; `https:` y relativas sí; negrita y cursiva; título con `<b>` queda escapado.
13. **`docs/DISENO.md`:** los tokens de la tabla, tipografía, componentes (cápsula, tarjeta, raíz, botones, editor), reglas de tema y de movimiento.

## Archivos permitidos

- `index.html`, `assets/css/app.css`, `assets/js/markdown.js`, `assets/js/mapa.js`, `assets/js/app.js`, `assets/img/favicon.svg`, `tests/markdown.test.js`, `docs/DISENO.md` (nuevos salvo `index.html`)
- Borrar `script.js` y `style.css`

## Criterios de aceptación

- [ ] `node --test tests/*.test.js` en verde y `node --check` sin errores en los tres módulos.
- [ ] `grep -rnE "googleapis|gstatic|cdnjs|font-awesome|fa-solid" index.html assets` no devuelve nada.
- [ ] `grep -rniE "lorem|TODO|FIXME" index.html assets tests` no devuelve nada.
- [ ] `grep -n "style=\"" assets/js/*.js` no devuelve nada.
- [ ] Ningún `catch` vacío.
- [ ] `git diff --stat chore/fase-0` solo muestra archivos permitidos.
