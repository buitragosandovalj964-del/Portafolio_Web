/**
 * INTERFAZ DE PROYECTOS
 * Dibuja filtros y tarjetas a partir de js/proyectos-data.js y gestiona el
 * modal de "Caso de estudio" (foco, Escape, bloqueo de scroll).
 */
(function () {
  const rejilla = document.getElementById('rejilla-proyectos');
  const contenedorFiltros = document.getElementById('filtros-proyectos');
  const contador = document.getElementById('contador-proyectos');
  const modal = document.getElementById('modal-proyecto');
  if (!rejilla || !contenedorFiltros || !modal || !window.PROYECTOS_DATA) return;

  const proyectos = window.PROYECTOS_DATA;
  const categorias = window.CATEGORIAS_PROYECTOS || [];
  const formatear = (numero) => String(numero).padStart(2, '0');

  const crearElemento = (etiqueta, clase, texto) => {
    const elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  };

  /* ---------- Filtros ---------- */
  const contarCategoria = (clave) => (clave === 'todos' ? proyectos.length : proyectos.filter((p) => p.categoria === clave).length);

  categorias.forEach((categoria) => {
    const boton = crearElemento('button', 'filtro', categoria.etiqueta);
    boton.type = 'button';
    boton.dataset.categoria = categoria.clave;
    boton.setAttribute('aria-pressed', String(categoria.clave === 'todos'));
    boton.appendChild(crearElemento('sup', '', formatear(contarCategoria(categoria.clave))));
    boton.addEventListener('click', () => aplicarFiltro(categoria.clave));
    contenedorFiltros.appendChild(boton);
  });

  /* ---------- Tarjetas ---------- */
  const crearTarjeta = (proyecto) => {
    const tarjeta = crearElemento('button', `tarjeta${proyecto.destacado ? ' tarjeta--destacada' : ''}`);
    tarjeta.type = 'button';
    tarjeta.dataset.categoria = proyecto.categoria;
    tarjeta.dataset.id = proyecto.id;
    tarjeta.dataset.inclinar = proyecto.destacado ? '4' : '9';
    tarjeta.setAttribute('aria-haspopup', 'dialog');
    tarjeta.setAttribute('aria-label', `Abrir caso de estudio: ${proyecto.titulo}`);

    const tema = proyecto.tema;
    tarjeta.style.setProperty('--fondo-tarjeta', tema.fondo);
    tarjeta.style.setProperty('--color-texto', tema.texto);
    tarjeta.style.setProperty('--sombra-tarjeta', tema.sombra);

    const superior = crearElemento('div', 'tarjeta__superior');
    const etiquetas = crearElemento('div');
    etiquetas.style.cssText = 'display:flex;flex-wrap:wrap;gap:.5rem';
    etiquetas.appendChild(crearElemento('span', 'tarjeta__etiqueta', proyecto.etiquetaCategoria));
    if (proyecto.destacado) etiquetas.appendChild(crearElemento('span', 'tarjeta__estrella', '★ Proyecto principal'));
    const abrir = crearElemento('span', 'tarjeta__abrir', '+');
    abrir.setAttribute('aria-hidden', 'true');
    superior.append(etiquetas, abrir);

    const ilustracion = crearElemento('div', 'tarjeta__ilustracion');
    ilustracion.setAttribute('aria-hidden', 'true');
    window.aplicarTemaIlustracion(ilustracion, tema);
    window.cargarIlustracion(ilustracion, proyecto.ilustracion);

    const pie = crearElemento('div', 'tarjeta__pie');
    pie.append(crearElemento('h3', 'tarjeta__titulo', proyecto.titulo), crearElemento('p', 'tarjeta__resumen', proyecto.resumen));
    const lista = crearElemento('div', 'tarjeta__tecnologias');
    proyecto.stack.forEach((tecnologia) => lista.appendChild(crearElemento('span', 'tarjeta__tecnologia', tecnologia)));
    pie.appendChild(lista);

    tarjeta.append(superior, ilustracion, pie);
    tarjeta.addEventListener('click', () => abrirModal(proyecto, tarjeta));
    return tarjeta;
  };

  const tarjetas = proyectos.map(crearTarjeta);
  tarjetas.forEach((tarjeta) => rejilla.appendChild(tarjeta));
  if (window.activarInclinacion) window.activarInclinacion(rejilla);

  function aplicarFiltro(clave) {
    contenedorFiltros.querySelectorAll('.filtro').forEach((boton) => boton.setAttribute('aria-pressed', String(boton.dataset.categoria === clave)));
    if (clave === 'todos') rejilla.removeAttribute('data-filtrada'); else rejilla.setAttribute('data-filtrada', clave);

    let visibles = 0;
    tarjetas.forEach((tarjeta) => {
      const coincide = clave === 'todos' || tarjeta.dataset.categoria === clave;
      tarjeta.hidden = !coincide;
      if (coincide) {
        tarjeta.style.setProperty('--orden', visibles++);
        tarjeta.style.animation = 'none';
        void tarjeta.offsetWidth; // reinicia la animación de entrada
        tarjeta.style.animation = '';
      }
    });
    if (contador) contador.textContent = `${formatear(visibles)} / ${formatear(proyectos.length)}`;
  }

  /* ---------- Modal ---------- */
  const el = (id) => document.getElementById(id);
  const elementos = {
    cabecera: el('modal-cabecera'), categoria: el('modal-categoria'), titulo: el('modal-titulo'), impacto: el('modal-impacto'),
    ilustracion: el('modal-ilustracion'), contexto: el('modal-contexto'), descripcion: el('modal-descripcion'),
    bloqueDestacados: el('bloque-destacados'), tituloDestacados: el('titulo-destacados'), destacados: el('modal-destacados'),
    bloqueExtra: el('bloque-extra'), tituloExtra: el('titulo-extra'), extra: el('modal-extra'),
    tecnologias: el('modal-tecnologias'), repo: el('modal-repo'), demo: el('modal-demo'), panel: el('modal-panel')
  };
  let disparador = null;

  const rellenarLista = (lista, textos) => lista.replaceChildren(...textos.map((texto) => crearElemento('li', '', texto)));

  // "#" o vacío significa que el enlace no existe: el botón se oculta
  const configurarEnlace = (enlace, url, textoActivo, textoPendiente) => {
    const disponible = Boolean(url) && url !== '#';
    enlace.hidden = !disponible;
    enlace.firstChild.textContent = `${disponible ? textoActivo : textoPendiente} `;
    if (disponible) {
      enlace.href = url;
      enlace.removeAttribute('aria-disabled');
      enlace.removeAttribute('tabindex');
    } else {
      enlace.removeAttribute('href');
      enlace.setAttribute('aria-disabled', 'true');
      enlace.setAttribute('tabindex', '-1');
    }
  };

  function abrirModal(proyecto, origen) {
    disparador = origen;
    const tema = proyecto.tema;
    elementos.cabecera.style.setProperty('--fondo-modal', tema.fondo);
    elementos.cabecera.style.setProperty('--color-texto-modal', tema.texto);
    elementos.categoria.textContent = proyecto.etiquetaCategoria;
    elementos.titulo.textContent = proyecto.titulo;
    elementos.impacto.textContent = proyecto.impacto;
    elementos.contexto.textContent = proyecto.contexto;
    elementos.descripcion.textContent = proyecto.descripcion;

    elementos.tituloDestacados.textContent = proyecto.tituloDestacados || 'Lo más destacado';
    rellenarLista(elementos.destacados, proyecto.destacados);
    const hayExtra = proyecto.extra && proyecto.extra.length > 0;
    elementos.bloqueExtra.hidden = !hayExtra;
    if (hayExtra) { elementos.tituloExtra.textContent = proyecto.tituloExtra; rellenarLista(elementos.extra, proyecto.extra); }
    rellenarLista(elementos.tecnologias, proyecto.stack);

    window.aplicarTemaIlustracion(elementos.ilustracion, tema);
    window.cargarIlustracion(elementos.ilustracion, proyecto.ilustracion);

    configurarEnlace(elementos.repo, proyecto.urlRepo, 'Ver repositorio', 'Repositorio · próximamente');
    configurarEnlace(elementos.demo, proyecto.urlDemo, 'Ver demo en vivo', 'Demo · próximamente');

    modal.classList.add('esta-abierto');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('bloqueo-scroll');
    elementos.panel.scrollTop = 0;
    elementos.panel.focus({ preventScroll: true });
  }

  function cerrarModal() {
    if (!modal.classList.contains('esta-abierto')) return;
    modal.classList.remove('esta-abierto');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('bloqueo-scroll');
    if (disparador) disparador.focus({ preventScroll: true });
  }

  modal.querySelectorAll('[data-cerrar-modal]').forEach((elemento) => elemento.addEventListener('click', cerrarModal));

  document.addEventListener('keydown', (evento) => {
    if (!modal.classList.contains('esta-abierto')) return;
    if (evento.key === 'Escape') { cerrarModal(); return; }
    if (evento.key !== 'Tab') return;
    // Atrapa el foco dentro del modal
    const enfocables = Array.from(modal.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])')).filter((nodo) => !nodo.hidden);
    if (!enfocables.length) return;
    const primero = enfocables[0];
    const ultimo = enfocables[enfocables.length - 1];
    if (evento.shiftKey && (document.activeElement === primero || document.activeElement === elementos.panel)) { evento.preventDefault(); ultimo.focus(); }
    else if (!evento.shiftKey && document.activeElement === ultimo) { evento.preventDefault(); primero.focus(); }
  });

  [elementos.repo, elementos.demo].forEach((enlace) => enlace.addEventListener('click', (evento) => {
    if (enlace.getAttribute('aria-disabled') === 'true') evento.preventDefault();
  }));

  aplicarFiltro('todos');
})();
