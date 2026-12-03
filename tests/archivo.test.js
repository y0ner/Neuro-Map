import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CLAVE_MARKDOWN,
  calcularEscalaPng,
  crearAlmacen,
  nombreBase,
  validarArchivo,
} from '../assets/js/archivo.js';
import { EJEMPLOS } from '../assets/js/ejemplos.js';

const RAIZ = path.resolve(import.meta.dirname, '..');

function crearStorageFalso() {
  const mapa = new Map();
  return {
    mapa,
    getItem(clave) {
      return mapa.has(clave) ? mapa.get(clave) : null;
    },
    setItem(clave, valor) {
      mapa.set(clave, String(valor));
    },
    removeItem(clave) {
      mapa.delete(clave);
    },
  };
}

test('nombreBase normaliza títulos con tildes, ñ, signos y ejemplos reales', () => {
  assert.equal(nombreBase('# Plan de acción: ¡ya!'), 'plan-de-accion-ya');
  assert.equal(nombreBase('# Año 2026'), 'ano-2026');
  assert.equal(nombreBase('- solo ramas'), 'mapa-mental');
  assert.equal(nombreBase('# ¿¡!?'), 'mapa-mental');
  assert.equal(nombreBase(''), 'mapa-mental');
  assert.equal(nombreBase(null), 'mapa-mental');

  const esperados = {
    'guia-rapida': 'neuro-map-guia-rapida',
    'ciclo-del-agua': 'el-ciclo-del-agua',
    'plan-de-proyecto': 'plan-de-un-proyecto',
  };
  for (const ejemplo of EJEMPLOS) {
    const contenido = fs.readFileSync(path.join(RAIZ, ejemplo.ruta), 'utf8');
    assert.equal(nombreBase(contenido), esperados[ejemplo.id]);
  }
});

test('nombreBase recorta títulos de 100 caracteres a un máximo de 60 sin guion final', () => {
  const tituloLargo = `# ${'a'.repeat(59)} ${'b'.repeat(40)}`;
  const resultado = nombreBase(tituloLargo);
  assert.equal(resultado, 'a'.repeat(59));
  assert.ok(resultado.length <= 60);
  assert.equal(resultado.endsWith('-'), false);

  const continuo = `# ${'x'.repeat(100)}`;
  assert.equal(nombreBase(continuo), 'x'.repeat(60));
});

test('validarArchivo acepta extensiones permitidas y respeta el límite de 1 MB', () => {
  assert.deepEqual(validarArchivo({ name: 'mapa.md', size: 128 }), { ok: true });
  assert.deepEqual(validarArchivo({ name: 'NOTAS.MD', size: 512 }), { ok: true });
  assert.deepEqual(validarArchivo({ name: 'esquema.markdown', size: 1024 }), { ok: true });
  assert.deepEqual(validarArchivo({ name: 'borrador.txt', size: 256 }), { ok: true });
  assert.deepEqual(validarArchivo({ name: 'exacto.md', size: 1048576 }), { ok: true });

  assert.deepEqual(validarArchivo({ name: 'documento.pdf', size: 100 }), {
    ok: false,
    motivo: 'Solo se pueden abrir archivos .md, .markdown o .txt.',
  });
  assert.deepEqual(validarArchivo({ name: 'sin-extension', size: 100 }), {
    ok: false,
    motivo: 'Solo se pueden abrir archivos .md, .markdown o .txt.',
  });
  assert.deepEqual(validarArchivo({ name: 'vacio.md', size: 0 }), {
    ok: false,
    motivo: 'El archivo está vacío.',
  });
  assert.deepEqual(validarArchivo({ name: 'pesado.md', size: 1048577 }), {
    ok: false,
    motivo: 'El archivo pasa de 1 MB.',
  });
});

