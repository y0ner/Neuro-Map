const MAPA_ESCAPE_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const PATRON_IMAGEN = /!\[([^\]]*)\]\(([^)]+)\)/g;
const PATRON_NEGRITA = /\*\*([^\s*](?:[^*]*[^\s*])?)\*\*/g;
const PATRON_CURSIVA = /\*([^\s*](?:[^*]*[^\s*])?)\*/g;

/**
 * Escapa caracteres especiales de HTML antes de insertar texto en el DOM.
 * @param {unknown} texto
 * @returns {string}
 */
export function escaparHtml(texto) {
  if (texto === null || texto === undefined) return '';
  return String(texto).replace(/[&<>"']/g, (caracter) => MAPA_ESCAPE_HTML[caracter]);
}

/**
 * Valida que una ruta de imagen sea segura: ruta relativa, https: o data:image/.
 * Rechaza javascript:, http:, rutas protocol-relativas y esquemas arbitrarios.
 * @param {unknown} src
 * @returns {boolean}
 */
export function esSrcPermitido(src) {
  if (typeof src !== 'string') return false;
  const limpio = src.trim();
  if (!limpio) return false;

  // Rechazar caracteres de control, espacios internos o delimitadores HTML.
  if (/[\u0000-\u001f\u007f\s<>"'`]/.test(limpio)) return false;
  if (/&(?:quot|lt|gt|#39|#x27);/i.test(limpio)) return false;
  if (limpio.startsWith('//') || limpio.startsWith('\\\\')) return false;

  if (/^https:\/\//i.test(limpio)) {
    try {
      const url = new URL(limpio);
      return url.protocol === 'https:' && url.hostname.length > 0;
    } catch {
      return false;
    }
  }

  if (/^data:image\//i.test(limpio)) {
    return /^data:image\/[a-z0-9.+-]+(?:;[a-z0-9.=+-]+)*,[^\s<>"]*$/i.test(limpio);
  }

  // Cualquier otro esquema (javascript:, vbscript:, data:text/..., http:, etc.) se rechaza.
  const antesDeDelimitador = limpio.split(/[/?#]/, 1)[0];
  if (/^[a-z][a-z0-9+.-]*:/i.test(antesDeDelimitador) || antesDeDelimitador.includes(':')) {
    return false;
  }
  if (/&(?:colon|#0*58|#x0*3a);/i.test(antesDeDelimitador)) {
    return false;
  }

  return true;
}

/**
 * Escapa el texto y convierte imágenes seguras, negritas y cursivas a HTML.
 * @param {unknown} texto
 * @returns {string}
 */
export function renderizarEnLinea(texto) {
  const escapado = escaparHtml(texto);
  if (!escapado) return '';

  const segmentos = [];
  let cursor = 0;

  for (const coincidencia of escapado.matchAll(PATRON_IMAGEN)) {
    const inicio = coincidencia.index ?? 0;
    if (inicio > cursor) {
      segmentos.push({ esHtml: false, valor: escapado.slice(cursor, inicio) });
    }

    const alt = coincidencia[1];
    const srcLimpio = coincidencia[2].trim();

    if (esSrcPermitido(srcLimpio)) {
      segmentos.push({
        esHtml: true,
        valor: `<img src="${srcLimpio}" alt="${alt}" loading="lazy">`,
      });
    } else {
      segmentos.push({ esHtml: false, valor: coincidencia[0] });
    }

    cursor = inicio + coincidencia[0].length;
  }

  if (cursor < escapado.length) {
    segmentos.push({ esHtml: false, valor: escapado.slice(cursor) });
  }

  // Transformar negritas y cursivas solo fuera de las etiquetas <img> generadas.
  return segmentos
    .map((segmento) => {
      if (segmento.esHtml) return segmento.valor;
      return segmento.valor
        .replace(PATRON_NEGRITA, '<strong>$1</strong>')
        .replace(PATRON_CURSIVA, '<em>$1</em>');
    })
    .join('');
}

function esLineaItem(linea) {
  return /^(\s*)-(?:\s|$)/.test(linea);
}

/**
 * Convierte un texto Markdown con título `#` y listas `-` en un árbol para D3.
 * @param {string} texto
 * @returns {{ name: string, body: string, children?: Array }}
 */
export function parsearMarkdown(texto) {
  const lineas = (typeof texto === 'string' ? texto : '')
    .split(/\r?\n/)
    .map((linea) => linea.trimEnd())
    .filter((linea) => linea.trim().length > 0);

  let nombreRaiz = 'Mapa mental';
  const lineaTitulo = lineas.find((linea) => linea.trimStart().startsWith('# '));
  if (lineaTitulo) {
    const candidato = lineaTitulo.trimStart().slice(2).trim();
    if (candidato) {
      nombreRaiz = candidato;
    }
  }

  const raiz = { name: nombreRaiz, body: '' };
  const pila = [{ nivel: -1, nodo: raiz }];

  for (let i = 0; i < lineas.length; i += 1) {
    const linea = lineas[i];
    if (linea.trimStart().startsWith('#')) continue;

    const coincidencia = linea.match(/^(\s*)-(?:\s+(.*))?$/);
    if (!coincidencia) continue;

    const contenido = (coincidencia[2] ?? '').trim();
    if (!contenido) continue;

    const sangriaNormalizada = coincidencia[1].replace(/\t/g, '  ');
    const nivel = Math.floor(sangriaNormalizada.length / 2);

    const partesCuerpo = [];
    let j = i + 1;
    while (j < lineas.length && !esLineaItem(lineas[j])) {
      const siguiente = lineas[j].trim();
      if (siguiente.length > 0 && !siguiente.startsWith('#')) {
        partesCuerpo.push(siguiente);
      }
      j += 1;
    }
    i = j - 1;

    const nuevoNodo = {
      name: contenido,
      body: partesCuerpo.join(' '),
    };

    while (pila.length > 1 && pila[pila.length - 1].nivel >= nivel) {
      pila.pop();
    }

    const padre = pila[pila.length - 1].nodo;
    if (!padre.children) {
      padre.children = [];
    }
    padre.children.push(nuevoNodo);
    pila.push({ nivel, nodo: nuevoNodo });
  }

  return raiz;
}
