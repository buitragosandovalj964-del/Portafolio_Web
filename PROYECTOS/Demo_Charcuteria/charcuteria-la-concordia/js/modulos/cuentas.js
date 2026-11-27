/**
 * Módulo 7: Cuentas por Cobrar y Cuentas por Pagar.
 * Incluye dos apartados diferenciados, registro de abonos e historial de pagos.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Modulos = App.Modulos || {};

  let vistaTab = 'cobrar'; // 'cobrar' | 'pagar'

  function renderizar(contenedor, subVista = null) {
    if (subVista === 'cobrar' || subVista === 'pagar') {
      vistaTab = subVista;
    }

    const { icono, escaparHtml, etiquetaEstado, refrescarIconos } = App.Utilidades.DOM;
    const { formatearMoneda, formatearFecha } = App.Utilidades.Formato;

    const cxc = App.Servicios.Cuentas.listarCuentasPorCobrar();
    const cxp = App.Servicios.Cuentas.listarCuentasPorPagar();
    const { totalPorCobrar, totalPorPagar } = App.Servicios.Cuentas.obtenerTotalesCuentas();

    contenedor.innerHTML = `
      <div class="cabecera-modulo">
        <div class="cabecera-modulo-info">
          <h2>${vistaTab === 'cobrar' ? 'Cuentas por Cobrar' : 'Cuentas por Pagar'}</h2>
          <p>Control de cartera a restaurantes, obligaciones con proveedores, abonos e historial de pagos.</p>
        </div>
      </div>

      <div class="grid-kpis">
        <div class="tarjeta-kpi acento-azul">
          <div class="kpi-superior"><span class="kpi-etiqueta">Total por cobrar (Restaurantes)</span><div class="kpi-icono azul">${icono('arrow-down-left')}</div></div>
          <div class="kpi-valor">${formatearMoneda(totalPorCobrar)}</div>
          <div class="kpi-pie">${cxc.filter((c) => c.saldoPendiente > 0).length} factura(s) pendiente(s)</div>
        </div>
        <div class="tarjeta-kpi acento-rojo">
          <div class="kpi-superior"><span class="kpi-etiqueta">Total por pagar (Proveedores)</span><div class="kpi-icono rojo">${icono('arrow-up-right')}</div></div>
          <div class="kpi-valor">${formatearMoneda(totalPorPagar)}</div>
          <div class="kpi-pie">${cxp.filter((c) => c.saldoPendiente > 0).length} obligación(es) pendiente(s)</div>
        </div>
      </div>

      <div class="pestanas">
        <button type="button" class="pestana-btn ${vistaTab === 'cobrar' ? 'activa' : ''}" data-tab="cobrar">Cuentas por Cobrar</button>
        <button type="button" class="pestana-btn ${vistaTab === 'pagar' ? 'activa' : ''}" data-tab="pagar">Cuentas por Pagar</button>
      </div>

      <div class="tarjeta" id="cuentas-tabla-wrap"></div>
    `;

    const wrap = contenedor.querySelector('#cuentas-tabla-wrap');

    if (vistaTab === 'cobrar') {
      wrap.innerHTML = `
        <div class="tabla-contenedor">
          <table class="tabla-datos">
            <thead>
              <tr>
                <th>Cliente / Restaurante</th>
                <th>N.° Venta</th>
                <th class="texto-derecha">Valor total</th>
                <th class="texto-derecha">Abonado</th>
                <th class="texto-derecha">Saldo pendiente</th>
                <th>Vencimiento</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${cxc
                .map((c) => {
                  const cli = App.Servicios.Clientes.obtenerClientePorId(c.clienteId);
                  return `
                    <tr>
                      <td class="negrita">${escaparHtml(cli ? cli.nombreComercial : 'Cliente')}</td>
                      <td class="fuente-mono">${escaparHtml(c.numeroVenta)}</td>
                      <td class="texto-derecha">${formatearMoneda(c.valorTotal)}</td>
                      <td class="texto-derecha texto-exito">${formatearMoneda(c.valorAbonado)}</td>
                      <td class="texto-derecha negrita ${c.saldoPendiente > 0 ? 'texto-peligro' : ''}">${formatearMoneda(c.saldoPendiente)}</td>
                      <td>${formatearFecha(c.fechaVencimiento)}</td>
                      <td>${etiquetaEstado(c.estado)}</td>
                      <td>
                        <div class="acciones-fila">
                          <button type="button" class="btn-icono btn-ver-abonos" data-tipo="cobrar" data-id="${c.id}" title="Historial de pagos">${icono('history')}</button>
                          ${c.saldoPendiente > 0 ? `<button type="button" class="btn btn-sm btn-primario btn-abonar" data-tipo="cobrar" data-id="${c.id}">Registrar abono</button>` : ''}
                        </div>
                      </td>
                    </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      `;
    } else {
      wrap.innerHTML = `
        <div class="tabla-contenedor">
          <table class="tabla-datos">
            <thead>
              <tr>
                <th>Proveedor</th>
                <th>N.° Compra</th>
                <th class="texto-derecha">Valor total</th>
                <th class="texto-derecha">Pagado</th>
                <th class="texto-derecha">Saldo pendiente</th>
                <th>Vencimiento</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${cxp
                .map((c) => {
                  const prov = App.Servicios.Proveedores.obtenerProveedorPorId(c.proveedorId);
                  return `
                    <tr>
                      <td class="negrita">${escaparHtml(prov ? prov.nombreComercial : 'Proveedor')}</td>
                      <td class="fuente-mono">${escaparHtml(c.numeroCompra)}</td>
                      <td class="texto-derecha">${formatearMoneda(c.valorTotal)}</td>
                      <td class="texto-derecha texto-exito">${formatearMoneda(c.valorPagado)}</td>
                      <td class="texto-derecha negrita ${c.saldoPendiente > 0 ? 'texto-peligro' : ''}">${formatearMoneda(c.saldoPendiente)}</td>
                      <td>${formatearFecha(c.fechaVencimiento)}</td>
                      <td>${etiquetaEstado(c.estado)}</td>
                      <td>
                        <div class="acciones-fila">
                          <button type="button" class="btn-icono btn-ver-abonos" data-tipo="pagar" data-id="${c.id}" title="Historial de pagos">${icono('history')}</button>
                          ${c.saldoPendiente > 0 ? `<button type="button" class="btn btn-sm btn-primario btn-abonar" data-tipo="pagar" data-id="${c.id}">Registrar abono</button>` : ''}
                        </div>
                      </td>
                    </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    contenedor.querySelectorAll('.pestana-btn').forEach((btn) =>
      btn.addEventListener('click', () => {
        vistaTab = btn.dataset.tab;
        renderizar(contenedor);
      })
    );

    contenedor.querySelectorAll('.btn-abonar').forEach((btn) =>
      btn.addEventListener('click', () => abrirModalAbono(btn.dataset.tipo, btn.dataset.id))
    );

    contenedor.querySelectorAll('.btn-ver-abonos').forEach((btn) =>
      btn.addEventListener('click', () => verHistorialAbonos(btn.dataset.tipo, btn.dataset.id))
    );

    refrescarIconos();
  }

  function abrirModalAbono(tipo, cuentaId) {
    const { formatearMoneda } = App.Utilidades.Formato;
    const lista = tipo === 'cobrar' ? App.Servicios.Cuentas.listarCuentasPorCobrar() : App.Servicios.Cuentas.listarCuentasPorPagar();
    const cuenta = lista.find((c) => c.id === cuentaId);
    if (!cuenta) return;

    const div = document.createElement('div');
    div.innerHTML = `
      <div class="aviso-banner info" style="margin-bottom:14px;">
        <div>Saldo pendiente actual: <strong>${formatearMoneda(cuenta.saldoPendiente)}</strong></div>
      </div>
      <div class="formulario-grid">
        <div class="campo-formulario">
          <label>Valor del abono (COP) <span class="obligatorio">*</span></label>
          <input type="number" id="ab-monto" min="1" max="${cuenta.saldoPendiente}" step="1000" value="${cuenta.saldoPendiente}">
        </div>
        <div class="campo-formulario">
          <label>Método de pago</label>
          <select id="ab-metodo">
            <option value="Efectivo">Efectivo</option>
            <option value="Transferencia">Transferencia</option>
          </select>
        </div>
        <div class="campo-formulario ancho-completo">
          <label>Observaciones</label>
          <input type="text" id="ab-obs" placeholder="Ej: Abono parcial o cancelación total">
        </div>
      </div>
    `;

    App.Utilidades.Modales.abrirModal({
      titulo: tipo === 'cobrar' ? `Registrar Abono (${cuenta.numeroVenta})` : `Registrar Pago (${cuenta.numeroCompra})`,
      contenido: div,
      botones: [
        { texto: 'Cancelar', clase: 'btn btn-contorno', alHacerClic: App.Utilidades.Modales.cerrarModal },
        {
          texto: 'Registrar abono',
          clase: 'btn btn-primario',
          alHacerClic: () => {
            const monto = Number(div.querySelector('#ab-monto').value);
            const metodoPago = div.querySelector('#ab-metodo').value;
            const observaciones = div.querySelector('#ab-obs').value.trim();

            try {
              if (tipo === 'cobrar') {
                App.Servicios.Cuentas.registrarAbonoCobrar(cuentaId, { monto, metodoPago, observaciones });
              } else {
                App.Servicios.Cuentas.registrarAbonoPagar(cuentaId, { monto, metodoPago, observaciones });
              }
              App.Utilidades.Modales.cerrarModal();
              App.Utilidades.Notificaciones.exito('Abono registrado correctamente.');
              App.Navegacion.recargarVistaActual();
            } catch (err) {
              App.Utilidades.Notificaciones.error(err.message);
            }
          }
        }
      ]
    });
  }

  function verHistorialAbonos(tipo, cuentaId) {
    const lista = tipo === 'cobrar' ? App.Servicios.Cuentas.listarCuentasPorCobrar() : App.Servicios.Cuentas.listarCuentasPorPagar();
    const cuenta = lista.find((c) => c.id === cuentaId);
    if (!cuenta) return;

    const { formatearMoneda, formatearFecha } = App.Utilidades.Formato;
    const { escaparHtml, etiquetaEstado } = App.Utilidades.DOM;

    const html =
      cuenta.abonos.length === 0
        ? '<p class="texto-tenue">No se han registrado abonos para este documento todavía.</p>'
        : `<table class="tabla-datos">
            <thead><tr><th>Fecha</th><th>Método</th><th class="texto-derecha">Monto</th><th>Observaciones</th></tr></thead>
            <tbody>
              ${cuenta.abonos
                .map(
                  (a) => `<tr>
                    <td>${formatearFecha(a.fecha)}</td>
                    <td>${etiquetaEstado(a.metodoPago)}</td>
                    <td class="texto-derecha negrita">${formatearMoneda(a.monto)}</td>
                    <td>${escaparHtml(a.observaciones || '—')}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>`;

    App.Utilidades.Modales.abrirModal({
      titulo: `Historial de Pagos (${tipo === 'cobrar' ? cuenta.numeroVenta : cuenta.numeroCompra})`,
      contenido: html
    });
  }

  App.Modulos.Cuentas = { renderizar };
})(window);
