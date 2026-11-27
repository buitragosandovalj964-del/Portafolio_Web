/**
 * Sistema reutilizable de ventanas modales y confirmaciones.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Utilidades = App.Utilidades || {};

  function obtenerElementos() {
    return {
      fondo: document.getElementById('modal-principal'),
      caja: document.getElementById('modal-caja'),
      titulo: document.getElementById('modal-titulo'),
      cuerpo: document.getElementById('modal-cuerpo'),
      pie: document.getElementById('modal-pie')
    };
  }

  function cerrarModal() {
    const { fondo } = obtenerElementos();
    if (fondo) {
      fondo.classList.remove('abierto');
    }
  }

  /**
   * Abre un modal con título, contenido HTML o Nodo, y botones de pie.
   */
  function abrirModal({ titulo, contenido, tamano = 'normal', botones = [] }) {
    const { fondo, caja, titulo: tituloEl, cuerpo, pie } = obtenerElementos();
    if (!fondo) return;

    caja.className = 'modal-caja';
    if (tamano === 'grande') caja.classList.add('modal-grande');
    if (tamano === 'chico') caja.classList.add('modal-chico');

    tituloEl.textContent = titulo || '';
    App.Utilidades.DOM.limpiarElemento(cuerpo);
    App.Utilidades.DOM.limpiarElemento(pie);

    if (typeof contenido === 'string') {
      cuerpo.innerHTML = contenido;
    } else if (contenido instanceof Node) {
      cuerpo.appendChild(contenido);
    }

    if (botones.length === 0) {
      const btnCerrar = App.Utilidades.DOM.crearElemento('button', {
        clase: 'btn btn-contorno',
        texto: 'Cerrar',
        atributos: { type: 'button' },
        onClick: cerrarModal
      });
      pie.appendChild(btnCerrar);
    } else {
      botones.forEach((b) => {
        const btn = App.Utilidades.DOM.crearElemento('button', {
          clase: b.clase || 'btn btn-contorno',
          texto: b.texto,
          atributos: { type: b.type || 'button' },
          onClick: () => {
            if (typeof b.alHacerClic === 'function') {
              b.alHacerClic();
            } else {
              cerrarModal();
            }
          }
        });
        pie.appendChild(btn);
      });
    }

    fondo.classList.add('abierto');
    App.Utilidades.DOM.refrescarIconos();
  }

  /**
   * Diálogo de confirmación antes de operaciones importantes.
   */
  function confirmarAccion({ titulo, mensaje, textoConfirmar = 'Confirmar', claseConfirmar = 'btn-primario', alConfirmar }) {
    const p = document.createElement('p');
    p.style.fontSize = '0.94rem';
    p.style.color = 'var(--color-texto-secundario)';
    p.textContent = mensaje;

    abrirModal({
      titulo: titulo || 'Confirmar operación',
      contenido: p,
      tamano: 'chico',
      botones: [
        { texto: 'Cancelar', clase: 'btn btn-contorno', alHacerClic: cerrarModal },
        {
          texto: textoConfirmar,
          clase: `btn ${claseConfirmar}`,
          alHacerClic: () => {
            cerrarModal();
            if (typeof alConfirmar === 'function') alConfirmar();
          }
        }
      ]
    });
  }

  // Cierre con Escape o clic fuera
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarModal();
  });

  document.addEventListener('DOMContentLoaded', () => {
    const fondo = document.getElementById('modal-principal');
    const btnCerrar = document.getElementById('modal-btn-cerrar');
    if (btnCerrar) btnCerrar.addEventListener('click', cerrarModal);
    if (fondo) {
      fondo.addEventListener('click', (e) => {
        if (e.target === fondo) cerrarModal();
      });
    }
  });

  App.Utilidades.Modales = {
    abrirModal,
    cerrarModal,
    confirmarAccion
  };
})(window);
