<div align="center">
  <img src="assets/img/favicon.svg" alt="Neuro-Map icon" width="96" />
  <h2>Neuro-Map</h2>
  <h4>Turn a Markdown outline into an interactive mind map, right in your browser.</h4>
  <p><a href="https://neuro-map-app.vercel.app"><strong>Open the web app</strong></a></p>
  <p>
    <a href="https://github.com/y0ner/Neuro-Map/releases/latest"><img src="https://img.shields.io/github/v/release/y0ner/Neuro-Map?label=Release" alt="Release" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/y0ner/Neuro-Map" alt="License: MIT" /></a>
  </p>
  <p>English · <a href="README.es.md">Español</a></p>
  <p>
    <a href="#screenshots">Screenshots</a> &bull;
    <a href="#features">Features</a> &bull;
    <a href="#markdown-format">Markdown format</a> &bull;
    <a href="#privacy">Privacy</a> &bull;
    <a href="#running-locally">Running locally</a> &bull;
    <a href="#contributing">Contributing</a> &bull;
    <a href="#license">License</a>
  </p>
  <p>
    <a href="https://neuro-map-app.vercel.app">Website</a> ·
    <a href="https://github.com/y0ner/Neuro-Map/releases">Releases</a> ·
    <a href="CHANGELOG.md">Changelog</a>
  </p>
  <p>Current version: <strong>1.0.0</strong> &mdash; <a href="CHANGELOG.md">release notes</a></p>
</div>

---

## Screenshots

<p align="center">
  <img src="docs/screenshots/feature-graphic.png" width="820" alt="Neuro-Map on desktop and phone" />
</p>

<p align="center">
  <img src="docs/screenshots/mobile/1.png" width="200" alt="Quick guide map on a phone, light theme" />
  <img src="docs/screenshots/mobile/2.png" width="200" alt="Expanded branch with illustrated cards" />
  <img src="docs/screenshots/mobile/3.png" width="200" alt="Live Markdown editor" />
  <img src="docs/screenshots/mobile/4.png" width="200" alt="File menu: examples, open, download and export" />
  <br/>
  <img src="docs/screenshots/mobile/5.png" width="200" alt="Water cycle example" />
  <img src="docs/screenshots/mobile/6.png" width="200" alt="Project plan example, dark theme" />
  <img src="docs/screenshots/mobile/7.png" width="200" alt="Quick guide map, dark theme" />
  <img src="docs/screenshots/mobile/8.png" width="200" alt="Editor in dark theme" />
</p>

<p align="center">
  <img src="docs/screenshots/desktop/1.png" width="410" alt="Quick guide with branches expanded, light theme" />
  <img src="docs/screenshots/desktop/2.png" width="410" alt="Water cycle example, dark theme" />
  <br/>
  <img src="docs/screenshots/desktop/3.png" width="410" alt="Editing the Markdown with the map behind" />
  <img src="docs/screenshots/desktop/4.png" width="410" alt="Project plan with the File menu open, dark theme" />
</p>

<p align="center"><em>Screenshots of the web app taken with headless Chrome at 412 px and 1366 px.</em></p>

## About

Neuro-Map is a static web app that reads a Markdown outline written with a `#` heading and `-` lists and renders an interactive mind map. The heading becomes the central node, first-level branches are arranged on the right and left sides, and each branch can hold a card with formatted text and an illustration.

Everything runs in your browser using HTML, CSS, and vanilla ES modules with no build step. The only library is D3 7.9.0, bundled directly in the repository with no external font or icon requests.

## Features

| Function | Details |
| :--- | :--- |
| Markdown format | `#` heading for the root, `-` branches indented with 2 spaces per level (tabs count as 2 spaces), card body text, `**bold**`, `*italic*`, and images. |
| Interactive map | Drag to pan, zoom with mouse wheel or pinch (`0.15×` to `3×`), click a branch pill to expand or collapse; levels below the first start collapsed; *Ajustar* (Fit) button frames the full map. |
| Live editor | Native dialog for editing the Markdown outline; the map redraws 400 ms after you stop typing. |
| Open and save | Open `.md`, `.markdown`, or `.txt` files up to 1 MB via the button or drag-and-drop; download the Markdown; automatic browser saving; confirmation prompt before replacing unsaved changes. Shortcuts: `Ctrl`/`Cmd` + `O` and `Ctrl`/`Cmd` + `S`. |
| Export | Export the full map as currently displayed with the active theme as a 2× PNG (up to 8192 px per side) or a standalone SVG with embedded font and images. |
| Examples | Three built-in maps with custom SVG illustrations: *Guía rápida* (opens by default and explains the app), *El ciclo del agua*, and *Plan de un proyecto*. |
| Theme | System, Light, and Dark modes with flash-free startup before first paint. |
| Mobile | Single-row top bar starting at 320 px, 44 × 44 px minimum button targets, and full-screen editor below 640 px. |
| Accessibility | Accessible names on all buttons, keyboard navigation in the *Archivo* (File) menu, and `prefers-reduced-motion` support. |
| Security | All Markdown text is HTML-escaped; image `src` attributes only allow relative paths, `https:`, or `data:image/`. |

