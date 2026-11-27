/**
 * Módulo 2: Gestión de Pedidos de Restaurantes.
 * Regla de inventario: solo descuenta existencias una única vez al pasar a "Entregado".
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Modulos = App.Modulos || {};

  const ESTADOS_PEDIDO = ['Recibido', 'En preparación', 'Listo', 'Entregado', 'Cancelado'];

  let filtros = { texto: '', estado: '', fecha: '' };

  function renderizar(contenedor) {
    const { icono, escaparHtml, etiquetaEstado, refrescarIconos } = App.Utilidades.DOM;
    const { formatearMoneda, formatearFecha } = App.Utilidades.Formato;

    const pedidos = App.Servicios.Pedidos.listarPedidos();
    const clientes = App.Servicios.Clientes.listarClientes();

    const conteos = {};
    ESTADOS_PEDIDO.forEach((e) => (conteos[e] = 0));
    pedidos.forEach((p) => {
      if (conteos[p.estado] !== undefined) conteos[p.estado]++;
    });

    const pedidosFiltrados = pedidos.filter((p) => {
      const cli = clientes.find((c) => c.id === p.clienteId);
      const nombreCli = cli ? cli.nombreComercial.toLowerCase() : '';
      const coincideTexto =
        !filtros.texto ||
        p.numero.toLowerCase().includes(filtros.texto.toLowerCase()) ||
        nombreCli.includes(filtros.texto.toLowerCase());
      const coincideEstado = !filtros.estado || p.estado === filtros.estado;
      const coincideFecha = !filtros.fecha || p.fechaEntrega === filtros.fecha || p.fechaCreacion === filtros.fecha;
      return coincideTexto && coincideEstado && coincideFecha;
    });

    contenedor.innerHTML = `
      <div class="cabecera-modulo">
        <div class="cabecera-modulo-info">
          <h2>Pedidos de Restaurantes</h2>
          <p>Registra pedidos, controla su preparación y confirma entregas (descuento automático de inventario al entregar).</p>
        </div>
        <div class="acciones-modulo">
          <button type="button" class="btn btn-primario" id="btn-nuevo-pedido">
            ${icono('plus-circle')} Nuevo pedido
          </button>
        </div>
      </div>

      <div class="resumen-estados-pedidos">
        ${ESTADOS_PEDIDO.map(
          (est) => `
          <div class="tarjeta-estado-mini">
            <div>${etiquetaEstado(est)}</div>
            <div class="conteo">${conteos[est]}</div>
          </div>`
        ).join('')}
      </div>

      <div class="tarjeta">
        <div class="barra-filtros">
          <div class="campo-busqueda">
            ${icono('search')}
            <input type="text" id="ped-filtro-texto" placeholder="Buscar por número o restaurante..." value="${escaparHtml(filtros.texto)}">
          </div>
          <select id="ped-filtro-estado" class="filtro-select" aria-label="Filtrar por estado">
            <option value="">Todos los estados</option>
            ${ESTADOS_PEDIDO.map((e) => `<option value="${e}" ${filtros.estado === e ? 'selected' : ''}>${e}</option>`).join('')}
          </select>
          <input type="date" id="ped-filtro-fecha" class="filtro-fecha" value="${escaparHtml(filtros.fecha)}" title="Filtrar por fecha">
          <button type="button" class="btn btn-contorno btn-sm" id="ped-limpiar-filtros">Limpiar</button>
        </div>

        <div class="tabla-contenedor">
          <table class="tabla-datos">
            <thead>
              <tr>
                <th>N.° Pedido</th>
                <th>Restaurante</th>
                <th>Creación</th>
                <th>Entrega</th>
                <th>Productos</th>
                <th class="texto-derecha">Total</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody id="tabla-pedidos-cuerpo"></tbody>
          </table>
        </div>
      </div>
    `;

    const tbody = contenedor.querySelector('#tabla-pedidos-cuerpo');
    if (pedidosFiltrados.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8"><div class="estado-vacio">${icono('clipboard-x')}<p>No se encontraron pedidos con los filtros seleccionados.</p></div></td></tr>`;
    } else {
      tbody.innerHTML = pedidosFiltrados
        .map((p) => {
          const cli = clientes.find((c) => c.id === p.clienteId);
          const canFacturar = p.estado === 'Entregado' && !p.ventaGeneradaId;
          return `
            <tr>
              <td class="fuente-mono negrita">${escaparHtml(p.numero)}</td>
              <td>
                <div class="negrita">${escaparHtml(cli ? cli.nombreComercial : 'Restaurante')}</div>
                ${p.inventarioDescontado ? '<span class="texto-exito" style="font-size:0.72rem">Inventario descontado</span>' : ''}
              </td>
              <td>${formatearFecha(p.fechaCreacion)}</td>
              <td>${formatearFecha(p.fechaEntrega)}</td>
              <td>${p.items.length} ítem(s)</td>
              <td class="texto-derecha negrita">${formatearMoneda(p.total)}</td>
              <td>${etiquetaEstado(p.estado)}</td>
              <td>
                <div class="acciones-fila">
                  <button type="button" class="btn-icono btn-ver-pedido" data-id="${p.id}" title="Ver detalle">${icono('eye')}</button>
                  <button type="button" class="btn-icono btn-editar-pedido" data-id="${p.id}" title="Editar pedido">${icono('pencil')}</button>
                  <button type="button" class="btn-icono btn-estado-pedido" data-id="${p.id}" title="Cambiar estado">${icono('refresh-cw')}</button>
                  <button type="button" class="btn-icono btn-imprimir-pedido" data-id="${p.id}" title="Imprimir comprobante">${icono('printer')}</button>
                  ${canFacturar ? `<button type="button" class="btn btn-sm btn-exito btn-facturar-pedido" data-id="${p.id}" title="Registrar venta de este pedido">Facturar</button>` : ''}
                </div>
              </td>
            </tr>
          `;
        })
        .join('');
    }

    // Eventos
    contenedor.querySelector('#btn-nuevo-pedido').addEventListener('click', () => abrirFormularioPedido());
    contenedor.querySelector('#ped-filtro-texto').addEventListener('input', (e) => {
      filtros.texto = e.target.value;
      renderizar(contenedor);
    });
    contenedor.querySelector('#ped-filtro-estado').addEventListener('change', (e) => {
      filtros.estado = e.target.value;
      renderizar(contenedor);
    });
    contenedor.querySelector('#ped-filtro-fecha').addEventListener('change', (e) => {
      filtros.fecha = e.target.value;
      renderizar(contenedor);
    });
    contenedor.querySelector('#ped-limpiar-filtros').addEventListener('click', () => {
      filtros = { texto: '', estado: '', fecha: '' };
      renderizar(contenedor);
    });

    contenedor.querySelectorAll('.btn-ver-pedido').forEach((btn) =>
      btn.addEventListener('click', () => verDetallePedido(btn.dataset.id))
    );
    contenedor.querySelectorAll('.btn-editar-pedido').forEach((btn) =>
      btn.addEventListener('click', () => abrirFormularioPedido(btn.dataset.id))
    );
    contenedor.querySelectorAll('.btn-estado-pedido').forEach((btn) =>
      btn.addEventListener('click', () => abrirModalCambiarEstado(btn.dataset.id, contenedor))
    );
    contenedor.querySelectorAll('.btn-imprimir-pedido').forEach((btn) =>
      btn.addEventListener('click', () => abrirComprobantePedido(btn.dataset.id))
    );
    contenedor.querySelectorAll('.btn-facturar-pedido').forEach((btn) =>
      btn.addEventListener('click', () => {
        App.Navegacion.irA('ventas');
        setTimeout(() => App.Modulos.Ventas.abrirFormularioVenta(btn.dataset.id), 50);
      })
    );

    refrescarIconos();
  }

  function abrirFormularioPedido(pedidoId = null) {
    const { escaparHtml } = App.Utilidades.DOM;
    const { formatearMoneda, fechaISO } = App.Utilidades.Formato;
    const clientes = App.Servicios.Clientes.listarClientes();
    const pedido = pedidoId ? App.Servicios.Pedidos.obtenerPedidoPorId(pedidoId) : null;

    const div = document.createElement('div');
    div.innerHTML = `
      <form id="form-pedido">
        <div class="formulario-grid">
          <div class="campo-formulario">
            <label>Restaurante / Cliente <span class="obligatorio">*</span></label>
            <select id="ped-cliente" required>
              <option value="">Seleccione un restaurante...</option>
              ${clientes.map((c) => `<option value="${c.id}" ${pedido && pedido.clienteId === c.id ? 'selected' : ''}>${escaparHtml(c.nombreComercial)}</option>`).join('')}
            </select>
          </div>
          <div class="campo-formulario">
            <label>Fecha de entrega <span class="obligatorio">*</span></label>
            <input type="date" id="ped-fecha-entrega" value="${pedido ? pedido.fechaEntrega : fechaISO(0)}" required>
          </div>
          <div class="campo-formulario">
            <label>Descuento (COP)</label>
            <input type="number" id="ped-descuento" min="0" step="500" value="${pedido ? pedido.descuento : 0}">
          </div>
          <div class="campo-formulario">
            <label>Observaciones</label>
            <input type="text" id="ped-observaciones" placeholder="Indicaciones de empaque o entrega..." value="${pedido ? escaparHtml(pedido.observaciones) : ''}">
          </div>
        </div>

        <div id="ped-editor-items"></div>

        <div class="resumen-totales-formulario">
          <div class="fila-resumen-total"><span>Subtotal:</span><strong id="ped-lbl-subtotal">$ 0 COP</strong></div>
          <div class="fila-resumen-total"><span>Descuento:</span><strong id="ped-lbl-descuento">$ 0 COP</strong></div>
          <div class="fila-resumen-total gran-total"><span>Total del pedido:</span><strong id="ped-lbl-total">$ 0 COP</strong></div>
        </div>
      </form>
    `;

    let subtotalActual = 0;

    function actualizarTotales() {
      const desc = Number(div.querySelector('#ped-descuento').value) || 0;
      const total = Math.max(0, subtotalActual - desc);
      div.querySelector('#ped-lbl-subtotal').textContent = formatearMoneda(subtotalActual);
      div.querySelector('#ped-lbl-descuento').textContent = formatearMoneda(desc);
      div.querySelector('#ped-lbl-total').textContent = formatearMoneda(total);
    }

    const itemsIniciales = pedido
      ? pedido.items.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad, valorUnitario: i.precioUnitario }))
      : [];

    const editor = App.Utilidades.ItemsFormulario.crearEditorItems({
      contenedor: div.querySelector('#ped-editor-items'),
      itemsIniciales,
      modo: 'venta',
      alCambiar: (_items, sub) => {
        subtotalActual = sub;
        actualizarTotales();
      }
    });

    div.querySelector('#ped-descuento').addEventListener('input', actualizarTotales);

    App.Utilidades.Modales.abrirModal({
      titulo: pedido ? `Editar Pedido ${pedido.numero}` : 'Registrar Nuevo Pedido',
      contenido: div,
      tamano: 'grande',
      botones: [
        { texto: 'Cancelar', clase: 'btn btn-contorno', alHacerClic: App.Utilidades.Modales.cerrarModal },
        {
          texto: pedido ? 'Guardar cambios' : 'Guardar pedido',
          clase: 'btn btn-primario',
          alHacerClic: () => {
            const clienteId = div.querySelector('#ped-cliente').value;
            const fechaEntrega = div.querySelector('#ped-fecha-entrega').value;
            const descuento = Number(div.querySelector('#ped-descuento').value) || 0;
            const observaciones = div.querySelector('#ped-observaciones').value.trim();
            const items = editor.obtenerItems();

            if (!clienteId) {
              App.Utilidades.Notificaciones.error('Seleccione el restaurante que realiza el pedido.');
              return;
            }
            const errItems = App.Utilidades.Validaciones.validarItems(items);
            if (errItems) {
              App.Utilidades.Notificaciones.error(errItems);
              return;
            }

            const guardado = App.Servicios.Pedidos.guardarPedido(
              { clienteId, fechaEntrega, items, descuento, observaciones },
              pedido ? pedido.id : null
            );

            App.Utilidades.Modales.cerrarModal();
            App.Utilidades.Notificaciones.exito(
              pedido
                ? `Pedido ${guardado.numero} actualizado.`
                : `Pedido ${guardado.numero} registrado (el inventario se descontará al confirmar entrega).`
            );
            App.Navegacion.recargarVistaActual();
          }
        }
      ]
    });
  }

  function verDetallePedido(pedidoId) {
    const p = App.Servicios.Pedidos.obtenerPedidoPorId(pedidoId);
    if (!p) return;
    const cli = App.Servicios.Clientes.obtenerClientePorId(p.clienteId);
    const { escaparHtml, etiquetaEstado } = App.Utilidades.DOM;
    const { formatearMoneda, formatearFecha } = App.Utilidades.Formato;

    const html = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <div>
          <h3 style="margin-bottom:2px;">${escaparHtml(cli ? cli.nombreComercial : 'Restaurante')}</h3>
          <span class="texto-tenue" style="font-size:0.84rem">Creado: ${formatearFecha(p.fechaCreacion)} · Entrega: ${formatearFecha(p.fechaEntrega)}</span>
        </div>
        <div>${etiquetaEstado(p.estado)}</div>
      </div>

      <table class="tabla-datos">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Unidad</th>
            <th class="texto-derecha">Cant.</th>
            <th class="texto-derecha">Precio unit.</th>
            <th class="texto-derecha">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${p.items
            .map(
              (it) => `
            <tr>
              <td>${escaparHtml(it.nombreProducto)}</td>
              <td>${escaparHtml(it.unidadMedida)}</td>
              <td class="texto-derecha">${it.cantidad}</td>
              <td class="texto-derecha">${formatearMoneda(it.precioUnitario)}</td>
              <td class="texto-derecha negrita">${formatearMoneda(it.subtotal)}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>

      <div class="resumen-totales-formulario">
        <div class="fila-resumen-total"><span>Subtotal:</span><strong>${formatearMoneda(p.subtotal)}</strong></div>
        <div class="fila-resumen-total"><span>Descuento:</span><strong>${formatearMoneda(p.descuento)}</strong></div>
        <div class="fila-resumen-total gran-total"><span>Total:</span><strong>${formatearMoneda(p.total)}</strong></div>
      </div>
      ${p.observaciones ? `<p class="texto-tenue" style="margin-top:12px; font-size:0.85rem;"><strong>Observaciones:</strong> ${escaparHtml(p.observaciones)}</p>` : ''}
    `;

    App.Utilidades.Modales.abrirModal({
      titulo: `Detalle del Pedido ${p.numero}`,
      contenido: html,
      tamano: 'grande',
      botones: [
        {
          texto: 'Imprimir comprobante',
          clase: 'btn btn-secundario',
          alHacerClic: () => abrirComprobantePedido(p.id)
        },
        { texto: 'Cerrar', clase: 'btn btn-contorno', alHacerClic: App.Utilidades.Modales.cerrarModal }
      ]
    });
  }

  function abrirModalCambiarEstado(pedidoId) {
    const p = App.Servicios.Pedidos.obtenerPedidoPorId(pedidoId);
    if (!p) return;

    const div = document.createElement('div');
    div.innerHTML = `
      <div class="campo-formulario">
        <label>Nuevo estado para el pedido <strong>${App.Utilidades.DOM.escaparHtml(p.numero)}</strong></label>
        <select id="ped-nuevo-estado">
          ${ESTADOS_PEDIDO.map((e) => `<option value="${e}" ${p.estado === e ? 'selected' : ''}>${e}</option>`).join('')}
        </select>
        <p class="campo-ayuda">Al confirmar como <strong>Entregado</strong>, se descontarán las existencias del inventario una única vez.</p>
      </div>
    `;

    App.Utilidades.Modales.abrirModal({
      titulo: 'Actualizar Estado del Pedido',
      contenido: div,
      tamano: 'chico',
      botones: [
        { texto: 'Cancelar', clase: 'btn btn-contorno', alHacerClic: App.Utilidades.Modales.cerrarModal },
        {
          texto: 'Actualizar estado',
          clase: 'btn btn-primario',
          alHacerClic: () => {
            const nuevoEstado = div.querySelector('#ped-nuevo-estado').value;
            const res = App.Servicios.Pedidos.cambiarEstadoPedido(pedidoId, nuevoEstado);
            App.Utilidades.Modales.cerrarModal();
            if (res.descontoInventario) {
              App.Utilidades.Notificaciones.exito(`Pedido ${p.numero} entregado e inventario descontado correctamente.`);
            } else {
              App.Utilidades.Notificaciones.info(`Estado del pedido ${p.numero} actualizado a "${nuevoEstado}".`);
            }
            App.Navegacion.recargarVistaActual();
          }
        }
      ]
    });
  }

  function abrirComprobantePedido(pedidoId) {
    const p = App.Servicios.Pedidos.obtenerPedidoPorId(pedidoId);
    if (!p) return;
    const cli = App.Servicios.Clientes.obtenerClientePorId(p.clienteId);
    const empresa = App.Datos.Almacen.cargarEstado().empresa;
    const { escaparHtml } = App.Utilidades.DOM;
    const { formatearMoneda, formatearFecha } = App.Utilidades.Formato;

    const html = `
      <div class="comprobante-impresion zona-imprimible">
        <div class="comprobante-cabecera">
          <div class="comprobante-marca">
            <img src="recursos/imagenes/logo-charcuteria.jpeg" alt="Logo La Charcutería La Concordia">
            <div>
              <h3 style="font-size:1rem; font-weight:800;">${escaparHtml(empresa.nombre)}</h3>
              <p style="font-size:0.78rem; color:#6B7280;">${escaparHtml(empresa.nit)} · ${escaparHtml(empresa.telefono)}</p>
              <p style="font-size:0.78rem; color:#6B7280;">${escaparHtml(empresa.direccion)}</p>
            </div>
          </div>
          <div class="texto-derecha">
            <div class="negrita" style="color:var(--color-primario); font-size:1.05rem;">COMPROBANTE DE PEDIDO</div>
            <div class="fuente-mono negrita">${escaparHtml(p.numero)}</div>
            <div style="font-size:0.78rem;">Fecha entrega: ${formatearFecha(p.fechaEntrega)}</div>
          </div>
        </div>

        <div style="margin-bottom:14px; font-size:0.86rem;">
          <strong>Cliente:</strong> ${escaparHtml(cli ? cli.nombreComercial : 'Restaurante')} &nbsp;|&nbsp;
          <strong>Teléfono:</strong> ${escaparHtml(cli ? cli.telefono : '—')} &nbsp;|&nbsp;
          <strong>Dirección:</strong> ${escaparHtml(cli ? cli.direccion : '—')}
        </div>

        <table class="tabla-datos">
          <thead>
            <tr>
              <th>Producto</th>
              <th class="texto-derecha">Cant.</th>
              <th class="texto-derecha">Precio unit.</th>
              <th class="texto-derecha">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${p.items
              .map(
                (it) => `
              <tr>
                <td>${escaparHtml(it.nombreProducto)} (${escaparHtml(it.unidadMedida)})</td>
                <td class="texto-derecha">${it.cantidad}</td>
                <td class="texto-derecha">${formatearMoneda(it.precioUnitario)}</td>
                <td class="texto-derecha">${formatearMoneda(it.subtotal)}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>

        <div class="comprobante-totales">
          <div class="comprobante-fila-total"><span>Subtotal:</span><span>${formatearMoneda(p.subtotal)}</span></div>
          <div class="comprobante-fila-total"><span>Descuento:</span><span>${formatearMoneda(p.descuento)}</span></div>
          <div class="comprobante-fila-total final"><span>TOTAL:</span><span>${formatearMoneda(p.total)}</span></div>
        </div>
      </div>
    `;

    App.Utilidades.Modales.abrirModal({
      titulo: `Comprobante ${p.numero}`,
      contenido: html,
      tamano: 'grande',
      botones: [
        { texto: 'Cerrar', clase: 'btn btn-contorno', alHacerClic: App.Utilidades.Modales.cerrarModal },
        { texto: 'Imprimir', clase: 'btn btn-primario', alHacerClic: () => global.print() }
      ]
    });
  }

  App.Modulos.Pedidos = { renderizar, abrirFormularioPedido };
})(window);
