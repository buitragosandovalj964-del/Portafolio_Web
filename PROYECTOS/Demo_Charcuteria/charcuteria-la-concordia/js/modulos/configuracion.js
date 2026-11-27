/**
 * Módulo 11: Configuración del Sistema y Datos de Demostración.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Modulos = App.Modulos || {};

  function renderizar(contenedor) {
    const { icono, escaparHtml, refrescarIconos } = App.Utilidades.DOM;
    const estado = App.Datos.Almacen.cargarEstado();
    const emp = estado.empresa;

    contenedor.innerHTML = `
      <div class="cabecera-modulo">
        <div class="cabecera-modulo-info">
          <h2>Configuración del Sistema</h2>
          <p>Datos comerciales del establecimiento y herramientas de demostración.</p>
        </div>
      </div>

      <div class="dashboard-inferior">
        <div class="tarjeta">
          <div class="tarjeta-cabecera">
            <h3 class="tarjeta-titulo">${icono('store')} Información del Negocio</h3>
          </div>
          <div class="tarjeta-cuerpo">
            <div class="formulario-grid">
              <div class="campo-formulario ancho-completo">
                <label>Nombre comercial</label>
                <input type="text" id="cfg-nombre" value="${escaparHtml(emp.nombre)}">
              </div>
              <div class="campo-formulario">
                <label>NIT</label>
                <input type="text" id="cfg-nit" value="${escaparHtml(emp.nit)}">
              </div>
              <div class="campo-formulario">
                <label>Teléfono</label>
                <input type="text" id="cfg-tel" value="${escaparHtml(emp.telefono)}">
              </div>
              <div class="campo-formulario ancho-completo">
                <label>Dirección</label>
                <input type="text" id="cfg-dir" value="${escaparHtml(emp.direccion)}">
              </div>
            </div>
            <div style="margin-top:16px; text-align:right;">
              <button type="button" class="btn btn-primario" id="cfg-guardar">${icono('save')} Guardar información</button>
            </div>
          </div>
        </div>

        <div class="tarjeta">
          <div class="tarjeta-cabecera">
            <h3 class="tarjeta-titulo">${icono('database')} Datos de Demostración</h3>
          </div>
          <div class="tarjeta-cuerpo">
            <p style="font-size:0.88rem; color:var(--color-texto-secundario); margin-bottom:14px;">
              Todos los cambios realizados durante la presentación se conservan automáticamente en el navegador mediante <code>localStorage</code>.
              Si deseas volver al estado inicial de la demostración, utiliza el siguiente botón:
            </p>
            <button type="button" class="btn btn-peligro" id="cfg-restablecer">
              ${icono('rotate-ccw')} Restablecer datos de demostración
            </button>
          </div>
        </div>
      </div>
    `;

    contenedor.querySelector('#cfg-guardar').addEventListener('click', () => {
      estado.empresa.nombre = contenedor.querySelector('#cfg-nombre').value.trim() || emp.nombre;
      estado.empresa.nit = contenedor.querySelector('#cfg-nit').value.trim();
      estado.empresa.telefono = contenedor.querySelector('#cfg-tel').value.trim();
      estado.empresa.direccion = contenedor.querySelector('#cfg-dir').value.trim();
      App.Datos.Almacen.guardarEstado(estado);
      App.Utilidades.Notificaciones.exito('Información del negocio actualizada.');
    });

    contenedor.querySelector('#cfg-restablecer').addEventListener('click', () => {
      App.Utilidades.Modales.confirmarAccion({
        titulo: '¿Restablecer datos de demostración?',
        mensaje: 'Se restaurarán los pedidos, ventas, inventario y movimientos iniciales de ejemplo.',
        textoConfirmar: 'Sí, restablecer',
        claseConfirmar: 'btn-peligro',
        alConfirmar: () => {
          App.Datos.Almacen.restablecerDemostracion();
          App.Navegacion.actualizarIndicadorCajaSidebar();
          App.Navegacion.actualizarUsuarioTopbar();
          App.Utilidades.Notificaciones.exito('Datos iniciales restaurados.');
          App.Navegacion.recargarVistaActual();
        }
      });
    });

    refrescarIconos();
  }

  App.Modulos.Configuracion = { renderizar };
})(window);
