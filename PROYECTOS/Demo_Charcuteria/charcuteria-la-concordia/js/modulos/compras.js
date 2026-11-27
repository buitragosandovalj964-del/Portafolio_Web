/**
 * Módulo 5B: Compras a Proveedores.
 * Al confirmar una compra: aumenta existencias y si queda saldo pendiente crea Cuenta por Pagar.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Modulos = App.Modulos || {};

  function renderizar(contenedor) {
    const { icono, escaparHtml, etiquetaEstado, refrescarIconos } = App.Utilidades.DOM;
    const { formatearMoneda, formatearFecha } = App.Utilidades.Formato;

    const compras = App.Servicios.Compras.listarCompras();
    const proveedores = App.Servicios.Proveedores.listarProveedores();

    contenedor.innerHTML = `
      <div class="cabecera-modulo">
        <div class="cabecera-modulo-info">
          <h2>Compras a Proveedores</h2>
          <p>Registra facturas de abastecimiento. Las existencias suben automáticamente y los saldos pendientes pasan a Cuentas por Pagar.</p>
        </div>
        <div class="acciones-modulo">
          <button type="button" class="btn btn-primario" id="btn-nueva-compra">
            ${icono('plus-circle')} Registrar compra
          </button>
        </div>
      </div>

      <div class="tarjeta">
        <div class="tabla-contenedor">
          <table class="tabla-datos">
            <thead>
              <tr>
                <th>N.° Compra</th>
                <th>Fecha</th>
                <th>Proveedor</th>
                <th>Método</th>
                <th class="texto-derecha">Total</th>
                <th class="texto-derecha">Pagado</th>
                <th class="texto-derecha">Saldo pend.</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              ${compras
                .map((c) => {
                  const prov = proveedores.find((p) => p.id === c.proveedorId);
                  return `
                    <tr>
                      <td class="fuente-mono negrita">${escaparHtml(c.numero)}</td>
                      <td>${formatearFecha(c.fecha)}</td>
                      <td class="negrita">${escaparHtml(prov ? prov.nombreComercial : 'Proveedor')}</td>
                      <td>${etiquetaEstado(c.metodoPago)}</td>
                      <td class="texto-derecha negrita">${formatearMoneda(c.total)}</td>
                      <td class="texto-derecha texto-exito">${formatearMoneda(c.valorPagado)}</td>
                      <td class="texto-derecha ${c.saldoPendiente > 0 ? 'texto-peligro negrita' : ''}">${formatearMoneda(c.saldoPendiente)}</td>
                      <td>${etiquetaEstado(c.estado)}</td>
                    </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    contenedor.querySelector('#btn-nueva-compra').addEventListener('click', abrirFormularioCompra);
    refrescarIconos();
  }

  function abrirFormularioCompra() {
    const { escaparHtml } = App.Utilidades.DOM;
    const { formatearMoneda, fechaISO } = App.Utilidades.Formato;
    const proveedores = App.Servicios.Proveedores.listarProveedores();

    const div = document.createElement('div');
    div.innerHTML = `
      <div class="formulario-grid">
        <div class="campo-formulario">
          <label>Proveedor <span class="obligatorio">*</span></label>
          <select id="com-prov">
            <option value="">Seleccione un proveedor...</option>
            ${proveedores.map((p) => `<option value="${p.id}">${escaparHtml(p.nombreComercial)}</option>`).join('')}
          </select>
        </div>
        <div class="campo-formulario">
          <label>Fecha de compra</label>
          <input type="date" id="com-fecha" value="${fechaISO(0)}">
        </div>
        <div class="campo-formulario">
          <label>Método de pago</label>
          <select id="com-metodo">
            <option value="Efectivo">Efectivo</option>
            <option value="Transferencia">Transferencia</option>
            <option value="Crédito">Crédito</option>
          </select>
        </div>
        <div class="campo-formulario">
          <label>Valor pagado hoy (COP)</label>
          <input type="number" id="com-pagado" min="0" step="1000" value="0">
          <span class="campo-ayuda">Si es menor al total, la diferencia se registrará en Cuentas por Pagar.</span>
        </div>
      </div>

      <div id="com-editor-items"></div>

      <div class="resumen-totales-formulario">
        <div class="fila-resumen-total gran-total"><span>Total de la compra:</span><strong id="com-lbl-total">$ 0 COP</strong></div>
        <div class="fila-resumen-total"><span>Saldo pendiente (Cuenta por Pagar):</span><strong id="com-lbl-saldo" class="texto-peligro">$ 0 COP</strong></div>
      </div>
    `;

    let totalCompra = 0;
    const inpPagado = div.querySelector('#com-pagado');
    const selMetodo = div.querySelector('#com-metodo');

    function actualizarResumen() {
      const pagado = Math.min(totalCompra, Math.max(0, Number(inpPagado.value) || 0));
      const saldo = Math.max(0, totalCompra - pagado);
      div.querySelector('#com-lbl-total').textContent = formatearMoneda(totalCompra);
      div.querySelector('#com-lbl-saldo').textContent = formatearMoneda(saldo);
    }

    const editor = App.Utilidades.ItemsFormulario.crearEditorItems({
      contenedor: div.querySelector('#com-editor-items'),
      modo: 'compra',
      alCambiar: (_items, tot) => {
        totalCompra = tot;
        if (selMetodo.value !== 'Crédito' && Number(inpPagado.value) === 0) {
          inpPagado.value = tot;
        }
        actualizarResumen();
      }
    });

    selMetodo.addEventListener('change', () => {
      if (selMetodo.value === 'Crédito') inpPagado.value = 0;
      else inpPagado.value = totalCompra;
      actualizarResumen();
    });
    inpPagado.addEventListener('input', actualizarResumen);

    App.Utilidades.Modales.abrirModal({
      titulo: 'Registrar Compra a Proveedor',
      contenido: div,
      tamano: 'grande',
      botones: [
        { texto: 'Cancelar', clase: 'btn btn-contorno', alHacerClic: App.Utilidades.Modales.cerrarModal },
        {
          texto: 'Confirmar compra',
          clase: 'btn btn-primario',
          alHacerClic: () => {
            const proveedorId = div.querySelector('#com-prov').value;
            const fecha = div.querySelector('#com-fecha').value;
            const metodoPago = selMetodo.value;
            const valorPagado = Number(inpPagado.value) || 0;
            const items = editor.obtenerItems();

            if (!proveedorId) {
              App.Utilidades.Notificaciones.error('Seleccione un proveedor.');
              return;
            }
            const errItems = App.Utilidades.Validaciones.validarItems(items);
            if (errItems) {
              App.Utilidades.Notificaciones.error(errItems);
              return;
            }

            const compra = App.Servicios.Compras.registrarCompra({
              proveedorId,
              fecha,
              items,
              metodoPago,
              valorPagado
            });

            App.Utilidades.Modales.cerrarModal();
            App.Utilidades.Notificaciones.exito(
              `Compra ${compra.numero} confirmada. Inventario actualizado${compra.saldoPendiente > 0 ? ' y saldo enviado a Cuentas por Pagar.' : '.'}`
            );
            App.Navegacion.recargarVistaActual();
          }
        }
      ]
    });
  }

  App.Modulos.Compras = { renderizar };
})(window);
