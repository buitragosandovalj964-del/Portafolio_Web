/**
 * Módulo 1: Dashboard Administrativo.
 * Todos los indicadores y gráficas se calculan en tiempo real desde los datos del sistema.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Modulos = App.Modulos || {};

  let graficasActivas = [];

  function destruirGraficas() {
    graficasActivas.forEach((g) => {
      if (g && typeof g.destroy === 'function') g.destroy();
    });
    graficasActivas = [];
  }

  function renderizar(contenedor) {
    destruirGraficas();

    const { formatearMoneda, formatearMonedaCorta, fechaISO, formatearFecha } = App.Utilidades.Formato;
    const { escaparHtml, icono, etiquetaEstado, refrescarIconos } = App.Utilidades.DOM;

    const hoy = fechaISO(0);
    const ventas = App.Servicios.Ventas.listarVentas();
    const pedidos = App.Servicios.Pedidos.listarPedidos();
    const resumenCaja = App.Servicios.Caja.obtenerResumenCaja();
    const { totalPorCobrar, totalPorPagar } = App.Servicios.Cuentas.obtenerTotalesCuentas();
    const stockBajo = App.Servicios.Inventario.obtenerProductosStockBajo();
    const movimientos = App.Servicios.Inventario.listarMovimientos();
    const clientes = App.Servicios.Clientes.listarClientes();

    // Indicadores del día
    const ventasHoy = ventas.filter((v) => v.fecha === hoy);
    const totalVentasHoy = ventasHoy.reduce((acc, v) => acc + (Number(v.total) || 0), 0);

    // Ingresos recibidos hoy (solo Efectivo y Transferencia, nunca crédito no cobrado)
    const ingresosRecibidosHoy = resumenCaja.ingresosEfectivo + resumenCaja.ingresosTransferencia + resumenCaja.ingresosOtros;
    const gastosHoy = resumenCaja.gastosTotales;

    const pedidosRecibidos = pedidos.filter((p) => p.fechaCreacion === hoy || p.estado === 'Recibido').length;
    const pedidosPendientes = pedidos.filter((p) => ['Recibido', 'En preparación', 'Listo'].includes(p.estado)).length;
    const pedidosEntregados = pedidos.filter((p) => p.estado === 'Entregado').length;

    contenedor.innerHTML = `
      <div class="cabecera-modulo">
        <div class="cabecera-modulo-info">
          <h2>Resumen General del Negocio</h2>
          <p>Control diario de ventas, pedidos a restaurantes, inventario y flujo de caja.</p>
        </div>
        <div class="acciones-modulo">
          <button type="button" class="btn btn-secundario" id="dash-btn-nuevo-pedido">
            ${icono('clipboard-plus')} Nuevo pedido
          </button>
          <button type="button" class="btn btn-primario" id="dash-btn-registrar-venta">
            ${icono('shopping-bag')} Registrar venta
          </button>
        </div>
      </div>

      <div class="grid-kpis">
        <div class="tarjeta-kpi acento-rojo">
          <div class="kpi-superior">
            <span class="kpi-etiqueta">Ventas del día</span>
            <div class="kpi-icono rojo">${icono('trending-up')}</div>
          </div>
          <div class="kpi-valor">${formatearMoneda(totalVentasHoy)}</div>
          <div class="kpi-pie">${ventasHoy.length} venta(s) registrada(s) hoy</div>
        </div>

        <div class="tarjeta-kpi acento-verde">
          <div class="kpi-superior">
            <span class="kpi-etiqueta">Ingresos recibidos</span>
            <div class="kpi-icono verde">${icono('wallet')}</div>
          </div>
          <div class="kpi-valor">${formatearMoneda(ingresosRecibidosHoy)}</div>
          <div class="kpi-pie">Efectivo y transferencias del turno</div>
        </div>

        <div class="tarjeta-kpi acento-ambar">
          <div class="kpi-superior">
            <span class="kpi-etiqueta">Gastos del día</span>
            <div class="kpi-icono ambar">${icono('receipt')}</div>
          </div>
          <div class="kpi-valor">${formatearMoneda(gastosHoy)}</div>
          <div class="kpi-pie">Egresos y gastos operativos en caja</div>
        </div>

        <div class="tarjeta-kpi acento-azul">
          <div class="kpi-superior">
            <span class="kpi-etiqueta">Caja esperada (Efectivo)</span>
            <div class="kpi-icono azul">${icono('banknote')}</div>
          </div>
          <div class="kpi-valor">${formatearMoneda(resumenCaja.dineroEsperado)}</div>
          <div class="kpi-pie">${resumenCaja.abierta ? 'Caja abierta actualmente' : 'Caja cerrada'}</div>
        </div>

        <div class="tarjeta-kpi acento-rosado">
          <div class="kpi-superior">
            <span class="kpi-etiqueta">Pedidos pendientes</span>
            <div class="kpi-icono rosado">${icono('clock')}</div>
          </div>
          <div class="kpi-valor">${pedidosPendientes}</div>
          <div class="kpi-pie">${pedidosRecibidos} recibidos · ${pedidosEntregados} entregados</div>
        </div>

        <div class="tarjeta-kpi acento-azul">
          <div class="kpi-superior">
            <span class="kpi-etiqueta">Cuentas por cobrar</span>
            <div class="kpi-icono azul">${icono('arrow-down-left')}</div>
          </div>
          <div class="kpi-valor">${formatearMoneda(totalPorCobrar)}</div>
          <div class="kpi-pie">Cartera pendiente de restaurantes</div>
        </div>

        <div class="tarjeta-kpi acento-rojo">
          <div class="kpi-superior">
            <span class="kpi-etiqueta">Cuentas por pagar</span>
            <div class="kpi-icono rojo">${icono('arrow-up-right')}</div>
          </div>
          <div class="kpi-valor">${formatearMoneda(totalPorPagar)}</div>
          <div class="kpi-pie">Saldos pendientes a proveedores</div>
        </div>

        <div class="tarjeta-kpi acento-ambar">
          <div class="kpi-superior">
            <span class="kpi-etiqueta">Inventario bajo</span>
            <div class="kpi-icono ambar">${icono('alert-triangle')}</div>
          </div>
          <div class="kpi-valor">${stockBajo.length}</div>
          <div class="kpi-pie">Producto(s) por debajo del mínimo</div>
        </div>
      </div>

      <div class="dashboard-graficas">
        <div class="tarjeta">
          <div class="tarjeta-cabecera">
            <h3 class="tarjeta-titulo">${icono('bar-chart-3')} Ventas de los últimos 7 días</h3>
          </div>
          <div class="tarjeta-cuerpo">
            <div class="contenedor-grafica">
              <canvas id="grafica-ventas-7dias"></canvas>
            </div>
          </div>
        </div>

        <div class="tarjeta">
          <div class="tarjeta-cabecera">
            <h3 class="tarjeta-titulo">${icono('award')} Productos más vendidos</h3>
          </div>
          <div class="tarjeta-cuerpo">
            <div class="contenedor-grafica">
              <canvas id="grafica-productos-top"></canvas>
            </div>
          </div>
        </div>

        <div class="tarjeta">
          <div class="tarjeta-cabecera">
            <h3 class="tarjeta-titulo">${icono('pie-chart')} Métodos de pago</h3>
          </div>
          <div class="tarjeta-cuerpo">
            <div class="contenedor-grafica">
              <canvas id="grafica-metodos-pago"></canvas>
            </div>
          </div>
        </div>
      </div>

      <div class="dashboard-inferior">
        <div class="tarjeta">
          <div class="tarjeta-cabecera">
            <h3 class="tarjeta-titulo">${icono('activity')} Actividad reciente</h3>
            <button type="button" class="btn btn-sm btn-contorno" id="dash-ver-pedidos">Ver pedidos</button>
          </div>
          <div class="tarjeta-cuerpo">
            <div class="lista-actividad" id="dash-actividad-reciente"></div>
          </div>
        </div>

        <div class="tarjeta">
          <div class="tarjeta-cabecera">
            <h3 class="tarjeta-titulo">${icono('package-x')} Alertas de inventario bajo</h3>
            <button type="button" class="btn btn-sm btn-contorno" id="dash-ver-inventario">Ir a inventario</button>
          </div>
          <div class="tarjeta-cuerpo" id="dash-lista-stock-bajo"></div>
        </div>
      </div>
    `;

    // Botones de acceso rápido
    contenedor.querySelector('#dash-btn-nuevo-pedido').addEventListener('click', () => {
      App.Navegacion.irA('pedidos');
      setTimeout(() => App.Modulos.Pedidos.abrirFormularioPedido(), 50);
    });
    contenedor.querySelector('#dash-btn-registrar-venta').addEventListener('click', () => {
      App.Navegacion.irA('ventas');
      setTimeout(() => App.Modulos.Ventas.abrirFormularioVenta(), 50);
    });
    contenedor.querySelector('#dash-ver-pedidos').addEventListener('click', () => App.Navegacion.irA('pedidos'));
    contenedor.querySelector('#dash-ver-inventario').addEventListener('click', () => App.Navegacion.irA('inventario'));

    // Actividad reciente combinada
    const actividadEl = contenedor.querySelector('#dash-actividad-reciente');
    const actividades = [];

    pedidos.slice(0, 3).forEach((p) => {
      const cli = clientes.find((c) => c.id === p.clienteId);
      actividades.push({
        icono: 'clipboard-list',
        color: 'rojo',
        titulo: `Pedido ${p.numero} · ${cli ? cli.nombreComercial : 'Restaurante'}`,
        meta: `${formatearFecha(p.fechaCreacion)} · ${formatearMoneda(p.total)}`,
        estado: p.estado
      });
    });

    ventas.slice(0, 3).forEach((v) => {
      const cli = clientes.find((c) => c.id === v.clienteId);
      actividades.push({
        icono: 'shopping-bag',
        color: 'verde',
        titulo: `Venta ${v.numero} · ${cli ? cli.nombreComercial : 'Cliente Mostrador'}`,
        meta: `${formatearFecha(v.fecha)} · ${formatearMoneda(v.total)}`,
        estado: v.metodoPago
      });
    });

    movimientos.slice(0, 2).forEach((m) => {
      const prod = App.Servicios.Inventario.obtenerProductoPorId(m.productoId);
      actividades.push({
        icono: 'boxes',
        color: 'ambar',
        titulo: `${m.tipo} de inventario · ${prod ? prod.nombre : 'Producto'} (${m.cantidad})`,
        meta: `${m.fecha} · ${m.motivo}`,
        estado: m.tipo
      });
    });

    actividadEl.innerHTML = actividades
      .slice(0, 6)
      .map(
        (a) => `
      <div class="item-actividad">
        <div class="actividad-punto kpi-icono ${a.color}">${icono(a.icono)}</div>
        <div class="actividad-detalle">
          <div class="actividad-titulo">${escaparHtml(a.titulo)}</div>
          <div class="actividad-meta">${escaparHtml(a.meta)}</div>
        </div>
        <div>${etiquetaEstado(a.estado)}</div>
      </div>`
      )
      .join('');

    // Lista de stock bajo
    const stockEl = contenedor.querySelector('#dash-lista-stock-bajo');
    if (stockBajo.length === 0) {
      stockEl.innerHTML = `<div class="estado-vacio">${icono('check-circle-2')}<p>Todos los productos tienen existencias saludables.</p></div>`;
    } else {
      stockEl.innerHTML = stockBajo
        .map(
          (p) => `
        <div class="alerta-stock-item">
          <div>
            <div class="negrita">${escaparHtml(p.nombre)}</div>
            <div class="texto-tenue" style="font-size:0.78rem">Mínimo requerido: ${p.stockMinimo} ${escaparHtml(p.unidadMedida)}</div>
          </div>
          <span class="etiqueta etiqueta-peligro">${p.existencias} ${escaparHtml(p.unidadMedida)}</span>
        </div>`
        )
        .join('');
    }

    // Gráficas con Chart.js
    if (typeof global.Chart !== 'undefined') {
      renderizarGraficas(ventas, formatearMonedaCorta);
    }

    refrescarIconos();
  }

  function renderizarGraficas(ventas, formatearMonedaCorta) {
    const { fechaISO, formatearFecha } = App.Utilidades.Formato;

    // 1. Ventas últimos 7 días
    const etiquetasDias = [];
    const valoresDias = [];
    for (let i = 6; i >= 0; i--) {
      const f = fechaISO(-i);
      etiquetasDias.push(formatearFecha(f).slice(0, 6));
      const suma = ventas.filter((v) => v.fecha === f).reduce((acc, v) => acc + (Number(v.total) || 0), 0);
      valoresDias.push(suma);
    }

    const ctx7 = document.getElementById('grafica-ventas-7dias');
    if (ctx7) {
      graficasActivas.push(
        new global.Chart(ctx7, {
          type: 'bar',
          data: {
            labels: etiquetasDias,
            datasets: [
              {
                label: 'Ventas (COP)',
                data: valoresDias,
                backgroundColor: '#D81111',
                hoverBackgroundColor: '#B50D0D',
                borderRadius: 6,
                maxBarThickness: 36
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              y: {
                beginAtZero: true,
                ticks: { callback: (val) => formatearMonedaCorta(val) },
                grid: { color: '#F1F3F5' }
              },
              x: { grid: { display: false } }
            }
          }
        })
      );
    }

    // 2. Productos más vendidos (por monto)
    const mapaProductos = {};
    ventas.forEach((v) => {
      (v.items || []).forEach((it) => {
        mapaProductos[it.nombreProducto] = (mapaProductos[it.nombreProducto] || 0) + (Number(it.subtotal) || 0);
      });
    });
    const topProductos = Object.entries(mapaProductos)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const ctxTop = document.getElementById('grafica-productos-top');
    if (ctxTop) {
      graficasActivas.push(
        new global.Chart(ctxTop, {
          type: 'bar',
          data: {
            labels: topProductos.map((p) => p[0].slice(0, 18)),
            datasets: [
              {
                label: 'Total vendido',
                data: topProductos.map((p) => p[1]),
                backgroundColor: ['#D81111', '#E87A82', '#F4979C', '#B50D0D', '#FDA4AF'],
                borderRadius: 5
              }
            ]
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: {
                beginAtZero: true,
                ticks: { callback: (val) => formatearMonedaCorta(val) },
                grid: { color: '#F1F3F5' }
              },
              y: { grid: { display: false } }
            }
          }
        })
      );
    }

    // 3. Distribución de métodos de pago
    const metodos = { Efectivo: 0, Transferencia: 0, 'Crédito': 0 };
    ventas.forEach((v) => {
      const m = v.metodoPago || 'Efectivo';
      metodos[m] = (metodos[m] || 0) + (Number(v.total) || 0);
    });

    const ctxMetodos = document.getElementById('grafica-metodos-pago');
    if (ctxMetodos) {
      graficasActivas.push(
        new global.Chart(ctxMetodos, {
          type: 'doughnut',
          data: {
            labels: Object.keys(metodos),
            datasets: [
              {
                data: Object.values(metodos),
                backgroundColor: ['#D81111', '#E87A82', '#FBBF24'],
                borderWidth: 2,
                borderColor: '#FFFFFF'
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '62%',
            plugins: {
              legend: { position: 'bottom', labels: { boxWidth: 12, padding: 12 } }
            }
          }
        })
      );
    }
  }

  App.Modulos.Dashboard = { renderizar };
})(window);
