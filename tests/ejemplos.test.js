import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '..');
const DIR_EJEMPLOS = path.join(RAIZ, 'ejemplos');
const DIR_IMG = path.join(DIR_EJEMPLOS, 'img');
const PALETA_RELLENOS = new Set([
  '#C2B5FC',
  '#B5DAFC',
  '#FCB5B5',
  '#B5FCC2',
  '#FCEAB5',
  '#FFFFFF',
  'none',
]);

const archivosMd = fs
  .readdirSync(DIR_EJEMPLOS)
  .filter((nombre) => nombre.endsWith('.md'))
  .sort();

const archivosSvg = fs
  .readdirSync(DIR_IMG)
  .filter((nombre) => nombre.endsWith('.svg'))
  .sort();

test('existen los tres mapas de ejemplo esperados', () => {
  assert.deepEqual(archivosMd, [
    'ciclo-del-agua.md',
    'guia-rapida.md',
    'plan-de-proyecto.md',
  ]);
});

for (const archivo of archivosMd) {
  const rutaMd = path.join(DIR_EJEMPLOS, archivo);
  const contenido = fs.readFileSync(rutaMd, 'utf8');

  test(`${archivo} empieza con "# " y tiene al menos 4 ramas de primer nivel`, () => {
    assert.ok(contenido.startsWith('# '), `${archivo} debe iniciar con "# "`);
    const ramasPrimerNivel = contenido
      .split(/\r?\n/)
      .filter((linea) => /^- \S/.test(linea));
    assert.ok(
      ramasPrimerNivel.length >= 4,
      `${archivo} tiene ${ramasPrimerNivel.length} ramas de primer nivel; se esperan al menos 4`
    );
  });

  test(`${archivo} apunta solo a ilustraciones .svg existentes`, () => {
    const coincidencias = [...contenido.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)];
    assert.ok(coincidencias.length >= 1, `${archivo} debe incluir ilustraciones`);

    for (const [, rutaImagen] of coincidencias) {
      assert.ok(
        rutaImagen.endsWith('.svg'),
        `La ruta "${rutaImagen}" en ${archivo} debe terminar en .svg`
      );
      const rutaAbsoluta = path.resolve(RAIZ, rutaImagen);
      assert.ok(
        fs.existsSync(rutaAbsoluta) && fs.statSync(rutaAbsoluta).isFile(),
        `No existe el archivo "${rutaImagen}" referenciado en ${archivo}`
      );
    }
  });
}

test('existen entre 12 y 16 ilustraciones SVG en ejemplos/img', () => {
  assert.ok(
    archivosSvg.length >= 12 && archivosSvg.length <= 16,
    `Hay ${archivosSvg.length} SVG; se esperan entre 12 y 16`
  );
});

for (const archivo of archivosSvg) {
  const rutaSvg = path.join(DIR_IMG, archivo);
  const peso = fs.statSync(rutaSvg).size;
  const contenido = fs.readFileSync(rutaSvg, 'utf8');

  test(`${archivo} cumple peso, estructura, seguridad y paleta`, () => {
    assert.ok(peso < 4096, `${archivo} pesa ${peso} bytes (máximo 4095)`);
    assert.match(
      contenido,
      /<title>[^<]+<\/title>/,
      `${archivo} debe incluir un <title> no vacío`
    );

    const etiquetaSvg = contenido.match(/<svg\b[^>]*>/)?.[0] ?? '';
    assert.ok(
      etiquetaSvg.includes('viewBox="0 0 320 200"'),
      `${archivo} debe usar viewBox="0 0 320 200"`
    );
    assert.equal(
      /\b(?:width|height)=/i.test(etiquetaSvg),
      false,
      `${archivo} no debe tener width ni height fijos en <svg>`
    );

    const patronesProhibidos = [
      /<script/i,
      /<image/i,
      /<foreignObject/i,
      /href\s*=\s*["']http/i,
      /<text/i,
    ];
    for (const patron of patronesProhibidos) {
      assert.equal(
        patron.test(contenido),
        false,
        `${archivo} contiene un elemento o enlace prohibido (${patron})`
      );
    }

    const rellenos = [...contenido.matchAll(/\bfill="([^"]+)"/g)].map((m) => m[1]);
    for (const relleno of rellenos) {
      assert.ok(
        PALETA_RELLENOS.has(relleno),
        `${archivo} usa un relleno fuera de paleta: ${relleno}`
      );
    }
  });
}
