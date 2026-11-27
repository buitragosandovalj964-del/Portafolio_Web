/**
 * Módulo 6: Gestión de Ventas (Directas y asociadas a Pedidos entregados).
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Modulos = App.Modulos || {};

  let filtroMetodo = '';
  let filtroTexto = '';

  function renderizar(contenedor) {
    const { icono, escaparHtml, etiquetaEstado, refrescarIconos } = App.Utilidades.DOM;
    const { formatearMoneda, formatearFecha } = App.Utilidades.Formato;

    const ventas = App.Servicios.Ventas.listarVentas();
    const clientes = App.Servicios.Clientes.listarClientes();

    const totalEfectivo = ventas.filter((v) => v.metodoPago === 'Efectivo').reduce((a, v) => a + v.total, 0);
    const totalTransf = ventas.filter((v) => v.metodoPago === 'Transferencia').reduce((a, v) => a + v.total, 0);
    const totalCredito = ventas.filter((v) => v.metodoPago === 'Crédito').reduce((a, v) => a + v.total, 0);

    const filtradas = ventas.filter((v) => {
      const cli = clientes.find((c) => c.id === v.clienteId);
      const nom = cli ? cli.nombreComercial.toLowerCase() : 'cliente mostrador';
      const okTxt = !filtroTexto || v.numero.toLowerCase().includes(filtroTexto.toLowerCase()) || nom.includes(filtroTexto.toLowerCase());
      const okMet = !filtroMetodo || v.metodoPago === filtroMetodo;
      return okTxt && okMet;
    });

    contenedor.innerHTML = `
      <div class="cabecera-modulo">
        <div class="cabecera-modulo-info">
          <h2>Ventas</h2>
          <p>Registra ventas directas o factura pedidos entregados. Las ventas a crédito generan Cuentas por Cobrar sin ingresar dinero aún no recibido a caja.</p>
        </div>
        <div class="acciones-modulo">
          <button type="button" class="btn btn-primario" id="btn-nueva-venta">
            ${icono('plus-circle')} Registrar venta
          </button>
        </div>
      </div>

      <div class="resumen-metodo-pago">
        <div class="tarjeta-metodo">
          <div class="tarjeta-metodo-titulo">Total en Efectivo</div>
          <div class="tarjeta-metodo-valor texto-exito">${formatearMoneda(totalEfectivo)}</div>
        </div>
        <div class="tarjeta-metodo">
          <div class="tarjeta-metodo-titulo">Total por Transferencia</div>
          <div class="tarjeta-metodo-valor texto-primario">${formatearMoneda(totalTransf)}</div>
        </div>
        <div class="tarjeta-metodo">
          <div class="tarjeta-metodo-titulo">Total a Crédito</div>
          <div class="tarjeta-metodo-valor texto-advertencia">${formatearMoneda(totalCredito)}</div>
        </div>
      </div>

      <div class="tarjeta">
        <div class="barra-filtros">
          <div class="campo-busqueda">
            ${icono('search')}
            <input type="text" id="ven-filtro-texto" placeholder="Buscar por N.° venta o cliente..." value="${escaparHtml(filtroTexto)}">
          </div>
          <select id="ven-filtro-metodo" class="filtro-select">
            <option value="">Todos los métodos</option>
            <option value="Efectivo" ${filtroMetodo === 'Efectivo' ? 'selected' : ''}>Efectivo</option>
            <option value="Transferencia" ${filtroMetodo === 'Transferencia' ? 'selected' : ''}>Transferencia</option>
            <option value="Crédito" ${filtroMetodo === 'Crédito' ? 'selected' : ''}>Crédito</option>
          </select>
        </div>

        <div class="tabla-contenedor">
          <table class="tabla-datos">
            <thead>
              <tr>
                <th>N.° Venta</th>
                <th>Fecha</th>
                <th>Cliente / Restaurante</th>
                <th>Origen</th>
                <th>Método</th>
                <th>Responsable</th>
                <th class="texto-derecha">Total</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody id="tabla-ventas-cuerpo"></tbody>
          </table>
        </div>
      </div>
    `;

    const tbody = contenedor.querySelector('#tabla-ventas-cuerpo');
    if (filtradas.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8"><div class="estado-vacio">${icono('shopping-bag')}<p>No se encontraron ventas.</p></div></td></tr>`;
    } else {
      tbody.innerHTML = filtradas
        .map((v) => {
          const cli = clientes.find((c) => c.id === v.clienteId);
          return `
            <tr>
              <td class="fuente-mono negrita">${escaparHtml(v.numero)}</td>
              <td>${formatearFecha(v.fecha)}</td>
              <td class="negrita">${escaparHtml(cli ? cli.nombreComercial : 'Cliente Mostrador')}</td>
              <td>${v.pedidoId ? '<span class="etiqueta etiqueta-rosado">Pedido</span>' : '<span class="etiqueta etiqueta-neutro">Directa</span>'}</td>
              <td>${etiquetaEstado(v.metodoPago)}</td>
              <td>${escaparHtml(v.empleado)}</td>
              <td class="texto-derecha negrita">${formatearMoneda(v.total)}</td>
              <td>
                <button type="button" class="btn-icono btn-ver-venta" data-id="${v.id}" title="Ver detalle">${icono('eye')}</button>
              </td>
            </tr>`;
        })
        .join('');
    }

    contenedor.querySelector('#btn-nueva-venta').addEventListener('click', () => abrirFormularioVenta());
    contenedor.querySelector('#ven-filtro-texto').addEventListener('input', (e) => {
      filtroTexto = e.target.value;
      renderizar(contenedor);
    });
    contenedor.querySelector('#ven-filtro-metodo').addEventListener('change', (e) => {
      filtroMetodo = e.target.value;
      renderizar(contenedor);
    });
    contenedor.querySelectorAll('.btn-ver-venta').forEach((b) =>
      b.addEventListener('click', () => verDetalleVenta(b.dataset.id))
    );

    refrescarIconos();
  }

  function abrirFormularioVenta(pedidoIdPrecargado = null) {
    const { escaparHtml } = App.Utilidades.DOM;
    const { formatearMoneda, fechaISO } = App.Utilidades.Formato;

    const clientes = App.Servicios.Clientes.listarClientes();
    const pedidosEntregadosSinFacturar = App.Servicios.Pedidos
      .listarPedidos()
      .filter((p) => p.estado === 'Entregado' && !p.ventaGeneradaId);
    const pedidoSel = pedidoIdPrecargado ? App.Servicios.Pedidos.obtenerPedidoPorId(pedidoIdPrecargado) : null;

    const estado = App.Datos.Almacen.cargarEstado();
    const usuarioActivo = estado.usuarios.find((u) => u.id === estado.usuarioActivoId);

    const div = document.createElement('div');
    div.innerHTML = `
      <div class="formulario-grid">
        <div class="campo-formulario ancho-completo">
          <label>Asociar a pedido entregado (opcional)</label>
          <select id="ven-pedido">
            <option value="">Venta directa (descuenta inventario al guardar)</option>
            ${pedidosEntregadosSinFacturar
              .map((p) => {
                const cli = clientes.find((c) => c.id === p.clienteId);
                return `<option value="${p.id}" ${pedidoSel && pedidoSel.id === p.id ? 'selected' : ''}>${p.numero} - ${escaparHtml(cli ? cli.nombreComercial : '')} (${formatearMoneda(p.total)})</option>`;
              })
              .join('')}
          </select>
        </div>
        <div class="campo-formulario">
          <label>Restaurante / Cliente</label>
          <select id="ven-cliente">
            <option value="">Cliente Mostrador (Venta directa)</option>
            ${clientes.map((c) => `<option value="${c.id}" ${pedidoSel && pedidoSel.clienteId === c.id ? 'selected' : ''}>${escaparHtml(c.nombreComercial)}</option>`).join('')}
          </select>
        </div>
        <div class="campo-formulario">
          <label>Método de pago <span class="obligatorio">*</span></label>
          <select id="ven-metodo">
            <option value="Efectivo">Efectivo</option>
            <option value="Transferencia">Transferencia</option>
            <option value="Crédito">Crédito (Cuenta por Cobrar)</option>
          </select>
        </div>
        <div class="campo-formulario">
          <label>Descuento autorizado (COP)</label>
          <input type="number" id="ven-descuento" min="0" step="500" value="${pedidoSel ? pedidoSel.descuento : 0}">
        </div>
        <div class="campo-formulario">
          <label>Responsable</label>
          <input type="text" id="ven-empleado" value="${escaparHtml(usuarioActivo ? usuarioActivo.nombre : 'Administrador')}">
        </div>
      </div>

      <div id="ven-editor-items"></div>

      <div class="resumen-totales-formulario">
        <div class="fila-resumen-total"><span>Subtotal:</span><strong id="ven-lbl-sub">$ 0 COP</strong></div>
        <div class="fila-resumen-total"><span>Descuento:</span><strong id="ven-lbl-desc">$ 0 COP</strong></div>
        <div class="fila-resumen-total gran-total"><span>Total a pagar:</span><strong id="ven-lbl-tot">$ 0 COP</strong></div>
      </div>
    `;

    let subtotal = 0;
    let editor;

    function actualizarTotales() {
      const desc = Number(div.querySelector('#ven-descuento').value) || 0;
      const total = Math.max(0, subtotal - desc);
      div.querySelector('#ven-lbl-sub').textContent = formatearMoneda(subtotal);
      div.querySelector('#ven-lbl-desc').textContent = formatearMoneda(desc);
      div.querySelector('#ven-lbl-tot').textContent = formatearMoneda(total);
    }

    function montarEditor(itemsInit) {
      editor = App.Utilidades.ItemsFormulario.crearEditorItems({
        contenedor: div.querySelector('#ven-editor-items'),
        itemsIniciales: itemsInit,
        modo: 'venta',
        alCambiar: (_it, sub) => {
          subtotal = sub;
          actualizarTotales();
        }
      });
    }

    const itemsIniciales = pedidoSel
      ? pedidoSel.items.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad, valorUnitario: i.precioUnitario }))
      : [];
    montarEditor(itemsIniciales);

    div.querySelector('#ven-pedido').addEventListener('change', (e) => {
      const pId = e.target.value;
      if (!pId) {
        montarEditor([]);
        return;
      }
      const p = App.Servicios.Pedidos.obtenerPedidoPorId(pId);
      if (p) {
        div.querySelector('#ven-cliente').value = p.clienteId;
        div.querySelector('#ven-descuento').value = p.descuento || 0;
        montarEditor(p.items.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad, valorUnitario: i.precioUnitario })));
      }
    });

    div.querySelector('#ven-descuento').addEventListener('input', actualizarTotales);

    App.Utilidades.Modales.abrirModal({
      titulo: 'Registrar Venta',
      contenido: div,
      tamano: 'grande',
      botones: [
        { texto: 'Cancelar', clase: 'btn btn-contorno', alHacerClic: App.Utilidades.Modales.cerrarModal },
        {
          texto: 'Confirmar venta',
          clase: 'btn btn-primario',
          alHacerClic: () => {
            const clienteId = div.querySelector('#ven-cliente').value || null;
            const pedidoId = div.querySelector('#ven-pedido').value || null;
            const metodoPago = div.querySelector('#ven-metodo').value;
            const descuento = Number(div.querySelector('#ven-descuento').value) || 0;
            const empleado = div.querySelector('#ven-empleado').value.trim() || 'Administrador';
            const items = editor.obtenerItems();

            const errItems = App.Utilidades.Validaciones.validarItems(items);
            if (errItems) {
              App.Utilidades.Notificaciones.error(errItems);
              return;
            }

            try {
              const venta = App.Servicios.Ventas.registrarVenta({
                fecha: fechaISO(0),
                clienteId,
                pedidoId,
                items,
                descuento,
                metodoPago,
                empleado
              });
              App.Utilidades.Modales.cerrarModal();
              App.Utilidades.Notificaciones.exito(
                venta.metodoPago === 'Crédito'
                  ? `Venta ${venta.numero} registrada a crédito. Se generó Cuenta por Cobrar.`
                  : `Venta ${venta.numero} registrada (${venta.metodoPago}).`
              );
              App.Navegacion.recargarVistaActual();
            } catch (err) {
              App.Utilidades.Notificaciones.error(err.message);
            }
          }
        }
      ]
    });
  }

  function verDetalleVenta(ventaId) {
    const v = App.Servicios.Ventas.listarVentas().find((x) => x.id === ventaId);
    if (!v) return;
    const cli = App.Servicios.Clientes.obtenerClientePorId(v.clienteId);
    const { escaparHtml, etiquetaEstado } = App.Utilidades.DOM;
    const { formatearMoneda, formatearFecha } = App.Utilidades.Formato;

    const html = `
      <div style="display:flex; justify-content:space-between; margin-bottom:14px;">
        <div>
          <h3>${escaparHtml(cli ? cli.nombreComercial : 'Cliente Mostrador')}</h3>
          <span class="texto-tenue">${formatearFecha(v.fecha)} · Responsable: ${escaparHtml(v.empleado)}</span>
        </div>
        <div>${etiquetaEstado(v.metodoPago)}</div>
      </div>
      <table class="tabla-datos">
        <thead><tr><th>Producto</th><th class="texto-derecha">Cant.</th><th class="texto-derecha">Precio</th><th class="texto-derecha">Subtotal</th></tr></thead>
        <tbody>
          ${v.items
            .map(
              (it) => `<tr>
                <td>${escaparHtml(it.nombreProducto)}</td>
                <td class="texto-derecha">${it.cantidad}</td>
                <td class="texto-derecha">${formatearMoneda(it.precioUnitario)}</td>
                <td class="texto-derecha negrita">${formatearMoneda(it.subtotal)}</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>
      <div class="resumen-totales-formulario">
        <div class="fila-resumen-total"><span>Subtotal:</span><strong>${formatearMoneda(v.subtotal)}</strong></div>
        <div class="fila-resumen-total"><span>Descuento:</span><strong>${formatearMoneda(v.descuento)}</strong></div>
        <div class="fila-resumen-total gran-total"><span>Total:</span><strong>${formatearMoneda(v.total)}</strong></div>
      </div>
    `;
    App.Utilidades.Modales.abrirModal({ titulo: `Detalle Venta ${v.numero}`, contenido: html });
  }

  App.Modulos.Ventas = { renderizar, abrirFormularioVenta };
})(window);
