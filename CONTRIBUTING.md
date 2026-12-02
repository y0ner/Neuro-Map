# Contributing to Neuro-Map

English · [Resumen en español](#resumen-en-español)

Contributions are welcome for bug reports, fixes within the zero-dependency architecture, and new neutral example maps. Every change must keep the application static, local-only, and free of external dependencies.

## Reporting an issue

Open an issue describing the problem with:

- Clear steps to reproduce the behavior.
- The minimal Markdown snippet that triggers the issue.
- Browser, operating system, and viewport width (if visual), along with any console errors.

## Adding an example map

Example maps live in `ejemplos/` and must be neutral, original, and self-contained without third-party assets or real brands.

1. Create `ejemplos/<id>.md` using a lowercase hyphenated filename:
   - Start with `# ` for the root title and add at least 4 first-level `-` branches (ideally 4 to 6).
   - Keep card bodies concise in Spanish (one or two sentences per node, sized for `250 px` cards).
   - Reference illustrations using paths relative to the site root: `ejemplos/img/<name>.svg`.
2. Add custom SVG illustrations in `ejemplos/img/<name>.svg` following these rules:
   - Use `viewBox="0 0 320 200"` with no fixed `width` or `height` attributes on `<svg>`.
   - Use a transparent or rounded `#FFFFFF` background, `#111111` outlines (stroke width 6 to 8 units, `stroke-linecap="round"`, `stroke-linejoin="round"`), and fills restricted to the palette `#C2B5FC`, `#B5DAFC`, `#FCB5B5`, `#B5FCC2`, `#FCEAB5`, and `#FFFFFF` (or `none`).
   - Include a non-empty `<title>` describing the illustration in Spanish.
   - Do not include `<text>`, `<image>`, `<script>`, `<foreignObject>`, external `href="http..."` links, real logos, recognizable people, or embedded fonts.
   - Keep every SVG file under 4 KB (`4096` bytes).
3. Register the new example in `assets/js/ejemplos.js` (`EJEMPLOS` with `{ id, titulo, ruta }`) and update the expected example list in [tests/ejemplos.test.js](tests/ejemplos.test.js) if needed.

## Code and design rules

- **No dependencies or build step:** plain HTML, CSS, and vanilla JavaScript ES modules (`assets/js/`). Do not add frameworks, bundlers, npm packages, or compilation steps. D3 7.9.0 (`assets/vendor/d3/d3.min.js`) is bundled locally and must not be modified.
- **No external resources:** serve fonts (`assets/fonts/`) and assets locally; never load Google Fonts, Font Awesome, or external CDN scripts.
- **Security:** escape all Markdown text before DOM insertion (`escaparHtml` and `renderizarEnLinea` in `assets/js/markdown.js`), allow only relative paths, `https:`, or `data:image/` for image sources, and never insert filenames or Markdown text with unescaped `innerHTML`.
- **Pure logic and tests:** keep DOM-free logic (Markdown parsing, escaping, file validation, filename sanitization, storage, PNG scaling) in pure modules under `assets/js/` covered by `node --test` unit tests in `tests/`.
- **Language:** write all user-facing interface copy, code comments, and commit messages in Spanish.
- **Design tokens:** read colors, typography, spacing, borders, and shadows from CSS custom properties in `assets/css/app.css` as documented in [docs/DISENO.md](docs/DISENO.md).
- **No emojis:** never use emojis in the interface, examples, comments, documentation, or commit messages. Use inline SVGs with `stroke="currentColor"` for UI icons.
- **Complete code:** no `TODO` or `FIXME` comments, empty functions, placeholder text, or empty `catch` blocks.
- **Privacy scope:** do not add analytics, third-party cookies, user accounts, or server-side Markdown uploads.

## Running tests and checks

Run the unit test suite (Node 20 or higher):

```bash
node --test tests/*.test.js
```

Check syntax on any modified JavaScript module:

```bash
node --check assets/js/<module>.js
```

Before submitting a pull request, serve the root locally (`python3 -m http.server 8080`) and verify the layout at `360 px` and `1366 px` in both light and dark themes with no horizontal overflow or console errors.

## Commit and pull request style

- Branch from `dev` and open pull requests against `dev` (`main` is updated only when a release is approved).
- Write commit messages in Spanish using the imperative mood, with no conventional-commit prefixes (such as `feat:` or `docs:`), no emojis, and no AI attribution footers.
- Keep commits small and focused, and fill out [.github/pull_request_template.md](.github/pull_request_template.md) when opening a pull request against `dev`.

## Resumen en español

- **Reportar errores:** abre un issue con los pasos exactos para reproducirlo y el fragmento mínimo de Markdown que falla, indicando navegador y ancho de pantalla si es visual.
- **Agregar un ejemplo:** crea `ejemplos/<id>.md` (empieza con `# `, mínimo 4 ramas de primer nivel, contenido neutral en español), añade sus ilustraciones en `ejemplos/img/` (`viewBox="0 0 320 200"`, paleta pastel, sin `<text>`, con `<title>` en español y menos de 4 KB), regístralo en `assets/js/ejemplos.js` y actualiza [tests/ejemplos.test.js](tests/ejemplos.test.js) si corresponde.
- **Reglas de código y diseño:** HTML, CSS y módulos ES sin dependencias ni compilación; sin recursos externos; escapar todo texto del Markdown; lógica pura sin DOM con pruebas en `tests/`; interfaz en español; tokens de `docs/DISENO.md`; cero emojis y sin bloques `catch` vacíos.
- **Comprobaciones antes del PR:** ejecuta `node --test tests/*.test.js`, `node --check` sobre los módulos cambiados y revisa la interfaz a `360 px` y `1366 px` en tema claro y oscuro.
- **Commits y PR:** ramas y Pull Requests contra `dev`; commits pequeños en español, en modo imperativo, sin prefijos, sin emojis y sin firma de IA; completa [.github/pull_request_template.md](.github/pull_request_template.md).
