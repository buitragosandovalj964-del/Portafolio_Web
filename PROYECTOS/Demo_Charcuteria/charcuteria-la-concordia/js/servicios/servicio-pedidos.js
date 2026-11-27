/**
 * Servicio de Pedidos de Restaurantes.
 * Regla clave:
 *   Un pedido recibido NO descuenta inventario.
 *   El descuento se realiza UNA SOLA VEZ al confirmar la entrega ("Entregado").
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Servicios = App.Servicios || {};

  function listarPedidos() {
    return App.Datos.Almacen.cargarEstado().pedidos;
  }

  function obtenerPedidoPorId(id) {
    return listarPedidos().find((p) => p.id === id) || null;
  }

  function guardarPedido(datos, idEditar = null) {
    const estado = App.Datos.Almacen.cargarEstado();
    const Almacen = App.Datos.Almacen;

    const subtotal = datos.items.reduce((acc, i) => acc + (Number(i.subtotal) || 0), 0);
    const descuento = Number(datos.descuento) || 0;
    const total = Math.max(0, subtotal - descuento);

    if (idEditar) {
      const idx = estado.pedidos.findIndex((p) => p.id === idEditar);
      if (idx === -1) return null;
      estado.pedidos[idx] = {
        ...estado.pedidos[idx],
        clienteId: datos.clienteId,
        fechaEntrega: datos.fechaEntrega,
        items: datos.items,
        subtotal,
        descuento,
        total,
        observaciones: datos.observaciones || ''
      };
      Almacen.guardarEstado(estado);
      return estado.pedidos[idx];
    }

    const nuevo = {
      id: Almacen.generarId('ped'),
      numero: Almacen.siguienteConsecutivo(estado.pedidos, 'PED'),
      clienteId: datos.clienteId,
      fechaCreacion: App.Utilidades.Formato.fechaISO(0),
      fechaEntrega: datos.fechaEntrega || App.Utilidades.Formato.fechaISO(0),
      items: datos.items,
      subtotal,
      descuento,
      total,
      observaciones: datos.observaciones || '',
      estado: 'Recibido',
      inventarioDescontado: false,
      ventaGeneradaId: null
    };

    estado.pedidos.unshift(nuevo);
    Almacen.guardarEstado(estado);
    return nuevo;
  }

  function cambiarEstadoPedido(pedidoId, nuevoEstado) {
    const estado = App.Datos.Almacen.cargarEstado();
    const pedido = estado.pedidos.find((p) => p.id === pedidoId);
    if (!pedido) throw new Error('Pedido no encontrado.');

    pedido.estado = nuevoEstado;
    let descontoInventario = false;

    // Descontar inventario UNA SOLA VEZ al confirmar entrega
    if (nuevoEstado === 'Entregado' && !pedido.inventarioDescontado) {
      pedido.items.forEach((item) => {
        App.Servicios.Inventario.registrarSalida(
          item.productoId,
          item.cantidad,
          `Entrega de pedido ${pedido.numero}`,
          pedido.numero
        );
      });
      pedido.inventarioDescontado = true;
      descontoInventario = true;
    }

    App.Datos.Almacen.guardarEstado(estado);
    return { pedido, descontoInventario };
  }

  function vincularVenta(pedidoId, ventaId) {
    const estado = App.Datos.Almacen.cargarEstado();
    const pedido = estado.pedidos.find((p) => p.id === pedidoId);
    if (pedido) {
      pedido.ventaGeneradaId = ventaId;
      App.Datos.Almacen.guardarEstado(estado);
    }
  }

  App.Servicios.Pedidos = {
    listarPedidos,
    obtenerPedidoPorId,
    guardarPedido,
    cambiarEstadoPedido,
    vincularVenta
  };
})(window);
