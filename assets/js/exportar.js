import { calcularEscalaPng } from './archivo.js';

const NS_SVG = 'http://www.w3.org/2000/svg';
const MARGEN_EXPORTACION = 32;
const RUTA_CSS = 'assets/css/app.css';

const TOKENS_CSS = [
  '--paper',
  '--paper-translucent',
  '--surface',
  '--ink',
  '--ink-muted',
  '--line',
  '--shadow',
  '--root',
  '--branch-1',
  '--branch-2',
  '--branch-3',
  '--branch-4',
  '--branch-5',
  '--on-pastel',
  '--pastel-line',
  '--img-paper',
  '--backdrop',
  '--font-family',
  '--font-mono',
  '--font-root',
  '--font-pill',
  '--font-body',
  '--card-width',
  '--root-max-width',
  '--border-thin',
  '--border-base',
  '--border-thick',
  '--radius-sm',
  '--radius-card',
  '--radius-dialog',
  '--radius-pill',
  '--radius-root',
  '--shadow-sm',
  '--shadow-card',
  '--shadow-root',
  '--shadow-dialog',
  '--transition-fast',
];

let promesaCssBase = null;

function blobADataUrl(blob) {
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onload = () => resolver(String(lector.result || ''));
    lector.onerror = () =>
      rechazar(lector.error || new Error('No se pudo convertir el recurso a data URL.'));
    lector.readAsDataURL(blob);
  });
}

