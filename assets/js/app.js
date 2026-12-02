import { parsearMarkdown } from './markdown.js';
import { crearMapa } from './mapa.js';
import { crearAlmacen, nombreBase, validarArchivo } from './archivo.js';
import { EJEMPLOS } from './ejemplos.js';
import { descargarBlob, exportarPng, exportarSvg } from './exportar.js';

const CLAVE_TEMA = 'neuromap:tema';
const DURACION_AVISO_MS = 4000;
const ESPERA_EDICION_MS = 400;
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

const ICONOS_EJEMPLO = {
  'guia-rapida': `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path></svg>`,
  'ciclo-del-agua': `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>`,
  'plan-de-proyecto': `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="2" width="8" height="4" rx="1"></rect><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><path d="M9 12h6"></path><path d="M9 16h4"></path></svg>`,
};

const ICONO_EJEMPLO_DEFECTO = `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>`;

const CONSULTA_OSCURO = window.matchMedia
  ? window.matchMedia('(prefers-color-scheme: dark)')
  : null;

function obtenerStorageSeguro() {
  try {
    return window.localStorage;
  } catch (error) {
    console.warn('No se pudo acceder a localStorage:', error);
    return null;
  }
}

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

function contieneArchivos(evento) {
  const tipos = evento.dataTransfer?.types;
  return Boolean(tipos && Array.from(tipos).includes('Files'));
}

