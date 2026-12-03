import { escaparHtml, renderizarEnLinea } from './markdown.js';

const COLORES_RAMA = ['rama-1', 'rama-2', 'rama-3', 'rama-4', 'rama-5'];
const ANCHO_TARJETA = 250;
const ALTO_CABECERA_POR_DEFECTO = 44;
const PASO_VERTICAL_BASE = 140;
const PASO_HORIZONTAL_NIVEL = 360;
const MARGEN_AJUSTE = 32;
const ESCALA_MINIMA = 0.2;
const ESCALA_MAXIMA = 1;
const DURACION_NODO_MS = 350;
const DURACION_AJUSTE_MS = 600;

function prefiereMovimientoReducido() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function obtenerDuracion(ms) {
  return prefiereMovimientoReducido() ? 0 : ms;
}

function estimarAlturaNodo(nodo) {
  const nombre = nodo?.data?.name || '';
  const cuerpo = typeof nodo?.data?.body === 'string' ? nodo.data.body.trim() : '';
  const lineasTitulo = Math.max(1, Math.ceil(nombre.length / 22));
  const altoCabecera = 24 + lineasTitulo * 24;

  if (!cuerpo) {
    return altoCabecera + 18;
  }

  const tieneImagen = /!\[[^\]]*\]\([^)]+\)/.test(cuerpo);
  const textoSinImagen = cuerpo.replace(/!\[[^\]]*\]\([^)]+\)/g, '').trim();
  const lineasTexto = textoSinImagen ? Math.max(1, Math.ceil(textoSinImagen.length / 32)) : 0;
  const altoImagen = tieneImagen ? 155 : 0;

  return altoCabecera + 24 + lineasTexto * 21 + altoImagen;
}

function colapsarRecursivo(nodo) {
  if (!nodo.children) return;
  nodo._children = nodo.children;
  nodo._children.forEach(colapsarRecursivo);
  nodo.children = null;
}

function construirHtmlTarjeta(d) {
  const tituloSeguro = escaparHtml(d.data.name);

  if (d.depth === 0) {
    return `<div class="root-card">${tituloSeguro}</div>`;
  }

  const tieneOcultos = Boolean(d._children && d._children.length > 0);
  const tieneVisibles = Boolean(d.children && d.children.length > 0);
  const esPlegable = tieneOcultos || tieneVisibles;
  const claseRama = d.claseRama || COLORES_RAMA[0];

  let indicadorHtml = '';
  if (tieneOcultos) {
    indicadorHtml = '<span class="expand-indicator" aria-hidden="true">+</span>';
  } else if (tieneVisibles) {
    indicadorHtml = '<span class="expand-indicator" aria-hidden="true">−</span>';
  }

  const cabeceraHtml = esPlegable
    ? `<button type="button" class="comic-header ${claseRama} es-plegable" aria-label="${tieneOcultos ? 'Desplegar' : 'Plegar'}" aria-expanded="${tieneVisibles}">${tituloSeguro}${indicadorHtml}</button>`
    : `<div class="comic-header ${claseRama}">${tituloSeguro}</div>`;

  const cuerpoLimpio = typeof d.data.body === 'string' ? d.data.body.trim() : '';
  const cuerpoHtml = cuerpoLimpio
    ? `<div class="comic-body">${renderizarEnLinea(cuerpoLimpio)}</div>`
    : '';

  return cabeceraHtml + cuerpoHtml;
}

function trazarCurva(origenX, origenY, destinoX, destinoY) {
  const puntoMedioY = (origenY + destinoY) / 2;
  return `M ${origenY} ${origenX} C ${puntoMedioY} ${origenX}, ${puntoMedioY} ${destinoX}, ${destinoY} ${destinoX}`;
}

/**
 * Inicializa el lienzo D3 del mapa mental sobre el elemento SVG indicado.
 * @param {SVGSVGElement} svgElemento
 * @returns {{ dibujar: (arbol: object) => void, ajustarVista: (opciones?: { animar?: boolean }) => void }}
 */
