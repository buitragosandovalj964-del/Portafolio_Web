/**
 * Sistema de notificaciones visuales (Toast) y alertas del sistema.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Utilidades = App.Utilidades || {};

  function mostrar(mensaje, tipo = 'info', titulo = '') {
    const contenedor = document.getElementById('contenedor-toasts');
    if (!contenedor) return;

    const titulosDefecto = {
      exito: 'Operación exitosa',
      error: 'Atención',
      advertencia: 'Advertencia',
      info: 'Información'
    };

    const iconos = {
      exito: 'check-circle-2',
      error: 'alert-octagon',
      advertencia: 'alert-triangle',
      info: 'info'
    };

    const toast = document.createElement('div');
    toast.className = `toast ${tipo}`;

    const iconoWrap = document.createElement('div');
    iconoWrap.innerHTML = `<i data-lucide="${iconos[tipo] || 'info'}"></i>`;

    const contenido = document.createElement('div');
    contenido.className = 'toast-contenido';

    const tituloEl = document.createElement('div');
    tituloEl.className = 'toast-titulo';
    tituloEl.textContent = titulo || titulosDefecto[tipo] || 'Aviso';

    const mensajeEl = document.createElement('div');
    mensajeEl.className = 'toast-mensaje';
    mensajeEl.textContent = mensaje;

    contenido.appendChild(tituloEl);
    contenido.appendChild(mensajeEl);
    toast.appendChild(iconoWrap);
    toast.appendChild(contenido);

    contenedor.appendChild(toast);
    App.Utilidades.DOM.refrescarIconos();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(16px)';
      toast.style.transition = 'all 200ms ease';
      setTimeout(() => toast.remove(), 220);
    }, 3600);
  }

  App.Utilidades.Notificaciones = {
    exito: (msg, titulo) => mostrar(msg, 'exito', titulo),
    error: (msg, titulo) => mostrar(msg, 'error', titulo),
    advertencia: (msg, titulo) => mostrar(msg, 'advertencia', titulo),
    info: (msg, titulo) => mostrar(msg, 'info', titulo)
  };
})(window);
