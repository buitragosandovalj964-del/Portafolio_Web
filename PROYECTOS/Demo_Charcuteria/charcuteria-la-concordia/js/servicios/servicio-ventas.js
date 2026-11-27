/**
 * Servicio de Ventas.
 * Reglas clave:
 *  - Las ventas directas descuentan inventario; las asociadas a un pedido entregado ya descontaron al entregarse.
 *  - Las ventas a crédito generan automáticamente una Cuenta por Cobrar.
 *  - No se registra como ingreso de caja dinero que aún no se ha recibido (Crédito no entra a caja).
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Servicios = App.Servicios || {};

  function listarVentas() {
    return App.Datos.Almacen.cargarEstado().ventas;
  }

  function registrarVenta(datos) {
    const estado = App.Datos.Almacen.cargarEstado();
    const Almacen = App.Datos.Almacen;

    const subtotal = datos.items.reduce((acc, i) => acc + (Number(i.subtotal) || 0), 0);
    const descuento = Number(datos.descuento) || 0;
    const total = Math.max(0, subtotal - descuento);

    if (datos.metodoPago === 'Crédito' && !datos.clienteId) {
      throw new Error('Las ventas a crédito requieren seleccionar un restaurante o cliente.');
    }

    const numero = Almacen.siguienteConsecutivo(estado.ventas, 'VEN');
    const nuevaVenta = {
      id: Almacen.generarId('ven'),
      numero,
      fecha: datos.fecha || App.Utilidades.Formato.fechaISO(0),
      clienteId: datos.clienteId || null,
      pedidoId: datos.pedidoId || null,
      items: datos.items,
      subtotal,
      descuento,
      total,
      metodoPago: datos.metodoPago || 'Efectivo',
      empleado: datos.empleado || 'Administrador',
      observaciones: datos.observaciones || ''
    };

    estado.ventas.unshift(nuevaVenta);
    Almacen.guardarEstado(estado);

    // 1. Descontar inventario solo si no proviene de un pedido ya entregado/descontado
    let debeDescontar = true;
    if (datos.pedidoId) {
      const pedido = App.Servicios.Pedidos.obtenerPedidoPorId(datos.pedidoId);
      if (pedido && pedido.inventarioDescontado) {
        debeDescontar = false;
      }
      App.Servicios.Pedidos.vincularVenta(datos.pedidoId, nuevaVenta.id);
    }

    if (debeDescontar) {
      nuevaVenta.items.forEach((item) => {
        App.Servicios.Inventario.registrarSalida(
          item.productoId,
          item.cantidad,
          `Venta directa ${numero}`,
          numero
        );
      });
    }

    // 2. Si es a crédito -> Cuenta por cobrar (NO entra a caja)
    if (nuevaVenta.metodoPago === 'Crédito') {
      App.Servicios.Cuentas.crearCuentaPorCobrar({
        clienteId: nuevaVenta.clienteId,
        ventaId: nuevaVenta.id,
        numeroVenta: numero,
        valorTotal: total,
        fechaVencimiento: datos.fechaVencimiento || App.Utilidades.Formato.fechaISO(15)
      });
    } else {
      // 3. Efectivo o Transferencia -> Registrar ingreso recibido en caja (si está abierta)
      App.Servicios.Caja.registrarMovimiento({
        tipo: 'Ingreso',
        categoria: 'Venta',
        metodoPago: nuevaVenta.metodoPago,
        monto: total,
        descripcion: `Venta ${numero}${nuevaVenta.pedidoId ? ' (Pedido)' : ''}`,
        referencia: numero
      });
    }

    return nuevaVenta;
  }

  App.Servicios.Ventas = {
    listarVentas,
    registrarVenta
  };
})(window);
