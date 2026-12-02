<div align="center">
  <img src="assets/img/favicon.svg" alt="Icono de Neuro-Map" width="96" />
  <h2>Neuro-Map</h2>
  <h4>Convierte un esquema en Markdown en un mapa mental interactivo, en tu navegador.</h4>
  <p><a href="https://neuro-map-app.vercel.app"><strong>Abrir la web</strong></a></p>
  <p>
    <a href="https://github.com/y0ner/Neuro-Map/releases/latest"><img src="https://img.shields.io/github/v/release/y0ner/Neuro-Map?label=Release" alt="Versión" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/y0ner/Neuro-Map" alt="Licencia: MIT" /></a>
  </p>
  <p><a href="README.md">English</a> · Español</p>
  <p>
    <a href="#capturas">Capturas</a> &bull;
    <a href="#funciones">Funciones</a> &bull;
    <a href="#formato-del-markdown">Formato del Markdown</a> &bull;
    <a href="#privacidad">Privacidad</a> &bull;
    <a href="#ejecución-local">Ejecución local</a> &bull;
    <a href="#contribuir">Contribuir</a> &bull;
    <a href="#licencia">Licencia</a>
  </p>
  <p>
    <a href="https://neuro-map-app.vercel.app">Sitio web</a> ·
    <a href="https://github.com/y0ner/Neuro-Map/releases">Versiones</a> ·
    <a href="CHANGELOG.md">Historial de cambios</a>
  </p>
  <p>Versión actual: <strong>1.0.0</strong> &mdash; <a href="CHANGELOG.md">notas de la versión</a></p>
</div>

---

## Capturas

<p align="center">
  <img src="docs/screenshots/feature-graphic.png" width="820" alt="Neuro-Map en escritorio y celular" />
</p>

<p align="center">
  <img src="docs/screenshots/mobile/1.png" width="200" alt="Mapa de la guía rápida en el celular, tema claro" />
  <img src="docs/screenshots/mobile/2.png" width="200" alt="Rama desplegada con tarjetas ilustradas" />
  <img src="docs/screenshots/mobile/3.png" width="200" alt="Editor de Markdown en vivo" />
  <img src="docs/screenshots/mobile/4.png" width="200" alt="Menú Archivo: ejemplos, abrir, descargar y exportar" />
  <br/>
  <img src="docs/screenshots/mobile/5.png" width="200" alt="Ejemplo del ciclo del agua" />
  <img src="docs/screenshots/mobile/6.png" width="200" alt="Ejemplo del plan de proyecto, tema oscuro" />
  <img src="docs/screenshots/mobile/7.png" width="200" alt="Mapa de la guía rápida, tema oscuro" />
  <img src="docs/screenshots/mobile/8.png" width="200" alt="Editor en tema oscuro" />
</p>

<p align="center">
  <img src="docs/screenshots/desktop/1.png" width="410" alt="Guía rápida con ramas desplegadas, tema claro" />
  <img src="docs/screenshots/desktop/2.png" width="410" alt="Ejemplo del ciclo del agua, tema oscuro" />
  <br/>
  <img src="docs/screenshots/desktop/3.png" width="410" alt="Edición del Markdown con el mapa detrás" />
  <img src="docs/screenshots/desktop/4.png" width="410" alt="Plan de proyecto con el menú Archivo abierto, tema oscuro" />
</p>

<p align="center"><em>Capturas de la aplicación web tomadas con Chrome headless a 412 px y 1366 px.</em></p>

## Acerca de

Neuro-Map es una web estática que lee un documento en Markdown con un título `#` y listas `-` y dibuja un mapa mental interactivo. El título es el nodo central, las ramas de primer nivel se reparten a derecha e izquierda y cada rama puede llevar una tarjeta con texto e imagen.

Todo ocurre en el navegador con HTML, CSS y módulos ES, sin paso de compilación. La única librería es D3 7.9.0, incluida en el repositorio sin peticiones a recursos externos.

## Funciones

| Función | Detalle |
| :--- | :--- |
| Formato Markdown | Raíz `#`, ramas `-` con 2 espacios por nivel (las tabulaciones cuentan como 2 espacios), cuerpo, `**negrita**`, `*cursiva*` e imágenes. |
| Mapa interactivo | Arrastrar para mover, zoom con rueda o pellizco (de 0.15× a 3×), clic en una cápsula para desplegar o plegar; por debajo del primer nivel las ramas arrancan plegadas; botón *Ajustar* para encuadrar todo el mapa. |
| Editor en vivo | Diálogo con el Markdown; el mapa se redibuja 400 ms después de dejar de escribir. |
| Abrir y guardar | Abrir `.md`, `.markdown` o `.txt` de hasta 1 MB con el botón o arrastrándolo; descargar el Markdown; guardado automático en el navegador; aviso antes de reemplazar cambios sin descargar. Atajos `Ctrl`/`Cmd` + `O` y `Ctrl`/`Cmd` + `S`. |
| Exportar | PNG al doble de resolución (hasta 8192 px por lado) y SVG con la tipografía y las imágenes incrustadas; el mapa completo tal como se ve, con el tema activo. |
| Ejemplos | *Guía rápida* (se abre por defecto y explica la app), *El ciclo del agua* y *Plan de un proyecto*, con ilustraciones SVG propias. |
| Tema | Sistema, Claro y Oscuro, sin destello al cargar. |
| Celular | Barra en una sola fila desde 320 px, botones de al menos 44 × 44 px y editor a pantalla completa por debajo de 640 px. |
| Accesibilidad | Botones con nombre accesible, menú *Archivo* operable con teclado y soporte para `prefers-reduced-motion`. |
| Seguridad | El texto del Markdown se escapa siempre; las imágenes solo aceptan rutas relativas, `https:` o `data:image/`. |

