/**
 * Módulo 5A: Gestión de Proveedores.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Modulos = App.Modulos || {};

  function renderizar(contenedor) {
    const { icono, escaparHtml, etiquetaEstado, refrescarIconos } = App.Utilidades.DOM;
    const proveedores = App.Servicios.Proveedores.listarProveedores();

    contenedor.innerHTML = `
      <div class="cabecera-modulo">
        <div class="cabecera-modulo-info">
          <h2>Proveedores</h2>
          <p>Directorio de frigoríficos, plantas de embutidos y distribuidores de lácteos.</p>
        </div>
        <div class="acciones-modulo">
          <button type="button" class="btn btn-primario" id="btn-nuevo-proveedor">
            ${icono('plus-circle')} Nuevo proveedor
          </button>
        </div>
      </div>

      <div class="tarjeta">
        <div class="tabla-contenedor">
          <table class="tabla-datos">
            <thead>
              <tr>
                <th>Nombre comercial</th>
                <th>NIT / Identificación</th>
                <th>Contacto</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${proveedores
                .map(
                  (pr) => `
                <tr>
                  <td>
                    <div class="negrita">${escaparHtml(pr.nombreComercial)}</div>
                    <div class="texto-tenue" style="font-size:0.75rem">${escaparHtml(pr.direccion)}</div>
                  </td>
                  <td class="fuente-mono">${escaparHtml(pr.nit)}</td>
                  <td>${escaparHtml(pr.contacto)}</td>
                  <td>${escaparHtml(pr.telefono)}</td>
                  <td>${escaparHtml(pr.correo)}</td>
                  <td>${etiquetaEstado(pr.estado)}</td>
                  <td>
                    <button type="button" class="btn-icono btn-editar-prov" data-id="${pr.id}" title="Editar proveedor">${icono('pencil')}</button>
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contenedor.querySelector('#btn-nuevo-proveedor').addEventListener('click', () => abrirFormularioProveedor());
    contenedor.querySelectorAll('.btn-editar-prov').forEach((b) =>
      b.addEventListener('click', () => abrirFormularioProveedor(b.dataset.id))
    );

    refrescarIconos();
  }

  function abrirFormularioProveedor(provId = null) {
    const { escaparHtml } = App.Utilidades.DOM;
    const pr = provId ? App.Servicios.Proveedores.obtenerProveedorPorId(provId) : null;

    const div = document.createElement('div');
    div.innerHTML = `
      <div class="formulario-grid">
        <div class="campo-formulario ancho-completo">
          <label>Nombre comercial <span class="obligatorio">*</span></label>
          <input type="text" id="prov-nombre" value="${pr ? escaparHtml(pr.nombreComercial) : ''}">
        </div>
        <div class="campo-formulario">
          <label>NIT o identificación <span class="obligatorio">*</span></label>
          <input type="text" id="prov-nit" value="${pr ? escaparHtml(pr.nit) : ''}">
        </div>
        <div class="campo-formulario">
          <label>Contacto <span class="obligatorio">*</span></label>
          <input type="text" id="prov-contacto" value="${pr ? escaparHtml(pr.contacto) : ''}">
        </div>
        <div class="campo-formulario">
          <label>Teléfono <span class="obligatorio">*</span></label>
          <input type="text" id="prov-telefono" value="${pr ? escaparHtml(pr.telefono) : ''}">
        </div>
        <div class="campo-formulario">
          <label>Correo electrónico</label>
          <input type="email" id="prov-correo" value="${pr ? escaparHtml(pr.correo) : ''}">
        </div>
        <div class="campo-formulario ancho-completo">
          <label>Dirección</label>
          <input type="text" id="prov-direccion" value="${pr ? escaparHtml(pr.direccion) : ''}">
        </div>
      </div>
    `;

    App.Utilidades.Modales.abrirModal({
      titulo: pr ? 'Editar Proveedor' : 'Registrar Proveedor',
      contenido: div,
      botones: [
        { texto: 'Cancelar', clase: 'btn btn-contorno', alHacerClic: App.Utilidades.Modales.cerrarModal },
        {
          texto: 'Guardar proveedor',
          clase: 'btn btn-primario',
          alHacerClic: () => {
            const datos = {
              nombreComercial: div.querySelector('#prov-nombre').value.trim(),
              nit: div.querySelector('#prov-nit').value.trim(),
              contacto: div.querySelector('#prov-contacto').value.trim(),
              telefono: div.querySelector('#prov-telefono').value.trim(),
              correo: div.querySelector('#prov-correo').value.trim(),
              direccion: div.querySelector('#prov-direccion').value.trim()
            };
            if (!App.Utilidades.Validaciones.esTextoValido(datos.nombreComercial) || !App.Utilidades.Validaciones.esTextoValido(datos.nit)) {
              App.Utilidades.Notificaciones.error('Nombre comercial y NIT son obligatorios.');
              return;
            }
            App.Servicios.Proveedores.guardarProveedor(datos, pr ? pr.id : null);
            App.Utilidades.Modales.cerrarModal();
            App.Utilidades.Notificaciones.exito('Proveedor guardado correctamente.');
            App.Navegacion.recargarVistaActual();
          }
        }
      ]
    });
  }

  App.Modulos.Proveedores = { renderizar };
})(window);
