/**
 * Módulo 3: Clientes y Restaurantes.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Modulos = App.Modulos || {};

  let busqueda = '';

  function renderizar(contenedor) {
    const { icono, escaparHtml, etiquetaEstado, refrescarIconos } = App.Utilidades.DOM;
    const { formatearMoneda, formatearFecha } = App.Utilidades.Formato;

    const clientes = App.Servicios.Clientes.listarClientes().filter((c) => {
      if (!busqueda) return true;
      const q = busqueda.toLowerCase();
      return (
        c.nombreComercial.toLowerCase().includes(q) ||
        c.contacto.toLowerCase().includes(q) ||
        c.identificacion.toLowerCase().includes(q)
      );
    });

    contenedor.innerHTML = `
      <div class="cabecera-modulo">
        <div class="cabecera-modulo-info">
          <h2>Clientes y Restaurantes</h2>
          <p>Directorio comercial de restaurantes aliados, historial de pedidos y saldos pendientes.</p>
        </div>
        <div class="acciones-modulo">
          <button type="button" class="btn btn-primario" id="btn-nuevo-cliente">
            ${icono('user-plus')} Nuevo restaurante
          </button>
        </div>
      </div>

      <div class="tarjeta">
        <div class="barra-filtros">
          <div class="campo-busqueda">
            ${icono('search')}
            <input type="text" id="cli-busqueda" placeholder="Buscar por nombre comercial, contacto o NIT..." value="${escaparHtml(busqueda)}">
          </div>
        </div>
        <div class="tabla-contenedor">
          <table class="tabla-datos">
            <thead>
              <tr>
                <th>Restaurante</th>
                <th>Identificación</th>
                <th>Contacto / Teléfono</th>
                <th class="texto-derecha">Total comprado</th>
                <th class="texto-derecha">Saldo pendiente</th>
                <th>Última compra</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody id="tabla-clientes-cuerpo"></tbody>
          </table>
        </div>
      </div>
    `;

    const tbody = contenedor.querySelector('#tabla-clientes-cuerpo');
    if (clientes.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8"><div class="estado-vacio">${icono('store')}<p>No se encontraron restaurantes.</p></div></td></tr>`;
    } else {
      tbody.innerHTML = clientes
        .map((c) => {
          const res = App.Servicios.Clientes.obtenerResumenCliente(c.id);
          return `
            <tr>
              <td>
                <div class="negrita">${escaparHtml(c.nombreComercial)}</div>
                <div class="texto-tenue" style="font-size:0.76rem">${escaparHtml(c.direccion)}</div>
              </td>
              <td class="fuente-mono">${escaparHtml(c.identificacion)}</td>
              <td>
                <div>${escaparHtml(c.contacto)}</div>
                <div class="texto-tenue" style="font-size:0.76rem">${escaparHtml(c.telefono)}</div>
              </td>
              <td class="texto-derecha negrita">${formatearMoneda(res.totalComprado)}</td>
              <td class="texto-derecha ${res.saldoPendiente > 0 ? 'texto-peligro negrita' : 'texto-tenue'}">${formatearMoneda(res.saldoPendiente)}</td>
              <td>${res.ultimaCompra ? formatearFecha(res.ultimaCompra) : 'Sin compras'}</td>
              <td>${etiquetaEstado(c.estado)}</td>
              <td>
                <div class="acciones-fila">
                  <button type="button" class="btn-icono btn-ver-cliente" data-id="${c.id}" title="Ver detalle">${icono('eye')}</button>
                  <button type="button" class="btn-icono btn-editar-cliente" data-id="${c.id}" title="Editar">${icono('pencil')}</button>
                </div>
              </td>
            </tr>
          `;
        })
        .join('');
    }

    contenedor.querySelector('#btn-nuevo-cliente').addEventListener('click', () => abrirFormularioCliente());
    contenedor.querySelector('#cli-busqueda').addEventListener('input', (e) => {
      busqueda = e.target.value;
      renderizar(contenedor);
    });
    contenedor.querySelectorAll('.btn-ver-cliente').forEach((b) =>
      b.addEventListener('click', () => verDetalleCliente(b.dataset.id))
    );
    contenedor.querySelectorAll('.btn-editar-cliente').forEach((b) =>
      b.addEventListener('click', () => abrirFormularioCliente(b.dataset.id))
    );

    refrescarIconos();
  }

  function abrirFormularioCliente(clienteId = null) {
    const { escaparHtml } = App.Utilidades.DOM;
    const c = clienteId ? App.Servicios.Clientes.obtenerClientePorId(clienteId) : null;

    const div = document.createElement('div');
    div.innerHTML = `
      <div class="formulario-grid">
        <div class="campo-formulario ancho-completo">
          <label>Nombre comercial del restaurante <span class="obligatorio">*</span></label>
          <input type="text" id="cli-nombre" value="${c ? escaparHtml(c.nombreComercial) : ''}" placeholder="Ej: Restaurante El Buen Sabor">
        </div>
        <div class="campo-formulario">
          <label>NIT o Cédula <span class="obligatorio">*</span></label>
          <input type="text" id="cli-nit" value="${c ? escaparHtml(c.identificacion) : ''}" placeholder="Ej: NIT 900.123.456-7">
        </div>
        <div class="campo-formulario">
          <label>Persona de contacto <span class="obligatorio">*</span></label>
          <input type="text" id="cli-contacto" value="${c ? escaparHtml(c.contacto) : ''}">
        </div>
        <div class="campo-formulario">
          <label>Teléfono <span class="obligatorio">*</span></label>
          <input type="text" id="cli-telefono" value="${c ? escaparHtml(c.telefono) : ''}">
        </div>
        <div class="campo-formulario">
          <label>Correo electrónico</label>
          <input type="email" id="cli-correo" value="${c ? escaparHtml(c.correo) : ''}">
        </div>
        <div class="campo-formulario">
          <label>Dirección</label>
          <input type="text" id="cli-direccion" value="${c ? escaparHtml(c.direccion) : ''}">
        </div>
        <div class="campo-formulario">
          <label>Estado</label>
          <select id="cli-estado">
            <option value="Activo" ${!c || c.estado === 'Activo' ? 'selected' : ''}>Activo</option>
            <option value="Inactivo" ${c && c.estado === 'Inactivo' ? 'selected' : ''}>Inactivo</option>
          </select>
        </div>
      </div>
    `;

    App.Utilidades.Modales.abrirModal({
      titulo: c ? 'Editar Restaurante / Cliente' : 'Registrar Restaurante / Cliente',
      contenido: div,
      botones: [
        { texto: 'Cancelar', clase: 'btn btn-contorno', alHacerClic: App.Utilidades.Modales.cerrarModal },
        {
          texto: 'Guardar',
          clase: 'btn btn-primario',
          alHacerClic: () => {
            const datos = {
              nombreComercial: div.querySelector('#cli-nombre').value.trim(),
              identificacion: div.querySelector('#cli-nit').value.trim(),
              contacto: div.querySelector('#cli-contacto').value.trim(),
              telefono: div.querySelector('#cli-telefono').value.trim(),
              correo: div.querySelector('#cli-correo').value.trim(),
              direccion: div.querySelector('#cli-direccion').value.trim(),
              estado: div.querySelector('#cli-estado').value
            };

            if (!App.Utilidades.Validaciones.esTextoValido(datos.nombreComercial)) {
              App.Utilidades.Notificaciones.error('Ingrese el nombre comercial del restaurante.');
              return;
            }
            if (!App.Utilidades.Validaciones.esTextoValido(datos.identificacion)) {
              App.Utilidades.Notificaciones.error('Ingrese la identificación o NIT.');
              return;
            }
            if (!App.Utilidades.Validaciones.esCorreoValido(datos.correo)) {
              App.Utilidades.Notificaciones.error('El formato del correo electrónico no es válido.');
              return;
            }

            App.Servicios.Clientes.guardarCliente(datos, c ? c.id : null);
            App.Utilidades.Modales.cerrarModal();
            App.Utilidades.Notificaciones.exito('Restaurante guardado correctamente.');
            App.Navegacion.recargarVistaActual();
          }
        }
      ]
    });
  }

  function verDetalleCliente(clienteId) {
    const c = App.Servicios.Clientes.obtenerClientePorId(clienteId);
    if (!c) return;
    const res = App.Servicios.Clientes.obtenerResumenCliente(clienteId);
    const { escaparHtml, etiquetaEstado } = App.Utilidades.DOM;
    const { formatearMoneda, formatearFecha } = App.Utilidades.Formato;

    const html = `
      <div class="cuadre-resumen-grid">
        <div class="cuadre-dato"><span>Contacto</span><strong>${escaparHtml(c.contacto)} (${escaparHtml(c.telefono)})</strong></div>
        <div class="cuadre-dato"><span>Identificación</span><strong>${escaparHtml(c.identificacion)}</strong></div>
        <div class="cuadre-dato"><span>Total comprado</span><strong>${formatearMoneda(res.totalComprado)}</strong></div>
        <div class="cuadre-dato"><span>Saldo pendiente</span><strong class="${res.saldoPendiente > 0 ? 'texto-peligro' : ''}">${formatearMoneda(res.saldoPendiente)}</strong></div>
      </div>

      <h4 style="margin-bottom:10px;">Historial de pedidos (${res.pedidos.length})</h4>
      ${
        res.pedidos.length === 0
          ? '<p class="texto-tenue">Este restaurante aún no registra pedidos.</p>'
          : `<table class="tabla-datos">
              <thead><tr><th>Pedido</th><th>Entrega</th><th class="texto-derecha">Total</th><th>Estado</th></tr></thead>
              <tbody>
                ${res.pedidos
                  .map(
                    (p) => `<tr>
                      <td class="fuente-mono negrita">${escaparHtml(p.numero)}</td>
                      <td>${formatearFecha(p.fechaEntrega)}</td>
                      <td class="texto-derecha">${formatearMoneda(p.total)}</td>
                      <td>${etiquetaEstado(p.estado)}</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>`
      }
    `;

    App.Utilidades.Modales.abrirModal({
      titulo: c.nombreComercial,
      contenido: html,
      tamano: 'grande'
    });
  }

  App.Modulos.Clientes = { renderizar };
})(window);
