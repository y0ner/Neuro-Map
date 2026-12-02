# Brief NM-02 · Ejemplos neutrales con ilustraciones SVG propias

- **Rama:** `feat/ejemplos` · **Base:** `chore/fase-0`
- **Lee primero:** `AGENTS.md`, este brief y `datos.md` (el ejemplo actual, solo para ver el formato).
- **Objetivo:** reemplazar el ejemplo actual de Inteligencia de Negocios y sus 25 imágenes PNG (unos 17 MB, con marcas reales) por tres mapas de ejemplo neutrales, con ilustraciones SVG livianas hechas a mano en el estilo de la app.

## Formato de Markdown de la app

```markdown
# Tema central

- Rama de primer nivel
  ![Descripción de la imagen](ejemplos/img/archivo.svg) **Idea clave:** texto del cuerpo con *cursiva*.
  - Subrama
    Texto del cuerpo de la subrama.
```

- `#` es la raíz; `-` son ramas, con **2 espacios** por nivel.
- Las líneas sin guion debajo de un elemento son su cuerpo: texto, `**negrita**`, `*cursiva*` y una imagen opcional al inicio.
- Las rutas de imagen son relativas a la raíz del sitio: `ejemplos/img/<nombre>.svg`.
- Las ramas de primer nivel se reparten a derecha e izquierda; lo ideal son 4 a 6 por mapa. Cada cuerpo, una o dos frases (las tarjetas miden 250 px de ancho).

## Archivos a crear

1. **`ejemplos/guia-rapida.md`**: "Neuro-Map: guía rápida". Es el mapa que se abre por defecto y debe explicar la app con ella misma. Ramas: Escribe en Markdown (raíz `#`, ramas `-`, 2 espacios por nivel, cuerpo, negrita y cursiva, imágenes), Navega (arrastrar, zoom con rueda o pellizco, clic en una cápsula para desplegar o plegar, botón Ajustar), Edita (botón Editar, cambios en vivo), Abre y guarda (abrir un `.md` del equipo o arrastrarlo, descargar el Markdown, se guarda solo en este navegador), Exporta (PNG y SVG), Personaliza (tema claro, oscuro o del sistema) y Privacidad (todo ocurre en tu navegador, sin cuentas ni servidores). Con 3 o 4 ilustraciones.
2. **`ejemplos/ciclo-del-agua.md`**: "El ciclo del agua", tema escolar de ciencias naturales. Ramas: Evaporación, Condensación, Precipitación, Escorrentía e infiltración, Transpiración de las plantas, y Por qué importa. Datos correctos y generales (sin cifras dudosas). Con una ilustración por rama de primer nivel.
3. **`ejemplos/plan-de-proyecto.md`**: "Plan de un proyecto", genérico (por ejemplo, organizar una feria de ciencias escolar). Ramas: Objetivo, Alcance, Cronograma (con subramas por semana), Equipo y roles (roles, no nombres de personas), Recursos, Riesgos y Seguimiento. Con 3 o 4 ilustraciones.
4. **`ejemplos/img/*.svg`**: entre 12 y 16 ilustraciones planas en estilo cómic:
   - `viewBox="0 0 320 200"`, sin `width`/`height` fijos, fondo transparente o `#FFFFFF` redondeado.
   - Contorno `#111111` de 6 a 8 unidades, `stroke-linecap="round"` y `stroke-linejoin="round"`; rellenos solo de la paleta `#C2B5FC #B5DAFC #FCB5B5 #B5FCC2 #FCEAB5 #FFFFFF`.
   - Sin texto dentro, sin marcas, logotipos ni personas reconocibles, sin `<image>`, `<script>`, `<foreignObject>`, enlaces externos ni fuentes.
   - Cada archivo pesa menos de 4 KB, con nombre en minúsculas y guiones (`evaporacion.svg`).
   - Cada SVG lleva `<title>` con la descripción en español.
5. **`tests/ejemplos.test.js`** (`node:test`, solo `node:fs` y `node:path`): por cada `.md` de `ejemplos/`, que empiece con `# `, que tenga al menos 4 ramas de primer nivel, que cada `![...](ruta)` apunte a un archivo existente terminado en `.svg`, y que cada `.svg` de `ejemplos/img/` pese menos de 4096 bytes, tenga `<title>` y no contenga `<script`, `<image`, `<foreignObject`, `href="http` ni `<text`.

## Archivos a borrar

- `datos.md` y la carpeta `img/` completa.

## Archivos permitidos

- `ejemplos/guia-rapida.md`, `ejemplos/ciclo-del-agua.md`, `ejemplos/plan-de-proyecto.md`, `ejemplos/img/*.svg`, `tests/ejemplos.test.js` (todos nuevos)
- Borrar `datos.md` e `img/`

## Criterios de aceptación

- [ ] `node --test tests/ejemplos.test.js` en verde.
- [ ] `git diff --stat chore/fase-0` solo muestra archivos permitidos.
- [ ] `grep -rniE "netflix|nike|zara|fedex|starbucks|red ?bull|ford|target|amazon|apple|airbnb|uber" ejemplos` no devuelve nada.
- [ ] `du -sh ejemplos` menor de 80 KB.
- [ ] Ortografía y tildes correctas en español; sin emojis.
