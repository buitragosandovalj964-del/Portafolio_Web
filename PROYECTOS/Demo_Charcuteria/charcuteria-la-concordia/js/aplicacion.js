/**
 * Punto de entrada principal de LA CHARCUTERÍA LA CONCORDIA — SISTEMA DE GESTIÓN.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});

  document.addEventListener('DOMContentLoaded', () => {
    // 1. Cargar datos iniciales / localStorage
    App.Datos.Almacen.cargarEstado();

    // 2. Mostrar fecha actual en barra superior
    const fechaEl = document.getElementById('topbar-fecha-actual');
    if (fechaEl) {
      fechaEl.textContent = App.Utilidades.Formato.fechaLargaHoy();
    }

    // 3. Configurar navegación lateral
    document.querySelectorAll('.enlace-nav').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.Navegacion.irA(btn.dataset.ruta);
      });
    });

    // 4. Menú móvil
    const btnMenu = document.getElementById('btn-menu-movil');
    const overlay = document.getElementById('overlay-sidebar');
    if (btnMenu) btnMenu.addEventListener('click', App.Navegacion.abrirMenuMovil);
    if (overlay) overlay.addEventListener('click', App.Navegacion.cerrarMenuMovil);

    // 5. Panel de notificaciones y menú de perfil
    const btnNotif = document.getElementById('btn-notificaciones');
    const panelNotif = document.getElementById('panel-notificaciones');
    const btnPerfil = document.getElementById('btn-perfil-usuario');
    const panelPerfil = document.getElementById('panel-perfil');

    if (btnNotif && panelNotif) {
      btnNotif.addEventListener('click', (e) => {
        e.stopPropagation();
        panelPerfil.classList.remove('abierto');
        panelNotif.classList.toggle('abierto');
      });
    }

    if (btnPerfil && panelPerfil) {
      btnPerfil.addEventListener('click', (e) => {
        e.stopPropagation();
        panelNotif.classList.remove('abierto');
        panelPerfil.classList.toggle('abierto');
      });
    }

    document.addEventListener('click', () => {
      if (panelNotif) panelNotif.classList.remove('abierto');
      if (panelPerfil) panelPerfil.classList.remove('abierto');
    });

    document.querySelectorAll('.accion-perfil-ruta').forEach((btn) => {
      btn.addEventListener('click', () => {
        panelPerfil.classList.remove('abierto');
        App.Navegacion.irA(btn.dataset.ruta);
      });
    });

    // 6. Inicializar usuario, indicadores y vista Dashboard
    App.Navegacion.actualizarUsuarioTopbar();
    App.Navegacion.irA('dashboard');
    App.Utilidades.DOM.refrescarIconos();
  });
})(window);
