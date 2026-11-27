/**
 * Controlador de navegación SPA, barra superior, alertas y aislamiento de errores.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});

  const RUTAS = {
    dashboard: { titulo: 'Dashboard', render: (c) => App.Modulos.Dashboard.renderizar(c) },
    pedidos: { titulo: 'Pedidos', render: (c) => App.Modulos.Pedidos.renderizar(c) },
    ventas: { titulo: 'Ventas', render: (c) => App.Modulos.Ventas.renderizar(c) },
    clientes: { titulo: 'Clientes / Restaurantes', render: (c) => App.Modulos.Clientes.renderizar(c) },
    productos: { titulo: 'Productos', render: (c) => App.Modulos.Productos.renderizar(c) },
    inventario: { titulo: 'Inventario', render: (c) => App.Modulos.Inventario.renderizar(c) },
    compras: { titulo: 'Compras', render: (c) => App.Modulos.Compras.renderizar(c) },
    proveedores: { titulo: 'Proveedores', render: (c) => App.Modulos.Proveedores.renderizar(c) },
    caja: { titulo: 'Caja', render: (c) => App.Modulos.Caja.renderizar(c) },
    'cuentas-cobrar': { titulo: 'Cuentas por cobrar', render: (c) => App.Modulos.Cuentas.renderizar(c, 'cobrar') },
    'cuentas-pagar': { titulo: 'Cuentas por pagar', render: (c) => App.Modulos.Cuentas.renderizar(c, 'pagar') },
    reportes: { titulo: 'Reportes', render: (c) => App.Modulos.Reportes.renderizar(c) },
    usuarios: { titulo: 'Usuarios y permisos', render: (c) => App.Modulos.Usuarios.renderizar(c) },
    configuracion: { titulo: 'Configuración', render: (c) => App.Modulos.Configuracion.renderizar(c) }
  };

  let rutaActual = 'dashboard';

  function irA(ruta) {
    const config = RUTAS[ruta] || RUTAS.dashboard;
    rutaActual = RUTAS[ruta] ? ruta : 'dashboard';

    const contenedor = document.getElementById('vista-contenido');
    const tituloTopbar = document.getElementById('titulo-modulo-actual');
    if (tituloTopbar) tituloTopbar.textContent = config.titulo;

    // Actualizar enlaces activos en el menú lateral
    document.querySelectorAll('.enlace-nav').forEach((btn) => {
      btn.classList.toggle('activo', btn.dataset.ruta === rutaActual);
    });

    // Cerrar menú móvil si está abierto
    cerrarMenuMovil();

    // Aislamiento de errores por módulo
    try {
      config.render(contenedor);
    } catch (err) {
      console.error('Error al renderizar módulo:', rutaActual, err);
      contenedor.innerHTML = `
        <div class="aviso-banner advertencia">
          <div>
            <strong>No se pudo cargar este módulo.</strong>
            <p>Ocurrió un inconveniente al mostrar "${App.Utilidades.DOM.escaparHtml(config.titulo)}". Los demás módulos siguen funcionando con normalidad.</p>
          </div>
        </div>
      `;
    }

    actualizarInsigniasYAlertas();
  }

  function recargarVistaActual() {
    irA(rutaActual);
  }

  function actualizarUsuarioTopbar() {
    const estado = App.Datos.Almacen.cargarEstado();
    const usr = estado.usuarios.find((u) => u.id === estado.usuarioActivoId) || estado.usuarios[0];
    if (!usr) return;

    const iniciales = usr.nombre
      .split(' ')
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase();

    const avatarEl = document.getElementById('topbar-avatar');
    const nombreEl = document.getElementById('topbar-nombre-usuario');
    const rolEl = document.getElementById('topbar-rol-usuario');

    if (avatarEl) avatarEl.textContent = iniciales;
    if (nombreEl) nombreEl.textContent = usr.nombre;
    if (rolEl) rolEl.textContent = usr.rol;
  }

  function actualizarIndicadorCajaSidebar() {
    const resumen = App.Servicios.Caja.obtenerResumenCaja();
    const punto = document.getElementById('sidebar-punto-caja');
    const texto = document.getElementById('sidebar-texto-caja');
    if (punto) {
      punto.className = 'punto-estado ' + (resumen.abierta ? 'abierta' : 'cerrada');
    }
    if (texto) {
      texto.textContent = resumen.abierta ? 'Caja abierta' : 'Caja cerrada';
    }
  }

  function actualizarInsigniasYAlertas() {
    const pedidosPend = App.Servicios.Pedidos
      .listarPedidos()
      .filter((p) => ['Recibido', 'En preparación', 'Listo'].includes(p.estado)).length;

    const badgePedidos = document.getElementById('badge-pedidos-pendientes');
    if (badgePedidos) {
      badgePedidos.textContent = pedidosPend;
      badgePedidos.classList.toggle('oculto', pedidosPend === 0);
    }

    // Centro de notificaciones
    const stockBajo = App.Servicios.Inventario.obtenerProductosStockBajo();
    const alertas = [];

    stockBajo.forEach((p) => {
      alertas.push({
        icono: 'alert-triangle',
        texto: `Stock bajo: ${p.nombre} (${p.existencias} ${p.unidadMedida})`,
        ruta: 'inventario'
      });
    });

    if (pedidosPend > 0) {
      alertas.push({
        icono: 'clipboard-list',
        texto: `Tienes ${pedidosPend} pedido(s) pendiente(s) de entrega`,
        ruta: 'pedidos'
      });
    }

    const contadorEl = document.getElementById('contador-notificaciones');
    const listaEl = document.getElementById('lista-notificaciones-panel');
    if (contadorEl) {
      contadorEl.textContent = alertas.length;
      contadorEl.classList.toggle('oculto', alertas.length === 0);
    }
    if (listaEl) {
      if (alertas.length === 0) {
        listaEl.innerHTML = '<div style="padding:18px; text-align:center; color:var(--color-texto-tenue); font-size:0.84rem;">Sin alertas pendientes</div>';
      } else {
        listaEl.innerHTML = alertas
          .map(
            (a) => `
          <div class="item-notificacion-panel" data-ruta="${a.ruta}">
            ${App.Utilidades.DOM.icono(a.icono)}
            <span>${App.Utilidades.DOM.escaparHtml(a.texto)}</span>
          </div>`
          )
          .join('');
        listaEl.querySelectorAll('.item-notificacion-panel').forEach((item) => {
          item.addEventListener('click', () => {
            document.getElementById('panel-notificaciones').classList.remove('abierto');
            irA(item.dataset.ruta);
          });
        });
      }
      App.Utilidades.DOM.refrescarIconos();
    }

    actualizarIndicadorCajaSidebar();
  }

  function abrirMenuMovil() {
    document.getElementById('barra-lateral').classList.add('abierta');
    document.getElementById('overlay-sidebar').classList.add('visible');
  }

  function cerrarMenuMovil() {
    document.getElementById('barra-lateral').classList.remove('abierta');
    document.getElementById('overlay-sidebar').classList.remove('visible');
  }

  App.Navegacion = {
    irA,
    recargarVistaActual,
    actualizarUsuarioTopbar,
    actualizarIndicadorCajaSidebar,
    actualizarInsigniasYAlertas,
    abrirMenuMovil,
    cerrarMenuMovil
  };
})(window);
