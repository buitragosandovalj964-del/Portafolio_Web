/**
 * Módulo 9: Reportes y Estadísticas.
 * Soporta los 9 reportes solicitados, filtro por fechas, impresión y exportación a CSV (Excel).
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Modulos = App.Modulos || {};

  const REPORTES = [
    { id: 'ventas_diarias', nombre: 'Ventas diarias' },
    { id: 'ventas_mensuales', nombre: 'Ventas mensuales' },
    { id: 'productos_mas_vendidos', nombre: 'Productos más vendidos' },
    { id: 'restaurantes_top', nombre: 'Restaurantes que más compran' },
    { id: 'compras_proveedores', nombre: 'Compras a proveedores' },
    { id: 'inventario', nombre: 'Inventario actual' },
    { id: 'cuentas_cobrar', nombre: 'Cuentas por cobrar' },
    { id: 'cuentas_pagar', nombre: 'Cuentas por pagar' },
    { id: 'cierres_caja', nombre: 'Cierres de caja' }
  ];

  let tipoActual = 'ventas_diarias';
  let fechaDesde = '';
  let fechaHasta = '';

  function renderizar(contenedor) {
    const { icono, escaparHtml, refrescarIconos } = App.Utilidades.DOM;
    if (!fechaDesde) fechaDesde = App.Utilidades.Formato.fechaISO(-30);
    if (!fechaHasta) fechaHasta = App.Utilidades.Formato.fechaISO(0);

    const datosReporte = construirReporte(tipoActual, fechaDesde, fechaHasta);

    contenedor.innerHTML = `
      <div class="cabecera-modulo">
        <div class="cabecera-modulo-info">
          <h2>Reportes y Estadísticas</h2>
          <p>Consulta informes administrativos filtrados por fecha y exporta la información a Excel (CSV) o impresión.</p>
        </div>
        <div class="acciones-modulo">
          <button type="button" class="btn btn-contorno" id="rep-btn-imprimir">${icono('printer')} Imprimir</button>
          <button type="button" class="btn btn-primario" id="rep-btn-csv">${icono('download')} Exportar CSV</button>
        </div>
      </div>

      <div class="tarjeta">
        <div class="barra-filtros">
          <select id="rep-tipo" class="filtro-select" style="min-width:240px;">
            ${REPORTES.map((r) => `<option value="${r.id}" ${tipoActual === r.id ? 'selected' : ''}>${r.nombre}</option>`).join('')}
          </select>
          <label style="font-size:0.82rem; color:var(--color-texto-tenue);">Desde:</label>
          <input type="date" id="rep-desde" class="filtro-fecha" value="${fechaDesde}">
          <label style="font-size:0.82rem; color:var(--color-texto-tenue);">Hasta:</label>
          <input type="date" id="rep-hasta" class="filtro-fecha" value="${fechaHasta}">
        </div>

        <div class="tabla-contenedor zona-imprimible">
          <table class="tabla-datos">
            <thead>
              <tr>
                ${datosReporte.columnas.map((col) => `<th>${escaparHtml(col)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${
                datosReporte.filas.length === 0
                  ? `<tr><td colspan="${datosReporte.columnas.length}"><div class="estado-vacio"><p>No hay registros para el rango de fechas seleccionado.</p></div></td></tr>`
                  : datosReporte.filas
                      .map(
                        (fila) => `<tr>${fila.map((celda) => `<td>${escaparHtml(celda)}</td>`).join('')}</tr>`
                      )
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    contenedor.querySelector('#rep-tipo').addEventListener('change', (e) => {
      tipoActual = e.target.value;
      renderizar(contenedor);
    });
    contenedor.querySelector('#rep-desde').addEventListener('change', (e) => {
      fechaDesde = e.target.value;
      renderizar(contenedor);
    });
    contenedor.querySelector('#rep-hasta').addEventListener('change', (e) => {
      fechaHasta = e.target.value;
      renderizar(contenedor);
    });
    contenedor.querySelector('#rep-btn-imprimir').addEventListener('click', () => global.print());
    contenedor.querySelector('#rep-btn-csv').addEventListener('click', () => exportarCSV(datosReporte));

    refrescarIconos();
  }

  function enRango(fecha, desde, hasta) {
    const f = String(fecha || '').slice(0, 10);
    if (desde && f < desde) return false;
    if (hasta && f > hasta) return false;
    return true;
  }

  function construirReporte(tipo, desde, hasta) {
    const { formatearMoneda, formatearFecha } = App.Utilidades.Formato;
    const ventas = App.Servicios.Ventas.listarVentas();
    const clientes = App.Servicios.Clientes.listarClientes();
    const productos = App.Servicios.Inventario.listarProductos();
    const compras = App.Servicios.Compras.listarCompras();
    const proveedores = App.Servicios.Proveedores.listarProveedores();

    switch (tipo) {
      case 'ventas_diarias': {
        const filtradas = ventas.filter((v) => enRango(v.fecha, desde, hasta));
        return {
          nombreArchivo: 'ventas-diarias',
          columnas: ['N.° Venta', 'Fecha', 'Cliente', 'Método', 'Total'],
          filas: filtradas.map((v) => {
            const cli = clientes.find((c) => c.id === v.clienteId);
            return [v.numero, formatearFecha(v.fecha), cli ? cli.nombreComercial : 'Mostrador', v.metodoPago, formatearMoneda(v.total)];
          })
        };
      }
      case 'ventas_mensuales': {
        const mapa = {};
        ventas.filter((v) => enRango(v.fecha, desde, hasta)).forEach((v) => {
          const mes = String(v.fecha).slice(0, 7);
          if (!mapa[mes]) mapa[mes] = { cantidad: 0, total: 0 };
          mapa[mes].cantidad++;
          mapa[mes].total += Number(v.total) || 0;
        });
        return {
          nombreArchivo: 'ventas-mensuales',
          columnas: ['Mes', 'Cantidad de ventas', 'Total facturado'],
          filas: Object.entries(mapa).map(([mes, info]) => [mes, String(info.cantidad), formatearMoneda(info.total)])
        };
      }
      case 'productos_mas_vendidos': {
        const mapa = {};
        ventas.filter((v) => enRango(v.fecha, desde, hasta)).forEach((v) => {
          (v.items || []).forEach((it) => {
            if (!mapa[it.nombreProducto]) mapa[it.nombreProducto] = { cant: 0, total: 0 };
            mapa[it.nombreProducto].cant += Number(it.cantidad) || 0;
            mapa[it.nombreProducto].total += Number(it.subtotal) || 0;
          });
        });
        const ordenado = Object.entries(mapa).sort((a, b) => b[1].total - a[1].total);
        return {
          nombreArchivo: 'productos-mas-vendidos',
          columnas: ['Producto', 'Cantidad vendida', 'Ingresos generados'],
          filas: ordenado.map(([nom, d]) => [nom, String(d.cant), formatearMoneda(d.total)])
        };
      }
      case 'restaurantes_top': {
        const mapa = {};
        ventas.filter((v) => v.clienteId && enRango(v.fecha, desde, hasta)).forEach((v) => {
          if (!mapa[v.clienteId]) mapa[v.clienteId] = { compras: 0, total: 0 };
          mapa[v.clienteId].compras++;
          mapa[v.clienteId].total += Number(v.total) || 0;
        });
        const ordenado = Object.entries(mapa).sort((a, b) => b[1].total - a[1].total);
        return {
          nombreArchivo: 'restaurantes-top',
          columnas: ['Restaurante', 'N.° Compras', 'Total comprado'],
          filas: ordenado.map(([id, d]) => {
            const cli = clientes.find((c) => c.id === id);
            return [cli ? cli.nombreComercial : 'Restaurante', String(d.compras), formatearMoneda(d.total)];
          })
        };
      }
      case 'compras_proveedores': {
        const filtradas = compras.filter((c) => enRango(c.fecha, desde, hasta));
        return {
          nombreArchivo: 'compras-proveedores',
          columnas: ['N.° Compra', 'Fecha', 'Proveedor', 'Total', 'Saldo pendiente'],
          filas: filtradas.map((c) => {
            const prov = proveedores.find((p) => p.id === c.proveedorId);
            return [c.numero, formatearFecha(c.fecha), prov ? prov.nombreComercial : 'Proveedor', formatearMoneda(c.total), formatearMoneda(c.saldoPendiente)];
          })
        };
      }
      case 'inventario':
        return {
          nombreArchivo: 'inventario-actual',
          columnas: ['Código', 'Producto', 'Existencias', 'Unidad', 'Stock mínimo', 'Costo unit.'],
          filas: productos.map((p) => [p.codigo, p.nombre, String(p.existencias), p.unidadMedida, String(p.stockMinimo), formatearMoneda(p.precioCompra)])
        };
      case 'cuentas_cobrar':
        return {
          nombreArchivo: 'cuentas-por-cobrar',
          columnas: ['Cliente', 'Venta', 'Total', 'Abonado', 'Saldo pendiente', 'Estado'],
          filas: App.Servicios.Cuentas.listarCuentasPorCobrar().map((c) => {
            const cli = clientes.find((cl) => cl.id === c.clienteId);
            return [cli ? cli.nombreComercial : 'Cliente', c.numeroVenta, formatearMoneda(c.valorTotal), formatearMoneda(c.valorAbonado), formatearMoneda(c.saldoPendiente), c.estado];
          })
        };
      case 'cuentas_pagar':
        return {
          nombreArchivo: 'cuentas-por-pagar',
          columnas: ['Proveedor', 'Compra', 'Total', 'Pagado', 'Saldo pendiente', 'Estado'],
          filas: App.Servicios.Cuentas.listarCuentasPorPagar().map((c) => {
            const prov = proveedores.find((pr) => pr.id === c.proveedorId);
            return [prov ? prov.nombreComercial : 'Proveedor', c.numeroCompra, formatearMoneda(c.valorTotal), formatearMoneda(c.valorPagado), formatearMoneda(c.saldoPendiente), c.estado];
          })
        };
      case 'cierres_caja':
        return {
          nombreArchivo: 'cierres-de-caja',
          columnas: ['Fecha cierre', 'Inicial', 'Esperado', 'Contado', 'Diferencia', 'Responsable'],
          filas: App.Servicios.Caja.listarCierres().map((c) => [
            c.fechaCierre,
            formatearMoneda(c.saldoInicial),
            formatearMoneda(c.dineroEsperado),
            formatearMoneda(c.dineroContado),
            formatearMoneda(c.diferencia),
            c.responsable
          ])
        };
      default:
        return { nombreArchivo: 'reporte', columnas: [], filas: [] };
    }
  }

  function exportarCSV(datos) {
    const escaparCSV = (txt) => `"${String(txt).replace(/"/g, '""')}"`;
    const lineas = [datos.columnas.map(escaparCSV).join(';')];
    datos.filas.forEach((f) => lineas.push(f.map(escaparCSV).join(';')));

    const bom = '\uFEFF';
    const blob = new Blob([bom + lineas.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${datos.nombreArchivo}-${App.Utilidades.Formato.fechaISO(0)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    App.Utilidades.Notificaciones.exito('Reporte exportado en formato CSV.');
  }

  App.Modulos.Reportes = { renderizar };
})(window);
