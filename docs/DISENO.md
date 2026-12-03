# Guía de diseño · Neuro-Map

Neuro-Map conserva una estética de **cómic sobre papel**: tipografía manuscrita, bordes negros gruesos, sombras duras sin desenfoque y cápsulas pastel de alto contraste. Todos los valores visuales residen como variables CSS en `assets/css/app.css`.

## 1. Tokens de color

| Token | Claro | Oscuro | Uso |
| :--- | :--- | :--- | :--- |
| `--paper` | `#F6F6F9` | `#16171C` | Fondo del lienzo, barra superior y pie del editor |
| `--paper-translucent` | `rgba(246, 246, 249, 0.9)` | `rgba(22, 23, 28, 0.9)` | Fondo de la capa al arrastrar archivos |
| `--surface` | `#FFFFFF` | `#22242B` | Tarjetas de cuerpo, botones, editor e indicador `+`/`−` |
| `--ink` | `#111111` | `#ECEAF2` | Texto principal e iconos (`currentColor`) |
| `--ink-muted` | `#555555` | `#A9ABB6` | Texto de ayuda y metadatos |
| `--line` | `#111111` | `#ECEAF2` | Bordes de UI, tarjetas de cuerpo, imágenes y conectores |
| `--shadow` | `#111111` | `rgba(0, 0, 0, 0.9)` | Sombra dura desplazada |
| `--root` | `#FCEAB5` | `#FCEAB5` | Relleno del nodo raíz |
| `--branch-1` | `#C2B5FC` | `#C2B5FC` | Relleno de cápsula rama 1 (lila) |
| `--branch-2` | `#B5DAFC` | `#B5DAFC` | Relleno de cápsula rama 2 (celeste) |
| `--branch-3` | `#FCB5B5` | `#FCB5B5` | Relleno de cápsula rama 3 (coral) |
| `--branch-4` | `#B5FCC2` | `#B5FCC2` | Relleno de cápsula rama 4 (menta) |
| `--branch-5` | `#FCEAB5` | `#FCEAB5` | Relleno de cápsula rama 5 (crema) |
| `--on-pastel` | `#111111` | `#111111` | Texto sobre cápsulas pastel y nodo raíz |
| `--pastel-line` | `#111111` | `#111111` | Borde de cápsulas pastel y nodo raíz |
| `--img-paper` | `#FFFFFF` | `#FFFFFF` | Fondo claro para preservar el contraste de ilustraciones con trazo negro |

## 2. Tipografía

- **Familia principal (`--font-family`):** `'Patrick Hand', cursive, sans-serif`, servida de forma local desde `assets/fonts/patrick-hand-latin.woff2` y `assets/fonts/patrick-hand-latin-ext.woff2` con `font-display: swap` y rangos Unicode `latin` y `latin-ext`.
- **Escala principal:**
  - Nodo raíz (`--font-root`): `30px` en mayúsculas y negrita.
  - Cápsula de rama (`--font-pill`): `18px` en mayúsculas y negrita.
  - Cuerpo de tarjeta (`--font-body`): `15px` con interlineado `1.4`.
  - Código en ayuda del editor (`--font-mono`): monoespaciada del sistema.

## 3. Componentes

