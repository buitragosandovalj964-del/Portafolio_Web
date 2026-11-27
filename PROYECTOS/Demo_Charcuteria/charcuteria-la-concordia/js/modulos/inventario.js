/**
 * Módulo 4B: Control de Inventario, Entradas, Salidas, Ajustes y Lotes.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Modulos = App.Modulos || {};

  let pestanaActual = 'existencias';

  function renderizar(contenedor) {
    const { icono, escaparHtml, etiquetaEstado, refrescarIconos } = App.Utilidades.DOM;
    const { formatearMoneda, formatearFecha } = App.Utilidades.Formato;

    const productos = App.Servicios.Inventario.listarProductos();
    const stockBajo = App.Servicios.Inventario.obtenerProductosStockBajo();
    const movimientos = App.Servicios.Inventario.listarMovimientos();
    const valorInventario = productos.reduce((acc, p) => acc + Number(p.existencias) * Number(p.precioCompra), 0);

    contenedor.innerHTML = `
      <div class="cabecera-modulo">
        <div class="cabecera-modulo-info">
          <h2>Control de Inventario</h2>
          <p>Existencias en tiempo real, alertas de stock mínimo, control de lotes y trazabilidad de movimientos.</p>
        </div>
        <div class="acciones-modulo">
          <button type="button" class="btn btn-secundario" id="inv-btn-entrada">${icono('arrow-down-to-line')} Registrar entrada</button>
          <button type="button" class="btn btn-contorno" id="inv-btn-salida">${icono('arrow-up-from-line')} Registrar salida</button>
          <button type="button" class="btn btn-primario" id="inv-btn-ajuste">${icono('sliders-horizontal')} Ajustar inventario</button>
        </div>
      </div>

      <div class="grid-kpis">
        <div class="tarjeta-kpi acento-azul">
          <div class="kpi-superior"><span class="kpi-etiqueta">Referencias activas</span><div class="kpi-icono azul">${icono('boxes')}</div></div>
          <div class="kpi-valor">${productos.length}</div>
          <div class="kpi-pie">Productos en catálogo</div>
        </div>
        <div class="tarjeta-kpi acento-ambar">
          <div class="kpi-superior"><span class="kpi-etiqueta">Alertas de stock bajo</span><div class="kpi-icono ambar">${icono('alert-triangle')}</div></div>
          <div class="kpi-valor">${stockBajo.length}</div>
          <div class="kpi-pie">Requieren reposición</div>
        </div>
        <div class="tarjeta-kpi acento-verde">
          <div class="kpi-superior"><span class="kpi-etiqueta">Valorizado a costo</span><div class="kpi-icono verde">${icono('dollar-sign')}</div></div>
          <div class="kpi-valor">${formatearMoneda(valorInventario)}</div>
          <div class="kpi-pie">Capital invertido en bodega</div>
        </div>
      </div>

      <div class="pestanas">
        <button type="button" class="pestana-btn ${pestanaActual === 'existencias' ? 'activa' : ''}" data-tab="existencias">Existencias y Lotes</button>
        <button type="button" class="pestana-btn ${pestanaActual === 'movimientos' ? 'activa' : ''}" data-tab="movimientos">Historial de Movimientos (${movimientos.length})</button>
      </div>

      <div class="tarjeta" id="inv-contenido-pestana"></div>
    `;

    const tabBox = contenedor.querySelector('#inv-contenido-pestana');

    if (pestanaActual === 'existencias') {
      tabBox.innerHTML = `
        <div class="tabla-contenedor">
          <table class="tabla-datos">
            <thead>
              <tr>
                <th>Código</th>
                <th>Producto</th>
                <th>Existencias</th>
                <th>Stock mínimo</th>
                <th>Nivel</th>
                <th>Lote</th>
                <th>Vencimiento</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              ${productos
                .map((p) => {
                  const ex = Number(p.existencias);
                  const min = Number(p.stockMinimo);
                  const pct = min > 0 ? Math.min(100, Math.round((ex / (min * 2)) * 100)) : 100;
                  const claseBarra = ex <= min ? 'bajo' : ex <= min * 1.4 ? 'medio' : 'alto';
                  return `
                    <tr>
                      <td class="fuente-mono">${escaparHtml(p.codigo)}</td>
                      <td class="negrita">${escaparHtml(p.nombre)}</td>
                      <td class="negrita">${ex} ${escaparHtml(p.unidadMedida)}</td>
                      <td>${min} ${escaparHtml(p.unidadMedida)}</td>
                      <td>
                        <div class="barra-nivel-stock">
                          <div class="barra-nivel-stock-relleno ${claseBarra}" style="width:${pct}%"></div>
                        </div>
                      </td>
                      <td><span class="lote-pill">${escaparHtml(p.lote)}</span></td>
                      <td>${formatearFecha(p.fechaVencimiento)}</td>
                      <td>${ex <= min ? '<span class="etiqueta etiqueta-peligro">Stock bajo</span>' : '<span class="etiqueta etiqueta-exito">Normal</span>'}</td>
                    </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      `;
    } else {
      tabBox.innerHTML = `
        <div class="tabla-contenedor">
          <table class="tabla-datos">
            <thead>
              <tr>
                <th>Fecha y hora</th>
                <th>Producto</th>
                <th>Tipo</th>
                <th class="texto-derecha">Cantidad</th>
                <th class="texto-derecha">Stock ant.</th>
                <th class="texto-derecha">Stock nuevo</th>
                <th>Motivo / Referencia</th>
                <th>Responsable</th>
              </tr>
            </thead>
            <tbody>
              ${movimientos
                .map((m) => {
                  const prod = App.Servicios.Inventario.obtenerProductoPorId(m.productoId);
                  return `
                    <tr>
                      <td class="fuente-mono" style="font-size:0.78rem;">${escaparHtml(m.fecha)}</td>
                      <td class="negrita">${escaparHtml(prod ? prod.nombre : 'Producto')}</td>
                      <td>${etiquetaEstado(m.tipo)}</td>
                      <td class="texto-derecha negrita">${m.cantidad}</td>
                      <td class="texto-derecha texto-tenue">${m.stockAnterior}</td>
                      <td class="texto-derecha negrita">${m.stockNuevo}</td>
                      <td>${escaparHtml(m.motivo)}</td>
                      <td>${escaparHtml(m.usuario)}</td>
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
        pestanaActual = btn.dataset.tab;
        renderizar(contenedor);
      })
    );

    contenedor.querySelector('#inv-btn-entrada').addEventListener('click', () => abrirModalMovimiento('Entrada'));
    contenedor.querySelector('#inv-btn-salida').addEventListener('click', () => abrirModalMovimiento('Salida'));
    contenedor.querySelector('#inv-btn-ajuste').addEventListener('click', () => abrirModalMovimiento('Ajuste'));

    refrescarIconos();
  }

  function abrirModalMovimiento(tipo) {
    const { escaparHtml } = App.Utilidades.DOM;
    const productos = App.Servicios.Inventario.listarProductos();

    const etiquetaCant = tipo === 'Ajuste' ? 'Nueva existencia física total' : 'Cantidad';
    const div = document.createElement('div');
    div.innerHTML = `
      <div class="formulario-grid">
        <div class="campo-formulario ancho-completo">
          <label>Producto <span class="obligatorio">*</span></label>
          <select id="mov-prod">
            ${productos.map((p) => `<option value="${p.id}">${escaparHtml(p.nombre)} (Actual: ${p.existencias} ${escaparHtml(p.unidadMedida)})</option>`).join('')}
          </select>
        </div>
        <div class="campo-formulario">
          <label>${etiquetaCant} <span class="obligatorio">*</span></label>
          <input type="number" id="mov-cant" min="0" step="0.5" value="1">
        </div>
        <div class="campo-formulario">
          <label>${tipo === 'Entrada' ? 'Lote (opcional)' : 'Referencia'}</label>
          <input type="text" id="mov-lote" placeholder="${tipo === 'Entrada' ? 'Ej: L-2611-Z' : 'Ej: Conteo físico'}">
        </div>
        <div class="campo-formulario ancho-completo">
          <label>Motivo <span class="obligatorio">*</span></label>
          <input type="text" id="mov-motivo" placeholder="Ej: ${tipo === 'Entrada' ? 'Reposición de bodega' : tipo === 'Salida' ? 'Merma o degustación' : 'Conteo físico diario'}">
        </div>
      </div>
    `;

    App.Utilidades.Modales.abrirModal({
      titulo: `${tipo} de Inventario`,
      contenido: div,
      botones: [
        { texto: 'Cancelar', clase: 'btn btn-contorno', alHacerClic: App.Utilidades.Modales.cerrarModal },
        {
          texto: `Confirmar ${tipo.toLowerCase()}`,
          clase: 'btn btn-primario',
          alHacerClic: () => {
            const productoId = div.querySelector('#mov-prod').value;
            const cantidad = Number(div.querySelector('#mov-cant').value);
            const motivo = div.querySelector('#mov-motivo').value.trim();
            const lote = div.querySelector('#mov-lote').value.trim();

            if (!motivo) {
              App.Utilidades.Notificaciones.error('Indique el motivo del movimiento.');
              return;
            }

            try {
              if (tipo === 'Entrada') {
                App.Servicios.Inventario.registrarEntrada(productoId, cantidad, motivo, 'MANUAL', lote);
              } else if (tipo === 'Salida') {
                App.Servicios.Inventario.registrarSalida(productoId, cantidad, motivo, 'MANUAL');
              } else {
                App.Servicios.Inventario.ajustarInventario(productoId, cantidad, motivo);
              }
              App.Utilidades.Modales.cerrarModal();
              App.Utilidades.Notificaciones.exito(`${tipo} de inventario registrada correctamente.`);
              App.Navegacion.recargarVistaActual();
            } catch (err) {
              App.Utilidades.Notificaciones.error(err.message);
            }
          }
        }
      ]
    });
  }

  App.Modulos.Inventario = { renderizar };
})(window);