## Formato del Markdown

```markdown
# Plan de estudio

- Conceptos clave
  ![Cuaderno con esquema de mapa mental](ejemplos/img/escribir-markdown.svg) **Idea central:** resume cada tema en una o dos frases cortas.
  - Subtema
    Con sangría de dos espacios bajo su rama padre y texto en *cursiva* si hace falta.
- Ejercicios prácticos
- Repaso semanal
```

- **Raíz (`# `):** la primera línea con `# ` define el título del nodo central. Si falta, se usa `Mapa mental`.
- **Ramas y sangría (`-`):** cada ítem `-` crea una rama; la sangría usa 2 espacios por nivel (las tabulaciones cuentan como 2 espacios). Los ítems vacíos se ignoran.
- **Cuerpo:** las líneas seguidas sin `-` ni `#` debajo de un ítem forman el texto de su tarjeta, unidas con espacio. Si no tienen cuerpo, se muestra solo la cápsula.
- **Estilos:** admite `**negrita**`, `*cursiva*` e imágenes `![alt](ruta)`. Todo texto proveniente del Markdown se escapa antes de renderizarse.
- **Imágenes permitidas:** solo rutas relativas (como `ejemplos/img/escribir-markdown.svg`), `https:` o `data:image/`. Esquemas como `javascript:` o `http:` quedan como texto escapado.
- **Reparto:** las ramas de primer nivel se reparten a derecha e izquierda alrededor del nodo central.
- **Plegado inicial:** las ramas de primer nivel arrancan visibles; las ramas por debajo del primer nivel arrancan plegadas y se alternan con clic.

Consulta [ejemplos/](ejemplos/) para ver mapas completos (`guia-rapida.md`, `ciclo-del-agua.md` y `plan-de-proyecto.md`).

## Privacidad

- Sin cuentas, sin analítica y sin cookies.
- El Markdown y el tema elegido se guardan únicamente en el `localStorage` del navegador (`neuromap:v1:markdown` y `neuromap:tema`).
- Los archivos abiertos se leen en el navegador y no se envían a ningún servidor.
- Fuentes (`assets/fonts/`) y scripts (`assets/vendor/d3/d3.min.js`) se sirven desde el propio sitio, sin CDN.
- La única petición externa posible es una imagen `https:` que el propio usuario escriba en su Markdown.

## Ejecución local

Los módulos ES y las peticiones `fetch` de los ejemplos no funcionan con `file://`. Sirve la raíz del repositorio con cualquier servidor HTTP estático:

```bash
git clone https://github.com/y0ner/Neuro-Map.git
cd Neuro-Map
python3 -m http.server 8080
```

Abre `http://localhost:8080` en el navegador.

Para ejecutar las pruebas unitarias (requiere Node 20 o superior):

```bash
node --test tests/*.test.js
```

En producción se despliega como sitio estático en Vercel, sin paso de compilación; [`.vercelignore`](.vercelignore) excluye las pruebas y la documentación.

## Contribuir

Se reciben aportes para reportar fallos, corregir errores dentro de la arquitectura sin dependencias o sumar nuevos mapas de ejemplo neutrales. Consulta [CONTRIBUTING.md](CONTRIBUTING.md) para ver las reglas de código, los requisitos de las ilustraciones SVG, las pruebas y las pautas de commits.

## Cómo se construyó

Un agente jefe (Claude Code) escribió los briefs ([docs/agentes/briefs/](docs/agentes/briefs/)), revisó cada PR, corrigió errores y tomó las capturas con Chrome headless. Agentes trabajadores de Gemini implementaron cada tarea en su propia rama y *worktree*. Parte de un prototipo anterior del mismo autor, reescrito en módulos ES, sin recursos externos y con ejemplos nuevos.

## Licencia

- **Código fuente e ilustraciones propias (`ejemplos/img/`):** [Licencia MIT](LICENSE).
- **D3 7.9.0 (`assets/vendor/d3/d3.min.js`):** licencia ISC ([assets/vendor/d3/LICENSE](assets/vendor/d3/LICENSE)).
- **Fuente Patrick Hand (`assets/fonts/`):** SIL Open Font License 1.1 ([assets/fonts/OFL.txt](assets/fonts/OFL.txt)).
- **Avisos de terceros y huellas de verificación:** ver [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