## Markdown format

```markdown
# Study plan

- Core concepts
  ![Notebook with mind map outline](ejemplos/img/escribir-markdown.svg) **Main idea:** summarize each topic in one or two sentences.
  - Subtopic
    Indented two spaces under the parent branch, with *emphasis* when needed.
- Practice exercises
- Review schedule
```

- **Root (`# `):** the first `# ` line sets the central node title. If omitted, it defaults to `Mapa mental`.
- **Branches and indentation (`-`):** each `-` item creates a branch; indent 2 spaces per level (tabs count as 2 spaces). Empty items are ignored.
- **Body:** consecutive non-empty lines without `-` or `#` beneath an item form its card body, joined by spaces. Items without body lines show only the branch pill.
- **Styles:** supports `**bold**`, `*italic*`, and `![alt](path)`. All Markdown text is escaped before rendering.
- **Allowed images:** accepts relative paths (such as `ejemplos/img/escribir-markdown.svg`), `https:`, and `data:image/`. Unsafe schemes like `javascript:` or plain `http:` remain as escaped text.
- **Left and right split:** first-level branches are split between the right and left sides of the central node.
- **Initial state:** first-level branches start visible; nested branches below the first level start collapsed and toggle on click.

See [ejemplos/](ejemplos/) for complete mind map files (`guia-rapida.md`, `ciclo-del-agua.md`, and `plan-de-proyecto.md`).

## Privacy

- No user accounts, analytics scripts, or third-party cookies.
- Your Markdown outline and theme choice are stored only in your browser's `localStorage` (`neuromap:v1:markdown` and `neuromap:tema`).
- Opened files are read locally in the browser and never uploaded to any server.
- All fonts (`assets/fonts/`) and scripts (`assets/vendor/d3/d3.min.js`) are served from the site itself with no CDN requests.
- The only possible outbound request occurs if you write an external `https:` image URL in your own Markdown.

## Running locally

ES modules and `fetch` calls for examples do not work over `file://`. Serve the repository root with any static HTTP server:

```bash
git clone https://github.com/y0ner/Neuro-Map.git
cd Neuro-Map
python3 -m http.server 8080
```

Open `http://localhost:8080` in your browser.

To run the unit tests (requires Node 20 or higher):

```bash
node --test tests/*.test.js
```

Production deploys as a static site on Vercel with no build step; [`.vercelignore`](.vercelignore) excludes tests and documentation files.

## Contributing

Contributions are welcome for bug reports, fixes within the zero-dependency architecture, and new neutral example maps. See [CONTRIBUTING.md](CONTRIBUTING.md) for code rules, SVG illustration guidelines, verification checks, and commit conventions.

## How it was built

A lead agent (Claude Code) wrote the task briefs ([docs/agentes/briefs/](docs/agentes/briefs/)), reviewed each pull request, fixed issues, and captured the screenshots with headless Chrome. Gemini worker agents implemented each task in its own branch and git worktree. The application builds on an earlier prototype by the same author, rewritten into ES modules with no external resources and new example maps.

## License

- **Source code and custom SVG illustrations (`ejemplos/img/`):** [MIT License](LICENSE).
- **D3 7.9.0 (`assets/vendor/d3/d3.min.js`):** ISC License ([assets/vendor/d3/LICENSE](assets/vendor/d3/LICENSE)).
- **Patrick Hand font (`assets/fonts/`):** SIL Open Font License 1.1 ([assets/fonts/OFL.txt](assets/fonts/OFL.txt)).
- **Third-party provenance and hashes:** see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