function iniciar() {
  const svgElemento = document.getElementById('mindmap-svg');
  const menuAncla = document.getElementById('menu-ancla');
  const botonArchivo = document.getElementById('btn-archivo');
  const menuArchivo = document.getElementById('menu-archivo');
  const menuEjemplosRotulo = document.getElementById('menu-ejemplos-rotulo');
  const itemAbrir = document.getElementById('menu-abrir');
  const itemDescargar = document.getElementById('menu-descargar');
  const itemExportarPng = document.getElementById('menu-exportar-png');
  const itemExportarSvg = document.getElementById('menu-exportar-svg');
  const inputArchivo = document.getElementById('input-archivo');
  const avisoEstado = document.getElementById('aviso-estado');
  const dropOverlay = document.getElementById('drop-overlay');
  const botonAjustar = document.getElementById('btn-ajustar');
  const botonTema = document.getElementById('btn-tema');
  const iconoTema = document.getElementById('tema-icono');
  const etiquetaTema = document.getElementById('tema-etiqueta');
  const botonEditar = document.getElementById('btn-editar');
  const botonCerrarEditor = document.getElementById('btn-cerrar-editor');
  const editorDialog = document.getElementById('editor-dialog');
  const markdownInput = document.getElementById('markdown-input');

  const mapa = crearMapa(svgElemento);
  const almacen = crearAlmacen(obtenerStorageSeguro());

  let modoTemaActual = leerModoGuardado();
  const refsTema = { botonTema, iconoTema, etiquetaTema };
  aplicarTema(modoTemaActual, refsTema);

  let modificado = false;
  let exportando = false;
  let temporizadorEdicion = null;
  let temporizadorAviso = null;

  function mostrarAviso(mensaje) {
    clearTimeout(temporizadorAviso);
    avisoEstado.textContent = '';
    avisoEstado.textContent = mensaje;
    avisoEstado.classList.add('es-visible');
    temporizadorAviso = setTimeout(() => {
      avisoEstado.classList.remove('es-visible');
    }, DURACION_AVISO_MS);
  }

  function obtenerItemsMenu() {
    return Array.from(menuArchivo.querySelectorAll('[role="menuitem"]:not(:disabled)'));
  }

  function abrirMenu() {
    menuArchivo.hidden = false;
    botonArchivo.setAttribute('aria-expanded', 'true');
    const items = obtenerItemsMenu();
    if (items.length > 0) {
      items[0].focus();
    }
  }

  function cerrarMenu({ devolverFoco = false } = {}) {
    if (menuArchivo.hidden) return;
    menuArchivo.hidden = true;
    botonArchivo.setAttribute('aria-expanded', 'false');
    if (devolverFoco) {
      botonArchivo.focus();
    }
  }

  function aplicarContenido(texto) {
    clearTimeout(temporizadorEdicion);
    markdownInput.value = texto;
    markdownInput.setSelectionRange(0, 0);
    markdownInput.scrollTop = 0;
    mapa.dibujar(parsearMarkdown(texto));
    ajustarTrasImagenes();
  }

  // Las ilustraciones agrandan las tarjetas al cargar: se vuelve a encuadrar
  // cuando terminan (máximo 2 s), salvo que el usuario ya haya movido el mapa.
  function ajustarTrasImagenes() {
    mapa.ajustarVista({ animar: false });
    const pendientes = [...svgElemento.querySelectorAll('img')].filter((img) => !img.complete);
    if (pendientes.length === 0) return;

    let movido = false;
    const marcarMovido = () => {
      movido = true;
    };
    svgElemento.addEventListener('pointerdown', marcarMovido);
    svgElemento.addEventListener('wheel', marcarMovido, { passive: true });

    const cargas = pendientes.map(
      (img) =>
        new Promise((resolver) => {
          img.addEventListener('load', resolver, { once: true });
          img.addEventListener('error', resolver, { once: true });
        }),
    );
    const limite = new Promise((resolver) => setTimeout(resolver, 2000));

    Promise.race([Promise.all(cargas), limite]).then(() => {
      svgElemento.removeEventListener('pointerdown', marcarMovido);
      svgElemento.removeEventListener('wheel', marcarMovido);
      if (!movido) {
        requestAnimationFrame(() => mapa.ajustarVista({ animar: false }));
      }
    });
  }

  function confirmarReemplazo() {
    if (!modificado) return true;
    return window.confirm('Tienes cambios sin descargar. ¿Quieres reemplazar el mapa actual?');
  }

  async function cargarEjemplo(ejemplo, { verificarCambios = true, esInicial = false } = {}) {
    if (verificarCambios && !confirmarReemplazo()) {
      return;
    }

    try {
      const respuesta = await fetch(ejemplo.ruta);
      if (!respuesta.ok) {
        throw new Error(`No se pudo cargar el ejemplo (HTTP ${respuesta.status})`);
      }
      const texto = await respuesta.text();
      modificado = false;
      aplicarContenido(texto);
      if (!esInicial) {
        almacen.guardar({ texto, modificado: false });
      }
    } catch (error) {
      console.error('Error al cargar el ejemplo:', error);
      if (esInicial) {
        mapa.dibujar({ name: 'No se pudo cargar el ejemplo', body: '' });
        mapa.ajustarVista({ animar: false });
      } else {
        mostrarAviso('No se pudo cargar el ejemplo.');
      }
    }
  }

  async function abrirArchivo(archivo) {
    if (!archivo) return;

    const validacion = validarArchivo(archivo);
    if (!validacion.ok) {
      mostrarAviso(validacion.motivo);
      return;
    }

    if (!confirmarReemplazo()) {
      return;
    }

    try {
      const texto = await archivo.text();
      modificado = false;
      aplicarContenido(texto);
      almacen.guardar({ texto, modificado: false });
      mostrarAviso(`Archivo abierto: ${archivo.name}`);
    } catch (error) {
      console.error('Error al leer el archivo:', error);
      mostrarAviso('No se pudo leer el archivo.');
    }
  }

  function descargarMarkdown() {
    const texto = markdownInput.value;
    const nombre = `${nombreBase(texto)}.md`;
    const blob = new Blob([texto], { type: 'text/markdown;charset=utf-8' });
    descargarBlob(blob, nombre);
    modificado = false;
    almacen.guardar({ texto, modificado: false });
  }

  function actualizarBotonesExportar(deshabilitado) {
    itemExportarPng.disabled = deshabilitado;
    itemExportarSvg.disabled = deshabilitado;
  }

  async function ejecutarExportacion(formato) {
    if (exportando) return;
    exportando = true;
    actualizarBotonesExportar(true);
    const nombre = nombreBase(markdownInput.value);

    try {
      const resultado =
        formato === 'png'
          ? await exportarPng(svgElemento, nombre)
          : await exportarSvg(svgElemento, nombre);

      if (resultado && resultado.imagenesOmitidas > 0) {
        mostrarAviso('Algunas imágenes no se pudieron incluir en la exportación.');
      } else {
        mostrarAviso(formato === 'png' ? 'PNG exportado' : 'SVG exportado');
      }
    } catch (error) {
      console.error(`Error al exportar ${formato.toUpperCase()}:`, error);
      mostrarAviso(
        formato === 'png' ? 'No se pudo exportar el PNG.' : 'No se pudo exportar el SVG.',
      );
    } finally {
      exportando = false;
      actualizarBotonesExportar(false);
    }
  }

  function poblarEjemplos() {
    const botones = EJEMPLOS.map((ejemplo) => {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'menu-item';
      boton.setAttribute('role', 'menuitem');
      boton.dataset.ejemplo = ejemplo.id;
      boton.innerHTML = ICONOS_EJEMPLO[ejemplo.id] || ICONO_EJEMPLO_DEFECTO;

      const etiqueta = document.createElement('span');
      etiqueta.textContent = ejemplo.titulo;
      boton.appendChild(etiqueta);

      boton.addEventListener('click', () => {
        cerrarMenu({ devolverFoco: false });
        cargarEjemplo(ejemplo);
      });

      return boton;
    });

    menuEjemplosRotulo.after(...botones);
  }

  poblarEjemplos();

  botonArchivo.addEventListener('click', () => {
    if (menuArchivo.hidden) {
      abrirMenu();
    } else {
      cerrarMenu({ devolverFoco: false });
    }
  });

  botonArchivo.addEventListener('keydown', (evento) => {
    if (evento.key === 'ArrowDown' && menuArchivo.hidden) {
      evento.preventDefault();
      abrirMenu();
    }
  });

  menuArchivo.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      evento.stopPropagation();
      cerrarMenu({ devolverFoco: true });
      return;
    }

    if (evento.key === 'Tab') {
      cerrarMenu({ devolverFoco: false });
      return;
    }

    const items = obtenerItemsMenu();
    if (items.length === 0) return;

    const indiceActual = items.indexOf(document.activeElement);
    if (evento.key === 'ArrowDown') {
      evento.preventDefault();
      const siguiente = indiceActual >= 0 ? (indiceActual + 1) % items.length : 0;
      items[siguiente].focus();
    } else if (evento.key === 'ArrowUp') {
      evento.preventDefault();
      const anterior =
        indiceActual >= 0 ? (indiceActual - 1 + items.length) % items.length : items.length - 1;
      items[anterior].focus();
    } else if (evento.key === 'Home') {
      evento.preventDefault();
      items[0].focus();
    } else if (evento.key === 'End') {
      evento.preventDefault();
      items[items.length - 1].focus();
    }
  });

  document.addEventListener('pointerdown', (evento) => {
    if (!menuArchivo.hidden && !menuAncla.contains(evento.target)) {
      cerrarMenu({ devolverFoco: false });
    }
  });

  itemAbrir.addEventListener('click', () => {
    cerrarMenu({ devolverFoco: false });
    inputArchivo.click();
  });

  itemDescargar.addEventListener('click', () => {
    const desdeMenu = menuArchivo.contains(document.activeElement);
    cerrarMenu({ devolverFoco: desdeMenu });
    descargarMarkdown();
  });

  itemExportarPng.addEventListener('click', () => {
    const desdeMenu = menuArchivo.contains(document.activeElement);
    cerrarMenu({ devolverFoco: desdeMenu });
    ejecutarExportacion('png');
  });

  itemExportarSvg.addEventListener('click', () => {
    const desdeMenu = menuArchivo.contains(document.activeElement);
    cerrarMenu({ devolverFoco: desdeMenu });
    ejecutarExportacion('svg');
  });

  inputArchivo.addEventListener('change', () => {
    const archivo = inputArchivo.files?.[0];
    inputArchivo.value = '';
    if (archivo) {
      abrirArchivo(archivo);
    }
  });

  function mostrarCapaArrastre() {
    if (dropOverlay.hidden) {
      dropOverlay.hidden = false;
    }
  }

  function ocultarCapaArrastre() {
    if (!dropOverlay.hidden) {
      dropOverlay.hidden = true;
    }
  }

  window.addEventListener('dragenter', (evento) => {
    if (!contieneArchivos(evento)) return;
    evento.preventDefault();
    mostrarCapaArrastre();
  });

  window.addEventListener('dragover', (evento) => {
    if (!contieneArchivos(evento)) return;
    evento.preventDefault();
    if (evento.dataTransfer) {
      evento.dataTransfer.dropEffect = 'copy';
    }
    mostrarCapaArrastre();
  });

  dropOverlay.addEventListener('dragleave', (evento) => {
    if (
      evento.target === dropOverlay &&
      (!evento.relatedTarget || !document.documentElement.contains(evento.relatedTarget))
    ) {
      ocultarCapaArrastre();
    }
  });

  document.addEventListener('dragleave', (evento) => {
    if (!evento.relatedTarget) {
      ocultarCapaArrastre();
    }
  });

  window.addEventListener('drop', (evento) => {
    if (!contieneArchivos(evento)) {
      ocultarCapaArrastre();
      return;
    }
    evento.preventDefault();
    ocultarCapaArrastre();
    const archivo = evento.dataTransfer?.files?.[0];
    if (archivo) {
      abrirArchivo(archivo);
    }
  });

  window.addEventListener('dragend', ocultarCapaArrastre);
  window.addEventListener('blur', ocultarCapaArrastre);

  window.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && !dropOverlay.hidden) {
      evento.preventDefault();
      ocultarCapaArrastre();
      return;
    }

    if (evento.key === 'Escape' && !menuArchivo.hidden) {
      evento.preventDefault();
      cerrarMenu({ devolverFoco: true });
      return;
    }

    if ((evento.ctrlKey || evento.metaKey) && !evento.altKey && !evento.shiftKey) {
      const tecla = evento.key.toLowerCase();
      if (tecla === 'o') {
        evento.preventDefault();
        cerrarMenu({ devolverFoco: false });
        inputArchivo.click();
      } else if (tecla === 's') {
        evento.preventDefault();
        cerrarMenu({ devolverFoco: false });
        descargarMarkdown();
      }
    }
  });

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
    cerrarMenu({ devolverFoco: false });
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

  markdownInput.addEventListener('input', () => {
    if (!modificado) {
      modificado = true;
      almacen.guardar({ texto: markdownInput.value, modificado: true });
    }
    clearTimeout(temporizadorEdicion);
    temporizadorEdicion = setTimeout(() => {
      const texto = markdownInput.value;
      mapa.dibujar(parsearMarkdown(texto));
      almacen.guardar({ texto, modificado });
    }, ESPERA_EDICION_MS);
  });

  const estadoGuardado = almacen.leer();
  if (estadoGuardado && estadoGuardado.texto.trim().length > 0) {
    modificado = estadoGuardado.modificado;
    aplicarContenido(estadoGuardado.texto);
  } else {
    cargarEjemplo(EJEMPLOS[0], { verificarCambios: false, esInicial: true });
  }
}

iniciar();
