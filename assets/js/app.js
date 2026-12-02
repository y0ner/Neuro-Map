import { parsearMarkdown } from './markdown.js';
import { crearMapa } from './mapa.js';

const CLAVE_TEMA = 'neuromap:tema';
const MODOS_TEMA = ['sistema', 'claro', 'oscuro'];
const ETIQUETAS_TEMA = {
  sistema: 'Sistema',
  claro: 'Claro',
  oscuro: 'Oscuro',
};

const ICONOS_TEMA = {
  sistema: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"></rect><path d="M8 20h8"></path><path d="M12 16v4"></path></svg>`,
  claro: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>`,
  oscuro: `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`,
};

const CONSULTA_OSCURO = window.matchMedia
  ? window.matchMedia('(prefers-color-scheme: dark)')
  : null;

function leerModoGuardado() {
  try {
    const valor = localStorage.getItem(CLAVE_TEMA);
    if (MODOS_TEMA.includes(valor)) {
      return valor;
    }
  } catch (error) {
    console.warn('No se pudo leer la preferencia de tema:', error);
  }
  return 'sistema';
}

function guardarModo(modo) {
  try {
    localStorage.setItem(CLAVE_TEMA, modo);
  } catch (error) {
    console.warn('No se pudo guardar la preferencia de tema:', error);
  }
}

function actualizarMetaTema(modo) {
  const metas = document.querySelectorAll('meta[name="theme-color"]');
  metas.forEach((meta) => {
    const color = meta.getAttribute('content');
    if (modo === 'sistema') {
      meta.setAttribute(
        'media',
        color === '#16171C' ? '(prefers-color-scheme: dark)' : '(prefers-color-scheme: light)',
      );
      return;
    }
    const esMetaOscuro = color === '#16171C';
    const coincide = (modo === 'oscuro' && esMetaOscuro) || (modo === 'claro' && !esMetaOscuro);
    meta.setAttribute('media', coincide ? 'all' : 'not all');
  });
}

function aplicarTema(modo, { botonTema, iconoTema, etiquetaTema }) {
  const prefiereOscuro = Boolean(CONSULTA_OSCURO && CONSULTA_OSCURO.matches);
  const temaResuelto = modo === 'sistema' ? (prefiereOscuro ? 'oscuro' : 'claro') : modo;

  document.documentElement.dataset.theme = temaResuelto;
  document.documentElement.dataset.temaModo = modo;
  actualizarMetaTema(modo);

  const texto = ETIQUETAS_TEMA[modo];
  etiquetaTema.textContent = texto;
  iconoTema.innerHTML = ICONOS_TEMA[modo];
  botonTema.setAttribute('aria-label', `Tema: ${texto}`);
}

function iniciar() {
  const svgElemento = document.getElementById('mindmap-svg');
  const botonAjustar = document.getElementById('btn-ajustar');
  const botonTema = document.getElementById('btn-tema');
  const iconoTema = document.getElementById('tema-icono');
  const etiquetaTema = document.getElementById('tema-etiqueta');
  const botonEditar = document.getElementById('btn-editar');
  const botonCerrarEditor = document.getElementById('btn-cerrar-editor');
  const editorDialog = document.getElementById('editor-dialog');
  const markdownInput = document.getElementById('markdown-input');

  const mapa = crearMapa(svgElemento);

  let modoTemaActual = leerModoGuardado();
  const refsTema = { botonTema, iconoTema, etiquetaTema };
  aplicarTema(modoTemaActual, refsTema);

  botonTema.addEventListener('click', () => {
    const indiceActual = MODOS_TEMA.indexOf(modoTemaActual);
    modoTemaActual = MODOS_TEMA[(indiceActual + 1) % MODOS_TEMA.length];
    guardarModo(modoTemaActual);
    aplicarTema(modoTemaActual, refsTema);
  });

  if (CONSULTA_OSCURO) {
    CONSULTA_OSCURO.addEventListener('change', () => {
      if (modoTemaActual === 'sistema') {
        aplicarTema('sistema', refsTema);
      }
    });
  }

  botonAjustar.addEventListener('click', () => {
    mapa.ajustarVista({ animar: true });
  });

  botonEditar.addEventListener('click', () => {
    if (!editorDialog.open) {
      editorDialog.showModal();
    }
    markdownInput.focus();
  });

  botonCerrarEditor.addEventListener('click', () => {
    editorDialog.close();
  });

  editorDialog.addEventListener('click', (evento) => {
    if (evento.target === editorDialog) {
      editorDialog.close();
    }
  });

  let temporizadorEdicion = null;
  markdownInput.addEventListener('input', () => {
    clearTimeout(temporizadorEdicion);
    temporizadorEdicion = setTimeout(() => {
      const arbol = parsearMarkdown(markdownInput.value);
      mapa.dibujar(arbol);
    }, 400);
  });

  cargarEjemploInicial(mapa, markdownInput);
}

async function cargarEjemploInicial(mapa, markdownInput) {
  try {
    const respuesta = await fetch('ejemplos/guia-rapida.md');
    if (!respuesta.ok) {
      throw new Error(`No se pudo cargar el ejemplo (HTTP ${respuesta.status})`);
    }
    const texto = await respuesta.text();
    markdownInput.value = texto;
    markdownInput.setSelectionRange(0, 0);
    markdownInput.scrollTop = 0;
    mapa.dibujar(parsearMarkdown(texto));
    mapa.ajustarVista({ animar: false });
  } catch (error) {
    console.error('Error al cargar el ejemplo inicial:', error);
    mapa.dibujar({ name: 'No se pudo cargar el ejemplo', body: '' });
    mapa.ajustarVista({ animar: false });
  }
}

iniciar();