- **Barra superior (`.top-bar`):** fila única desde `320 px` de ancho, fondo `--paper` y borde inferior `--line` de `3 px`. Izquierda con logotipo SVG en línea y título `Neuro-Map`; derecha con `#controls` (`Archivo`, `Ajustar`, `Tema`, `Editar`). Debajo de `560 px`, los botones ocultan visualmente el texto (manteniéndolo accesible para lectores de pantalla) y garantizan al menos `44 × 44 px`. Debajo de `380 px`, oculta visualmente el texto `Neuro-Map` (conservándolo para lectores de pantalla) y deja el logotipo para mantener los cuatro botones en una fila a `320 px`.
- **Botón y menú "Archivo" (`.menu-archivo`):** botón `#btn-archivo` con icono de carpeta, `aria-haspopup="menu"`, `aria-expanded` y `aria-controls`. Abre un panel anclado bajo el botón (alineado al borde derecho en pantallas menores de `560 px` para no desbordar a `320 px`), con fondo `--surface`, borde `--line` de `3 px` y sombra `--shadow-card`. Contiene el rótulo no interactivo `Ejemplos`, las tres entradas de `EJEMPLOS`, separador, `Abrir archivo…`, `Descargar Markdown`, separador, `Exportar PNG` y `Exportar SVG`, cada ítem como `<button role="menuitem">` con icono SVG en línea (`stroke="currentColor"`). Se navega con flechas arriba/abajo (foco inicial al primer ítem) y se cierra con `Esc` (devolviendo el foco al botón), clic fuera o al elegir un ítem.
- **Capa de arrastrar y soltar (`.drop-overlay`):** capa a pantalla completa con fondo `--paper-translucent`, borde discontinuo `4 px` en `--line` y texto `"Suelta tu archivo .md para abrirlo"`. Se muestra únicamente cuando `dataTransfer.types` incluye `Files` y desaparece al soltar, salir de la ventana o pulsar `Esc`.
- **Avisos (`.aviso-estado`):** región `role="status"` con `aria-live="polite"` centrada en la parte inferior encima del lienzo, con estilo de cómic (`--surface`, borde `--line` de `3 px`, sombra `--shadow-card`), visible durante `4 s` para mensajes de apertura, validación de archivos y resultados de exportación.
- **Botones (`.btn`, `.btn-cerrar`):** fondo `--surface`, texto `--ink`, borde `3 px solid var(--line)`, sombra `--shadow-sm` (`2px 2px 0 var(--shadow)`), iconos SVG en línea con `stroke="currentColor"`. Estados `:hover`, `:active` y `:focus-visible`.
- **Nodo raíz (`.root-card`):** fondo `--root`, texto `--on-pastel`, borde `4 px solid var(--pastel-line)`, radio `24 px`, sombra `--shadow-root` (`6px 6px 0 var(--shadow)`), ancho máximo `240 px` con salto de línea automático.
- **Cápsula de rama (`.comic-header`):** asigna color cíclico con `.rama-1` a `.rama-5`, texto `--on-pastel`, borde `3 px solid var(--pastel-line)`, radio `20 px`, `white-space: normal` acotado a `--card-width` (`250 px`). Si es desplegable, usa `<button>` con `aria-label="Desplegar"` o `"Plegar"` y muestra `.expand-indicator` (`+` o `−`) con clases CSS.
- **Tarjeta de cuerpo (`.comic-body`):** solo se renderiza cuando el nodo tiene contenido en el Markdown (las hojas sin cuerpo muestran únicamente la cápsula). Fondo `--surface`, texto `--ink`, borde `3 px solid var(--line)`, radio `12 px`, ancho `250 px`, sombra `--shadow-card` (`4px 4px 0 var(--shadow)`). Imágenes con `max-height: 140px`, `object-fit: contain`, borde `2 px solid var(--line)` y `loading="lazy"`.
- **Conectores (`.link`, `#flecha`):** curvas Bézier cúbicas de `4 px` en `--line` con punta de flecha en el mismo token.
- **Editor (`.editor-dialog`):** elemento `<dialog>` nativo con foco inicial en `#markdown-input`, cierre con botón o tecla `Esc`, actualización en vivo con espera de `400 ms` y vista a pantalla completa por debajo de `640 px`.

## 4. Reglas de tema

1. El botón de tema alterna en orden **Sistema → Claro → Oscuro**.
2. La preferencia se persiste en `localStorage` bajo `neuromap:tema` y se aplica en `<head>` antes del primer pintado mediante `data-theme` en `<html>` (`claro` u `oscuro`), evitando destellos.
3. Si falla el acceso a `localStorage`, se registra advertencia y se usa el modo del sistema (`prefers-color-scheme`).
4. Las etiquetas `<meta name="theme-color">` acompañan los colores `#F6F6F9` (claro) y `#16171C` (oscuro).
5. En modo oscuro, las cápsulas pastel y la raíz mantienen sus rellenos originales con texto y borde `#111111`; el resto de la interfaz usa `--surface`, `--ink`, `--line` y `--shadow`.

## 5. Reglas de movimiento

- Con `@media (prefers-reduced-motion: reduce)`, las transiciones y animaciones CSS se fijan en `0ms` y las transiciones de D3 (despliegue/plegado de ramas y `ajustarVista`) usan duración `0`.
- El primer renderizado llama a `ajustarVista({ animar: false })` para centrar el mapa con `32 px` de margen (escala entre `0.2` y `1`); el botón **Ajustar** anima en `600 ms` salvo que el usuario prefiera movimiento reducido.

## 6. Reglas de exportación

1. **Qué se exporta:** el mapa visible en su estado actual (ramas desplegadas o plegadas), completo aunque exceda el área de pantalla, tomando `getBBox()` de `.mapa-grupo` más `32 px` de margen por lado.
2. **Fondo y tema:** el SVG exportado incluye un `<rect>` de fondo con el color resuelto de `--paper`, incrusta `assets/css/app.css` con las fuentes `Patrick Hand` convertidas a `data:font/woff2;base64,...`, convierte las imágenes de tarjetas que no sean `data:` a data URL (omitiendo las que fallen con aviso al usuario) y añade una regla `svg { ... }` al final con todos los tokens activos de `document.documentElement` para conservar el tema claro u oscuro sin depender de `data-theme`.
3. **Escala del PNG:** se exporta a escala `2` por defecto y se reduce proporcionalmente mediante `calcularEscalaPng` cuando el mapa supera `8192 px` de ancho o alto, deshabilitando los botones de exportación mientras dura el proceso.
