export const CLAVE_MARKDOWN = 'neuromap:v1:markdown';
export const TAMANO_MAXIMO_ARCHIVO = 1048576;

const EXTENSIONES_VALIDAS = /\.(?:md|markdown|txt)$/i;
const NOMBRE_POR_DEFECTO = 'mapa-mental';
const LONGITUD_MAXIMA_NOMBRE = 60;

/**
 * Obtiene un nombre de archivo seguro sin extensión a partir del primer título `# ` del Markdown.
 * @param {unknown} texto
 * @returns {string}
 */
export function nombreBase(texto) {
  if (typeof texto !== 'string') return NOMBRE_POR_DEFECTO;

  const lineaTitulo = texto
    .split(/\r?\n/)
    .find((linea) => linea.trim().startsWith('# '));

  if (!lineaTitulo) return NOMBRE_POR_DEFECTO;

  const titulo = lineaTitulo.trim().slice(2).trim();
  if (!titulo) return NOMBRE_POR_DEFECTO;

  const normalizado = titulo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, LONGITUD_MAXIMA_NOMBRE)
    .replace(/-+$/g, '');

  return normalizado || NOMBRE_POR_DEFECTO;
}

/**
 * Valida extensión y tamaño de un archivo antes de abrirlo.
 * @param {{ name?: unknown, size?: unknown } | null | undefined} archivo
 * @returns {{ ok: true } | { ok: false, motivo: string }}
 */
export function validarArchivo(archivo) {
  const nombre = typeof archivo?.name === 'string' ? archivo.name.trim() : '';
  if (!EXTENSIONES_VALIDAS.test(nombre)) {
    return {
      ok: false,
      motivo: 'Solo se pueden abrir archivos .md, .markdown o .txt.',
    };
  }

  const tamano = archivo?.size;
  if (typeof tamano !== 'number' || !Number.isFinite(tamano) || tamano <= 0) {
    return {
      ok: false,
      motivo: 'El archivo está vacío.',
    };
  }

  if (tamano > TAMANO_MAXIMO_ARCHIVO) {
    return {
      ok: false,
      motivo: 'El archivo pasa de 1 MB.',
    };
  }

  return { ok: true };
}

/**
 * Crea un almacén seguro sobre un objeto compatible con Storage para persistir el Markdown activo.
 * @param {Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null | undefined} storage
 * @returns {{
 *   leer: () => { texto: string, modificado: boolean } | null,
 *   guardar: (estado: { texto: string, modificado: boolean }) => boolean,
 *   borrar: () => boolean,
 * }}
 */
export function crearAlmacen(storage) {
  function leer() {
    if (!storage || typeof storage.getItem !== 'function') {
      return null;
    }

    let crudo;
    try {
      crudo = storage.getItem(CLAVE_MARKDOWN);
    } catch (error) {
      console.warn('No se pudo leer el mapa guardado:', error);
      return null;
    }

    if (typeof crudo !== 'string' || crudo.length === 0) {
      return null;
    }

    let datos;
    try {
      datos = JSON.parse(crudo);
    } catch (error) {
      console.warn('El mapa guardado no tiene un JSON válido:', error);
      return null;
    }

    if (
      !datos ||
      typeof datos !== 'object' ||
      Array.isArray(datos) ||
      typeof datos.texto !== 'string' ||
      typeof datos.modificado !== 'boolean'
    ) {
      return null;
    }

    return {
      texto: datos.texto,
      modificado: datos.modificado,
    };
  }

  function guardar(estado) {
    if (!storage || typeof storage.setItem !== 'function') {
      return false;
    }

    if (!estado || typeof estado.texto !== 'string' || typeof estado.modificado !== 'boolean') {
      return false;
    }

    try {
      const valor = JSON.stringify({
        texto: estado.texto,
        modificado: estado.modificado,
      });
      storage.setItem(CLAVE_MARKDOWN, valor);
      return true;
    } catch (error) {
      console.warn('No se pudo guardar el mapa en el navegador:', error);
      return false;
    }
  }

  function borrar() {
    if (!storage || typeof storage.removeItem !== 'function') {
      return false;
    }

    try {
      storage.removeItem(CLAVE_MARKDOWN);
      return true;
    } catch (error) {
      console.warn('No se pudo borrar el mapa guardado:', error);
      return false;
    }
  }

  return { leer, guardar, borrar };
}

/**
 * Calcula la mayor escala hasta `escalaDeseada` sin superar `maximo` píxeles en ningún eje.
 * @param {number} ancho
 * @param {number} alto
 * @param {number} [escalaDeseada=2]
 * @param {number} [maximo=8192]
 * @returns {number}
 */
export function calcularEscalaPng(ancho, alto, escalaDeseada = 2, maximo = 8192) {
  const valores = [ancho, alto, escalaDeseada, maximo];
  if (valores.some((valor) => typeof valor !== 'number' || !Number.isFinite(valor) || valor <= 0)) {
    throw new Error('Las dimensiones, la escala deseada y el máximo deben ser números positivos.');
  }

  return Math.min(escalaDeseada, maximo / ancho, maximo / alto);
}