export function crearMapa(svgElemento) {
  if (!svgElemento) {
    throw new Error('Se requiere un elemento SVG para crear el mapa.');
  }

  const svgSel = d3.select(svgElemento);
  svgSel.selectAll('*').remove();

  svgSel
    .append('defs')
    .append('marker')
    .attr('id', 'flecha')
    .attr('viewBox', '0 -5 10 10')
    .attr('refX', 8)
    .attr('refY', 0)
    .attr('markerWidth', 6)
    .attr('markerHeight', 6)
    .attr('orient', 'auto')
    .append('path')
    .attr('d', 'M0,-5L10,0L0,5')
    .attr('class', 'link-arrow');

  const grupo = svgSel.append('g').attr('class', 'mapa-grupo');

  const zoom = d3
    .zoom()
    .scaleExtent([0.15, 3])
    .clickDistance(4)
    .on('zoom', (evento) => {
      grupo.attr('transform', evento.transform);
    });

  svgSel.call(zoom);

  const layoutArbol = d3
    .tree()
    .nodeSize([PASO_VERTICAL_BASE, PASO_HORIZONTAL_NIVEL])
    .separation((a, b) => {
      const altoNecesario = (estimarAlturaNodo(a) + estimarAlturaNodo(b)) / 2 + 24;
      const base = Math.max(0.75, altoNecesario / PASO_VERTICAL_BASE);
      return a.parent === b.parent ? base : base + 0.35;
    });

  let raizD3 = null;
  let contadorIds = 0;

  function medirNodo(elementoGrupo, d) {
    const contenedor = elementoGrupo.querySelector('.comic-card-container');
    const ancho = contenedor ? contenedor.offsetWidth : 0;
    const alto = contenedor ? contenedor.offsetHeight : 0;

    d._ancho = ancho > 0 ? ancho : d.depth === 0 ? 180 : ANCHO_TARJETA + 18;
    d._alto = alto > 0 ? alto : d.depth === 0 ? 72 : d.data.body ? 150 : ALTO_CABECERA_POR_DEFECTO + 16;
  }

  function actualizarCajaForeign(foreignSel) {
    foreignSel
      .attr('width', (d) => d._ancho)
      .attr('height', (d) => d._alto)
      .attr('x', (d) => {
        if (d.depth === 0) return -d._ancho / 2;
        return d.isLeft ? -d._ancho - 6 : 6;
      })
      .attr('y', (d) => -d._alto / 2);
  }

  // Cuando una imagen carga de forma diferida, reajusta la altura del foreignObject.
  svgElemento.addEventListener(
    'load',
    (evento) => {
      const objetivo = evento.target;
      if (!(objetivo instanceof HTMLImageElement)) return;
      const nodoGrupo = objetivo.closest('g.node');
      if (!nodoGrupo) return;
      const datum = d3.select(nodoGrupo).datum();
      if (!datum) return;
      medirNodo(nodoGrupo, datum);
      actualizarCajaForeign(d3.select(nodoGrupo).select('foreignObject.node-foreign'));
    },
    true,
  );

  function calcularLado(subarbol, esIzquierda) {
    if (subarbol.length === 0) return [];
    raizD3.children = subarbol;
    const resultado = layoutArbol(raizD3);
    const nodosLado = resultado.descendants().slice(1);
    const desplazamientoRaizX = resultado.x;

    nodosLado.forEach((d) => {
      d.x -= desplazamientoRaizX;
      d.isLeft = esIzquierda;
    });

    return nodosLado;
  }

  function calcularCoordenadasEnlace(d) {
    const esRaiz = d.parent.depth === 0;
    let origenY;

    if (esRaiz) {
      const mitadVisible = Math.max(0, d.parent._ancho / 2 - 8);
      origenY = d.parent.y + (d.isLeft ? -mitadVisible : mitadVisible);
    } else {
      origenY = d.parent.y + (d.isLeft ? -(d.parent._ancho - 2) : d.parent._ancho - 4);
    }

    const destinoY = d.y + (d.isLeft ? -10 : 8);
    return trazarCurva(d.parent.x, origenY, d.x, destinoY);
  }

  function actualizar(origen, { animar = true } = {}) {
    if (!raizD3) return;

    const mitadIzquierda = [];
    const mitadDerecha = [];

    if (raizD3.children) {
      raizD3.children.forEach((hijo) => {
        if (hijo.isLeft) {
          mitadIzquierda.push(hijo);
        } else {
          mitadDerecha.push(hijo);
        }
      });
    }

    const nodosDerecha = calcularLado(mitadDerecha, false);
    const nodosIzquierda = calcularLado(mitadIzquierda, true);

    if (mitadIzquierda.length === 0 && mitadDerecha.length === 0) {
      raizD3.children = null;
    } else {
      raizD3.children = mitadDerecha.concat(mitadIzquierda);
    }

    raizD3.x = 0;
    raizD3.y = 0;

    const nodos = [raizD3, ...nodosDerecha, ...nodosIzquierda];
    const enlaces = [...nodosDerecha, ...nodosIzquierda];

    const seleccionNodos = grupo.selectAll('g.node').data(nodos, (d) => d.id || (d.id = ++contadorIds));

    const nodosEntrantes = seleccionNodos
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', `translate(${origen.y0},${origen.x0})`)
      .on('click', (evento, d) => {
        if (d.depth === 0) return;
        if (!d.children && !d._children) return;
        const seleccionTexto = typeof window !== 'undefined' ? window.getSelection()?.toString() : '';
        if (seleccionTexto) return;

        evento.stopPropagation();
        if (d.children) {
          d._children = d.children;
          d.children = null;
        } else {
          d.children = d._children;
          d._children = null;
        }
        actualizar(d, { animar: true });
      });

    nodosEntrantes
      .append('foreignObject')
      .attr('class', 'node-foreign is-entering')
      .append('xhtml:div')
      .attr('class', 'comic-card-container');

    const nodosActualizados = nodosEntrantes.merge(seleccionNodos);

    nodosActualizados
      .select('.comic-card-container')
      .classed('es-raiz', (d) => d.depth === 0)
      .html(construirHtmlTarjeta);

    nodosActualizados.each(function (d) {
      medirNodo(this, d);
    });

    const mitadRaiz = raizD3._ancho / 2;
    const desplazamientoNivel1 = Math.max(mitadRaiz + 96, 190);

    nodos.forEach((d) => {
      if (d.depth === 0) {
        d.x = 0;
        d.y = 0;
        return;
      }
      const distancia = desplazamientoNivel1 + (d.depth - 1) * PASO_HORIZONTAL_NIVEL;
      d.y = d.isLeft ? -distancia : distancia;
    });

    actualizarCajaForeign(nodosActualizados.select('foreignObject.node-foreign'));

    const duracion = animar ? obtenerDuracion(DURACION_NODO_MS) : 0;

    if (duracion === 0) {
      nodosActualizados.attr('transform', (d) => `translate(${d.y},${d.x})`);
      nodosActualizados.select('foreignObject.node-foreign').classed('is-entering', false);
      seleccionNodos.exit().remove();
    } else {
      nodosActualizados
        .transition()
        .duration(duracion)
        .attr('transform', (d) => `translate(${d.y},${d.x})`);

      nodosActualizados.select('foreignObject.node-foreign').classed('is-entering', false);

      const nodosSalientes = seleccionNodos.exit();
      nodosSalientes.select('foreignObject.node-foreign').classed('is-entering', true);
      nodosSalientes
        .transition()
        .duration(duracion)
        .attr('transform', `translate(${origen.y},${origen.x})`)
        .remove();
    }

    const seleccionEnlaces = grupo.selectAll('path.link').data(enlaces, (d) => d.id);

    const enlacesEntrantes = seleccionEnlaces
      .enter()
      .insert('path', 'g')
      .attr('class', 'link')
      .attr('marker-end', 'url(#flecha)')
      .attr('d', () => trazarCurva(origen.x0, origen.y0, origen.x0, origen.y0));

    const enlacesActualizados = enlacesEntrantes.merge(seleccionEnlaces);

    if (duracion === 0) {
      enlacesActualizados.attr('d', calcularCoordenadasEnlace);
      seleccionEnlaces.exit().remove();
    } else {
      enlacesActualizados.transition().duration(duracion).attr('d', calcularCoordenadasEnlace);
      seleccionEnlaces
        .exit()
        .transition()
        .duration(duracion)
        .attr('d', () => trazarCurva(origen.x, origen.y, origen.x, origen.y))
        .remove();
    }

    nodos.forEach((d) => {
      d.x0 = d.x;
      d.y0 = d.y;
    });
  }

  function dibujar(arbol) {
    grupo.selectAll('*').remove();
    contadorIds = 0;

    raizD3 = d3.hierarchy(arbol, (d) => d.children);
    raizD3.x0 = 0;
    raizD3.y0 = 0;
    raizD3.claseRama = '';

    if (raizD3.children) {
      const mitad = Math.ceil(raizD3.children.length / 2);
      raizD3.children.forEach((hijo, indice) => {
        const esIzquierda = indice >= mitad;
        const claseRama = COLORES_RAMA[indice % COLORES_RAMA.length];
        hijo.each((nodo) => {
          nodo.isLeft = esIzquierda;
          nodo.claseRama = claseRama;
        });
        colapsarRecursivo(hijo);
      });
    }

    actualizar(raizD3, { animar: false });
  }

  function ajustarVista({ animar = false } = {}) {
    const rect = svgElemento.getBoundingClientRect();
    const anchoLienzo = svgElemento.clientWidth || rect.width;
    const altoLienzo = svgElemento.clientHeight || rect.height;
    if (!anchoLienzo || !altoLienzo) return;

    const nodoGrupo = grupo.node();
    if (!nodoGrupo) return;

    const caja = nodoGrupo.getBBox();
    if (!caja || caja.width === 0 || caja.height === 0) return;

    const anchoDisponible = Math.max(1, anchoLienzo - MARGEN_AJUSTE * 2);
    const altoDisponible = Math.max(1, altoLienzo - MARGEN_AJUSTE * 2);
    const escalaBruta = Math.min(anchoDisponible / caja.width, altoDisponible / caja.height);
    const escala = Math.max(ESCALA_MINIMA, Math.min(ESCALA_MAXIMA, escalaBruta));

    const centroX = caja.x + caja.width / 2;
    const centroY = caja.y + caja.height / 2;
    const tx = anchoLienzo / 2 - centroX * escala;
    const ty = altoLienzo / 2 - centroY * escala;
    const transformacion = d3.zoomIdentity.translate(tx, ty).scale(escala);

    const duracion = animar ? obtenerDuracion(DURACION_AJUSTE_MS) : 0;
    if (duracion > 0) {
      svgSel.transition().duration(duracion).call(zoom.transform, transformacion);
    } else {
      svgSel.call(zoom.transform, transformacion);
    }
  }

  return {
    dibujar,
    ajustarVista,
  };
}