async function incrustarFuentesEnCss(cssTexto, cssUrl) {
  const patronUrl = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
  const coincidencias = [...cssTexto.matchAll(patronUrl)];
  const reemplazos = new Map();

  for (const [, , ruta] of coincidencias) {
    const limpia = ruta.trim();
    if (!limpia || /^data:/i.test(limpia) || reemplazos.has(ruta)) continue;

    try {
      const urlRecurso = new URL(limpia, cssUrl).href;
      const respuesta = await fetch(urlRecurso);
      if (!respuesta.ok) {
        throw new Error(`HTTP ${respuesta.status}`);
      }
      const buffer = await respuesta.arrayBuffer();
      const esWoff2 = /\.woff2(?:[?#]|$)/i.test(limpia);
      const tipo = esWoff2
        ? 'font/woff2'
        : respuesta.headers.get('content-type') || 'application/octet-stream';
      const dataUrl = await blobADataUrl(new Blob([buffer], { type: tipo }));
      reemplazos.set(ruta, dataUrl);
    } catch (error) {
      console.warn(`No se pudo incrustar la fuente "${limpia}" en la exportación:`, error);
    }
  }

  return cssTexto.replace(patronUrl, (completo, _comilla, ruta) => {
    const dataUrl = reemplazos.get(ruta);
    return dataUrl ? `url('${dataUrl}')` : completo;
  });
}

async function obtenerCssBase() {
  if (!promesaCssBase) {
    promesaCssBase = (async () => {
      const cssUrl = new URL(RUTA_CSS, document.baseURI).href;
      const respuesta = await fetch(cssUrl);
      if (!respuesta.ok) {
        throw new Error(`No se pudieron cargar los estilos (${respuesta.status}).`);
      }
      const cssTexto = await respuesta.text();
      return incrustarFuentesEnCss(cssTexto, cssUrl);
    })().catch((error) => {
      promesaCssBase = null;
      throw error;
    });
  }
  return promesaCssBase;
}

function construirReglaTemaSvg(cssBase) {
  const estilosRaiz = getComputedStyle(document.documentElement);
  const nombres = new Set(TOKENS_CSS);

  for (const coincidencia of cssBase.matchAll(/--([a-z0-9-]+)\s*:/gi)) {
    nombres.add(`--${coincidencia[1]}`);
  }

  const declaraciones = [];
  for (const token of nombres) {
    const valor = estilosRaiz.getPropertyValue(token).trim();
    if (valor) {
      declaraciones.push(`  ${token}: ${valor} !important;`);
    }
  }

  declaraciones.push('  font-family: var(--font-family);');
  declaraciones.push('  color: var(--ink);');

  const colorFondo = estilosRaiz.getPropertyValue('--paper').trim() || '#F6F6F9';
  return {
    reglaSvg: `\nsvg {\n${declaraciones.join('\n')}\n}\n`,
    colorFondo,
  };
}

async function convertirImagenesADataUrl(svgClon) {
  const imagenes = Array.from(svgClon.querySelectorAll('.comic-body img'));
  const cacheImagenes = new Map();
  let imagenesOmitidas = 0;

  for (const img of imagenes) {
    const src = img.getAttribute('src')?.trim() || '';
    if (!src || /^data:/i.test(src)) continue;

    try {
      let promesaDataUrl = cacheImagenes.get(src);
      if (!promesaDataUrl) {
        promesaDataUrl = (async () => {
          const respuesta = await fetch(src);
          if (!respuesta.ok) {
            throw new Error(`HTTP ${respuesta.status}`);
          }
          let blob = await respuesta.blob();
          if (
            (!blob.type || blob.type === 'application/octet-stream') &&
            /\.svg(?:[?#]|$)/i.test(src)
          ) {
            blob = new Blob([await blob.arrayBuffer()], { type: 'image/svg+xml' });
          }
          return blobADataUrl(blob);
        })();
        cacheImagenes.set(src, promesaDataUrl);
      }

      const dataUrl = await promesaDataUrl;
      img.setAttribute('src', dataUrl);
    } catch (error) {
      console.warn(`No se pudo incluir la imagen "${src}" en la exportación:`, error);
      img.remove();
      imagenesOmitidas += 1;
    }
  }

  return imagenesOmitidas;
}

async function prepararSvgExportable(svgElemento) {
  if (!svgElemento) {
    throw new Error('No se encontró el elemento SVG del mapa.');
  }

  const grupoOriginal = svgElemento.querySelector('.mapa-grupo');
  if (!grupoOriginal) {
    throw new Error('No se encontró el contenido del mapa para exportar.');
  }

  const caja = grupoOriginal.getBBox();
  if (!caja || caja.width <= 0 || caja.height <= 0) {
    throw new Error('El mapa no tiene dimensiones válidas para exportar.');
  }

  const ancho = caja.width + MARGEN_EXPORTACION * 2;
  const alto = caja.height + MARGEN_EXPORTACION * 2;

  const clon = svgElemento.cloneNode(true);
  clon.setAttribute('xmlns', NS_SVG);
  clon.removeAttribute('id');
  clon.setAttribute('width', String(ancho));
  clon.setAttribute('height', String(alto));
  clon.setAttribute('viewBox', `0 0 ${ancho} ${alto}`);

  const grupoClon = clon.querySelector('.mapa-grupo');
  if (!grupoClon) {
    throw new Error('No se encontró el grupo del mapa en la copia.');
  }
  grupoClon.setAttribute(
    'transform',
    `translate(${MARGEN_EXPORTACION - caja.x}, ${MARGEN_EXPORTACION - caja.y})`,
  );

  clon.querySelectorAll('.is-entering').forEach((elemento) => {
    elemento.classList.remove('is-entering');
  });
  clon.querySelectorAll('img[loading]').forEach((img) => {
    img.removeAttribute('loading');
  });

  const cssBase = await obtenerCssBase();
  const { reglaSvg, colorFondo } = construirReglaTemaSvg(cssBase);

  const estilo = document.createElementNS(NS_SVG, 'style');
  estilo.textContent = `${cssBase}${reglaSvg}`;

  const fondo = document.createElementNS(NS_SVG, 'rect');
  fondo.setAttribute('x', '0');
  fondo.setAttribute('y', '0');
  fondo.setAttribute('width', String(ancho));
  fondo.setAttribute('height', String(alto));
  fondo.setAttribute('fill', colorFondo);

  const defs = clon.querySelector('defs');
  if (defs) {
    defs.after(estilo, fondo);
  } else {
    clon.insertBefore(fondo, clon.firstChild);
    clon.insertBefore(estilo, fondo);
  }

  const imagenesOmitidas = await convertirImagenesADataUrl(clon);
  const svgTexto = new XMLSerializer().serializeToString(clon);

  return {
    svgTexto,
    ancho,
    alto,
    imagenesOmitidas,
  };
}

/**
 * Descarga un Blob con el nombre indicado mediante un enlace temporal.
 * @param {Blob} blob
 * @param {string} nombre
 */
export function descargarBlob(blob, nombre) {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  enlace.hidden = true;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Exporta el mapa mental actual como un archivo SVG autocontenido.
 * @param {SVGSVGElement} svgElemento
 * @param {string} nombreBase
 * @returns {Promise<{ imagenesOmitidas: number }>}
 */
export async function exportarSvg(svgElemento, nombreBase) {
  const base = nombreBase || 'mapa-mental';
  const { svgTexto, imagenesOmitidas } = await prepararSvgExportable(svgElemento);
  const blob = new Blob([svgTexto], { type: 'image/svg+xml;charset=utf-8' });
  descargarBlob(blob, `${base}.svg`);
  return { imagenesOmitidas };
}

/**
 * Exporta el mapa mental actual como una imagen PNG escalada para alta nitidez.
 * @param {SVGSVGElement} svgElemento
 * @param {string} nombreBase
 * @returns {Promise<{ imagenesOmitidas: number }>}
 */
export async function exportarPng(svgElemento, nombreBase) {
  const base = nombreBase || 'mapa-mental';
  const { svgTexto, ancho, alto, imagenesOmitidas } = await prepararSvgExportable(svgElemento);

  const imagen = new Image();
  imagen.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgTexto)}`;
  await imagen.decode();

  const escala = calcularEscalaPng(ancho, alto);
  const anchoCanvas = Math.max(1, Math.min(8192, Math.round(ancho * escala)));
  const altoCanvas = Math.max(1, Math.min(8192, Math.round(alto * escala)));

  const canvas = document.createElement('canvas');
  canvas.width = anchoCanvas;
  canvas.height = altoCanvas;

  const contexto = canvas.getContext('2d');
  if (!contexto) {
    throw new Error('No se pudo crear el contexto 2D del lienzo.');
  }

  contexto.drawImage(imagen, 0, 0, anchoCanvas, altoCanvas);

  const blob = await new Promise((resolver) => {
    canvas.toBlob((resultado) => resolver(resultado), 'image/png');
  });

  if (!blob) {
    throw new Error('No se pudo generar la imagen PNG.');
  }

  descargarBlob(blob, `${base}.png`);
  return { imagenesOmitidas };
}
