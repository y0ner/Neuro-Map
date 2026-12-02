import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escaparHtml,
  esSrcPermitido,
  parsearMarkdown,
  renderizarEnLinea,
} from '../assets/js/markdown.js';

test('parsea raíz y múltiples niveles con sangría de 2 espacios', () => {
  const md = [
    '# Tema principal',
    '',
    '- Rama uno',
    '  - Subrama A',
    '    - Hoja X',
    '  - Subrama B',
    '- Rama dos',
  ].join('\n');

  const arbol = parsearMarkdown(md);
  assert.equal(arbol.name, 'Tema principal');
  assert.equal(arbol.body, '');
  assert.equal(arbol.children.length, 2);
  assert.equal(arbol.children[0].name, 'Rama uno');
  assert.equal(arbol.children[0].children.length, 2);
  assert.equal(arbol.children[0].children[0].children[0].name, 'Hoja X');
  assert.equal('children' in arbol.children[0].children[0].children[0], false);
  assert.equal('children' in arbol.children[1], false);
});

test('acepta sangría con tabulaciones equivalentes a 2 espacios', () => {
  const md = [
    '# Tabulaciones',
    '- Nivel 0',
    '\t- Nivel 1',
    '\t\t- Nivel 2',
  ].join('\n');

  const arbol = parsearMarkdown(md);
  assert.equal(arbol.children[0].name, 'Nivel 0');
  assert.equal(arbol.children[0].children[0].name, 'Nivel 1');
  assert.equal(arbol.children[0].children[0].children[0].name, 'Nivel 2');
});

test('une líneas consecutivas del cuerpo con espacio e ignora ítems vacíos', () => {
  const md = [
    '# Cuerpo multilínea',
    '- Elemento',
    '  Primera línea del cuerpo.',
    '  Segunda línea del cuerpo.',
    '-   ',
    '-',
    '- Siguiente elemento',
  ].join('\n');

  const arbol = parsearMarkdown(md);
  assert.equal(arbol.children.length, 2);
  assert.equal(
    arbol.children[0].body,
    'Primera línea del cuerpo. Segunda línea del cuerpo.',
  );
  assert.equal(arbol.children[1].name, 'Siguiente elemento');
  assert.equal(arbol.children[1].body, '');
});

test('usa "Mapa mental" cuando no existe encabezado #', () => {
  const arbol = parsearMarkdown('- Primera rama\n- Segunda rama');
  assert.equal(arbol.name, 'Mapa mental');
  assert.equal(arbol.children.length, 2);

  const vacio = parsearMarkdown('');
  assert.deepEqual(vacio, { name: 'Mapa mental', body: '' });
  assert.equal('children' in vacio, false);
});

test('escapa etiquetas peligrosas como <script>', () => {
  const peligro = '<script>alert("xss")</script> & \'comillas\'';
  const escapado = escaparHtml(peligro);
  assert.equal(
    escapado,
    '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;comillas&#39;',
  );
  assert.equal(renderizarEnLinea('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
});

test('rechaza javascript: y esquemas no permitidos en imágenes', () => {
  assert.equal(esSrcPermitido('javascript:alert(1)'), false);
  assert.equal(esSrcPermitido('  JaVaScRiPt:alert(1) '), false);
  assert.equal(esSrcPermitido('http://ejemplo.com/imagen.png'), false);
  assert.equal(esSrcPermitido('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(esSrcPermitido('//ejemplo.com/imagen.png'), false);

  const salida = renderizarEnLinea('Texto ![x](javascript:alert(1)) fin');
  assert.equal(salida.includes('<img'), false);
  assert.equal(salida, 'Texto ![x](javascript:alert(1)) fin');
});

test('acepta imágenes con https:, rutas relativas y data:image/', () => {
  assert.equal(esSrcPermitido('https://ejemplo.com/foto.png'), true);
  assert.equal(esSrcPermitido('ejemplos/img/guia.svg'), true);
  assert.equal(esSrcPermitido('./img/diagrama.png'), true);
  assert.equal(esSrcPermitido('data:image/png;base64,iVBORw0KGgo='), true);

  const conHttps = renderizarEnLinea('![Foto](https://ejemplo.com/foto.png)');
  assert.equal(
    conHttps,
    '<img src="https://ejemplo.com/foto.png" alt="Foto" loading="lazy">',
  );

  const conRelativa = renderizarEnLinea('![Esquema](ejemplos/img/guia.svg)');
  assert.equal(
    conRelativa,
    '<img src="ejemplos/img/guia.svg" alt="Esquema" loading="lazy">',
  );
});

test('convierte negrita y cursiva sin corromper atributos de imágenes', () => {
  const resultado = renderizarEnLinea(
    '![*icono*](ejemplos/img/a.svg) **Idea clave:** texto en *cursiva*.',
  );
  assert.equal(
    resultado,
    '<img src="ejemplos/img/a.svg" alt="*icono*" loading="lazy"> <strong>Idea clave:</strong> texto en <em>cursiva</em>.',
  );
});

test('escapa etiquetas <b> en títulos de raíz y ramas', () => {
  const arbol = parsearMarkdown('# <b>Raíz</b>\n- <b>Rama</b>');
  assert.equal(escaparHtml(arbol.name), '&lt;b&gt;Raíz&lt;/b&gt;');
  assert.equal(escaparHtml(arbol.children[0].name), '&lt;b&gt;Rama&lt;/b&gt;');
  assert.equal(renderizarEnLinea(arbol.name), '&lt;b&gt;Raíz&lt;/b&gt;');
});
