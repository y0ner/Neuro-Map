# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-12-02

### Added

- Pure Markdown outline parser (`assets/js/markdown.js`) supporting a `#` root heading, `-` branches with 2-space indentation per level (tabs counted as 2 spaces), multiline card bodies, `**bold**`, `*italic*`, and images.
- Interactive D3 mind map renderer (`assets/js/mapa.js`) with drag panning, wheel and pinch zoom (`0.15×` to `3×`), balanced right/left top-level branch layout, click-to-toggle expansion (branches below the first level start collapsed), and Fit (*Ajustar*) view framing.
- Live Markdown editor dialog (`<dialog>`) that redraws the map `400 ms` after typing stops, expanding to full screen below `640 px`.
- *Archivo* (File) menu to switch between example maps, open `.md`, `.markdown`, or `.txt` files up to `1 MB` (via picker, drag-and-drop, or `Ctrl`/`Cmd` + `O`), download the current Markdown (`Ctrl`/`Cmd` + `S`), and confirm before replacing unsaved edits.
- Automatic local browser saving in `localStorage` (`neuromap:v1:markdown` and `neuromap:tema`) with no accounts, analytics, or third-party cookies.
- Map export to 2× PNG (up to `8192 px` per side) and standalone SVG with embedded Patrick Hand font, active theme CSS tokens, and inlined card images.
- Three neutral example maps in `ejemplos/` (*Guía rápida*, *El ciclo del agua*, and *Plan de un proyecto*) with 14 custom comic-style SVG illustrations in `ejemplos/img/`.
- System, Light, and Dark theme switcher with flash-free startup and `prefers-reduced-motion` support.
- Accessible button labels, keyboard navigation in the *Archivo* menu, live status notices (`role="status"`), and `node --test` unit test suites in `tests/`.
- Project documentation (`README.md`, `README.es.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `docs/DISENO.md`, `THIRD_PARTY_NOTICES.md`) and Vercel exclusion configuration (`.vercelignore`).

### Changed

- Rewrote the application into modular ES JavaScript (`assets/js/`) with no build step, bundling D3 7.9.0 locally in `assets/vendor/d3/d3.min.js`.
- Replaced external font and icon loading with locally hosted Patrick Hand `.woff2` fonts (`assets/fonts/`), inline SVG icons, centralized CSS design tokens (`assets/css/app.css`), and a unified node card template.
- Redesigned the top bar to stay on a single row down to `320 px` with `44 × 44 px` minimum touch targets on mobile viewports.

### Removed

- Remote loading of Google Fonts and Font Awesome from external CDNs.
- The original sample map and its PNG image folder, replaced by three neutral example maps with lightweight custom SVG illustrations.
- Filler text on leaf nodes that have no body content.

### Security

- Escaped all Markdown node titles, body text, and image `alt` attributes before inserting HTML into the DOM (`escaparHtml` and `renderizarEnLinea`).
- Enforced an image `src` allowlist accepting only relative paths, `https:`, and `data:image/`, leaving `javascript:`, `http:`, protocol-relative paths, and other schemes as escaped text.

[Unreleased]: https://github.com/y0ner/Neuro-Map/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/y0ner/Neuro-Map/releases/tag/v1.0.0
