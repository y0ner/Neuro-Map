# Manual operativo para agentes de IA · Neuro-Map

Rige cómo trabajan los agentes de IA en este repositorio. Si algo de este
archivo choca con una instrucción de un brief, gana este archivo.

## 1. Roles

| Rol | Quién | Qué hace |
|---|---|---|
| **Humano** | Yoner Isaza (@y0ner) | Decide, aprueba el diseño y autoriza los merges y el despliegue. |
| **Agente jefe** | Claude Code | Escribe los briefs, crea ramas y *worktrees*, revisa, corre pruebas y capturas, abre los PR y fusiona a `dev` con autorización. |
| **Agentes trabajadores** | Gemini (CLI `agy`) | Implementan **una tarea por rama**, en su propio *worktree*, tocando solo los archivos de su brief. |

## 2. Flujo (una tarea = una rama = un PR)

1. El jefe crea el *worktree* desde la base indicada en el brief.
2. El trabajador lee `docs/agentes/briefs/<id>.md` y trabaja **solo** en su *worktree*.
3. El trabajador hace commits pequeños y **no hace push**.
4. El jefe revisa (sección 4), hace push y abre el PR contra `dev`.
5. `main` solo recibe `dev` cuando el humano aprueba el despliegue.

## 3. Reglas para los trabajadores

1. **Aislamiento:** solo los "Archivos permitidos" del brief. Si hace falta otro, se detiene y lo reporta.
2. **Sin merge, push, rebase ni cambio de rama.**
3. **Puede correr:** `node --check <archivo.js>` y `node --test tests/*.test.js`. No hay red: nada de `npm install`, CDN ni fuentes remotas.
4. **Sin dependencias nuevas ni paso de compilación.** HTML, CSS y JavaScript (módulos ES) sin framework. La única librería es D3 7.9.0 en `assets/vendor/d3/` (global `d3`); no se modifica. La app debe funcionar servida por cualquier servidor estático.
5. **Sin recursos externos:** nada de Google Fonts, Font Awesome ni CDN. La tipografía está en `assets/fonts/` y los iconos son SVG en línea.
6. **Seguridad:** todo texto que venga del Markdown se escapa antes de insertarse como HTML. Las imágenes solo aceptan rutas relativas, `https:` o `data:image/`.
7. **Código completo:** sin `TODO`/`FIXME`, funciones vacías, texto de relleno (*lorem ipsum*) ni `catch` vacíos.
8. **Pruebas:** la lógica pura (parser de Markdown, escape, nombres de archivo, almacenamiento) vive en módulos sin DOM y llega con su prueba en `tests/` (`node --test`).
9. **Diseño:** colores, tamaños, bordes y sombras salen de las variables CSS de `assets/css/app.css` (`docs/DISENO.md`). Sin emojis en la interfaz, el código ni los commits.
10. **Idioma:** español en la interfaz, los comentarios y los commits. Commits en modo imperativo y sin firma de IA.

### Alcance prohibido

- Analítica, cookies, cuentas o envío del Markdown a un servidor: todo ocurre en el navegador.
- Imágenes con marcas, logotipos o personas reales en el contenido de ejemplo.

## 4. Lista de revisión de cada PR (jefe)

1. **[Aislamiento]** Solo cambió los archivos permitidos.
2. **[Integridad]** Sin `TODO`, simulaciones ni errores silenciados.
3. **[Pruebas]** `node --test tests/*.test.js` en verde.
4. **[Interfaz]** Capturas con Chrome headless a 360, 412 y 1366 px, claro y oscuro, sin errores de consola.
5. **[Criterios]** Cada criterio del brief se puede señalar en el diff.