test('crearAlmacen guarda, lee y borra usando la clave esperada', () => {
  const storage = crearStorageFalso();
  const almacen = crearAlmacen(storage);

  assert.equal(almacen.leer(), null);

  assert.equal(almacen.guardar({ texto: '# Hola\n- Rama', modificado: true }), true);
  assert.equal(
    storage.mapa.get(CLAVE_MARKDOWN),
    JSON.stringify({ texto: '# Hola\n- Rama', modificado: true }),
  );
  assert.deepEqual(almacen.leer(), { texto: '# Hola\n- Rama', modificado: true });

  assert.equal(almacen.borrar(), true);
  assert.equal(almacen.leer(), null);
});

test('crearAlmacen devuelve null ante JSON dañado o forma inválida', (t) => {
  t.mock.method(console, 'warn', () => {});
  const storage = crearStorageFalso();
  const almacen = crearAlmacen(storage);

  storage.setItem(CLAVE_MARKDOWN, '{json roto');
  assert.equal(almacen.leer(), null);

  const formasInvalidas = [
    '"solo texto"',
    '[]',
    'null',
    JSON.stringify({ texto: 123, modificado: false }),
    JSON.stringify({ texto: '# Sin modificado' }),
    JSON.stringify({ texto: '# Tipo malo', modificado: 'si' }),
  ];

  for (const forma of formasInvalidas) {
    storage.setItem(CLAVE_MARKDOWN, forma);
    assert.equal(almacen.leer(), null);
  }
});

test('crearAlmacen maneja storage nulo o que lanza errores sin propagarlos', (t) => {
  const advertencias = [];
  t.mock.method(console, 'warn', (...args) => {
    advertencias.push(args);
  });

  const almacenNulo = crearAlmacen(null);
  assert.equal(almacenNulo.leer(), null);
  assert.equal(almacenNulo.guardar({ texto: '# A', modificado: false }), false);
  assert.equal(almacenNulo.borrar(), false);

  const storageConError = {
    getItem() {
      throw new Error('Lectura bloqueada');
    },
    setItem() {
      throw new Error('Cuota excedida');
    },
    removeItem() {
      throw new Error('Borrado bloqueado');
    },
  };
  const almacenConError = crearAlmacen(storageConError);
  assert.equal(almacenConError.leer(), null);
  assert.equal(almacenConError.guardar({ texto: '# A', modificado: true }), false);
  assert.equal(almacenConError.borrar(), false);
  assert.equal(advertencias.length, 3);
});

test('calcularEscalaPng calcula la escala óptima y valida las medidas', () => {
  assert.equal(calcularEscalaPng(800, 600), 2);
  assert.equal(calcularEscalaPng(6000, 1000), 8192 / 6000);
  assert.equal(calcularEscalaPng(1000, 6000), 8192 / 6000);

  for (const [ancho, alto] of [
    [0, 100],
    [100, 0],
    [-10, 100],
    [100, -10],
    [Number.NaN, 100],
    [100, Number.POSITIVE_INFINITY],
  ]) {
    assert.throws(() => calcularEscalaPng(ancho, alto), Error);
  }
});

test('EJEMPLOS define tres entradas únicas con rutas válidas en el repositorio', () => {
  assert.equal(EJEMPLOS.length, 3);
  assert.deepEqual(
    EJEMPLOS.map((ejemplo) => ejemplo.id),
    ['guia-rapida', 'ciclo-del-agua', 'plan-de-proyecto'],
  );

  const ids = new Set(EJEMPLOS.map((ejemplo) => ejemplo.id));
  assert.equal(ids.size, 3);

  for (const ejemplo of EJEMPLOS) {
    assert.equal(ejemplo.ruta, `ejemplos/${ejemplo.id}.md`);
    const rutaAbsoluta = path.join(RAIZ, ejemplo.ruta);
    assert.ok(fs.existsSync(rutaAbsoluta), `No existe ${ejemplo.ruta}`);
    const contenido = fs.readFileSync(rutaAbsoluta, 'utf8');
    assert.ok(contenido.startsWith('# '), `${ejemplo.ruta} debe iniciar con "# "`);
  }
});
