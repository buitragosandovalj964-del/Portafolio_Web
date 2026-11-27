/**
 * Utilidades seguras de manipulación del DOM para evitar inyección HTML.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Utilidades = App.Utilidades || {};

  /**
   * Escapa caracteres especiales HTML para inserción segura en plantillas.
   * @param {*} valor
   * @returns {string}
   */
  function escaparHtml(valor) {
    if (valor === null || valor === undefined) return '';
    return String(valor)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Crea un elemento DOM con clases, atributos y texto seguro.
   */
  function crearElemento(etiqueta, opciones = {}, hijos = []) {
    const el = document.createElement(etiqueta);
    if (opciones.clase) el.className = opciones.clase;
    if (opciones.texto !== undefined) el.textContent = opciones.texto;
    if (opciones.atributos) {
      Object.entries(opciones.atributos).forEach(([k, v]) => {
        if (v !== null && v !== undefined) el.setAttribute(k, String(v));
      });
    }
    if (opciones.dataset) {
      Object.entries(opciones.dataset).forEach(([k, v]) => {
        el.dataset[k] = String(v);
      });
    }
    if (opciones.onClick) {
      el.addEventListener('click', opciones.onClick);
    }
    hijos.forEach((hijo) => {
      if (typeof hijo === 'string') {
        el.appendChild(document.createTextNode(hijo));
      } else if (hijo instanceof Node) {
        el.appendChild(hijo);
      }
    });
    return el;
  }

  /**
   * Limpia el contenido de un contenedor DOM.
   * @param {HTMLElement} elemento
   */
  function limpiarElemento(elemento) {
    if (!elemento) return;
    while (elemento.firstChild) {
      elemento.removeChild(elemento.firstChild);
    }
  }

  /**
   * Retorna el marcado de un icono Lucide.
   * @param {string} nombre
   * @param {string} claseExtra
   * @returns {string}
   */
  function icono(nombre, claseExtra = '') {
    return `<i data-lucide="${escaparHtml(nombre)}" class="${escaparHtml(claseExtra)}"></i>`;
  }

  /**
   * Inicializa los iconos Lucide dentro de un contenedor o todo el documento.
   */
  function refrescarIconos() {
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      global.lucide.createIcons();
    }
  }

  /**
   * Retorna HTML seguro de una etiqueta de estado de color.
   * @param {string} estado
   * @returns {string}
   */
  function etiquetaEstado(estado) {
    const mapa = {
      'Recibido': 'etiqueta-info',
      'En preparación': 'etiqueta-advertencia',
      'Listo': 'etiqueta-rosado',
      'Entregado': 'etiqueta-exito',
      'Cancelado': 'etiqueta-peligro',
      'Activo': 'etiqueta-exito',
      'Inactivo': 'etiqueta-neutro',
      'Pagada': 'etiqueta-exito',
      'Pagado': 'etiqueta-exito',
      'Pendiente': 'etiqueta-advertencia',
      'Abono parcial': 'etiqueta-info',
      'Vencida': 'etiqueta-peligro',
      'Efectivo': 'etiqueta-exito',
      'Transferencia': 'etiqueta-info',
      'Crédito': 'etiqueta-advertencia',
      'Mixto': 'etiqueta-rosado',
      'Entrada': 'etiqueta-exito',
      'Salida': 'etiqueta-peligro',
      'Ajuste': 'etiqueta-info',
      'Ingreso': 'etiqueta-exito',
      'Egreso': 'etiqueta-peligro',
      'Gasto': 'etiqueta-advertencia'
    };
    const clase = mapa[estado] || 'etiqueta-neutro';
    return `<span class="etiqueta ${clase}">${escaparHtml(estado)}</span>`;
  }

  App.Utilidades.DOM = {
    escaparHtml,
    crearElemento,
    limpiarElemento,
    icono,
    refrescarIconos,
    etiquetaEstado
  };
})(window);
