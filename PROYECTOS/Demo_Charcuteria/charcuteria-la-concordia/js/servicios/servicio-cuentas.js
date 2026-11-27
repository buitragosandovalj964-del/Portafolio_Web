/**
 * Servicio de Cuentas por Cobrar y Cuentas por Pagar.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Servicios = App.Servicios || {};

  function listarCuentasPorCobrar() {
    return App.Datos.Almacen.cargarEstado().cuentasPorCobrar;
  }

  function listarCuentasPorPagar() {
    return App.Datos.Almacen.cargarEstado().cuentasPorPagar;
  }

  function crearCuentaPorCobrar({ clienteId, ventaId, numeroVenta, valorTotal, fechaVencimiento }) {
    const estado = App.Datos.Almacen.cargarEstado();
    const cuenta = {
      id: App.Datos.Almacen.generarId('cxc'),
      clienteId,
      ventaId,
      numeroVenta,
      valorTotal: Number(valorTotal),
      valorAbonado: 0,
      saldoPendiente: Number(valorTotal),
      fechaEmision: App.Utilidades.Formato.fechaISO(0),
      fechaVencimiento: fechaVencimiento || App.Utilidades.Formato.fechaISO(15),
      estado: 'Pendiente',
      abonos: []
    };
    estado.cuentasPorCobrar.unshift(cuenta);
    App.Datos.Almacen.guardarEstado(estado);
    return cuenta;
  }

  function crearCuentaPorPagar({ proveedorId, compraId, numeroCompra, valorTotal, valorPagado = 0, fechaVencimiento }) {
    const estado = App.Datos.Almacen.cargarEstado();
    const total = Number(valorTotal) || 0;
    const pagado = Number(valorPagado) || 0;
    const pendiente = Math.max(0, total - pagado);

    const abonos = pagado > 0 ? [{
      fecha: App.Utilidades.Formato.fechaISO(0),
      monto: pagado,
      metodoPago: 'Efectivo',
      observaciones: 'Pago inicial al registrar compra'
    }] : [];

    const cuenta = {
      id: App.Datos.Almacen.generarId('cxp'),
      proveedorId,
      compraId,
      numeroCompra,
      valorTotal: total,
      valorPagado: pagado,
      saldoPendiente: pendiente,
      fechaEmision: App.Utilidades.Formato.fechaISO(0),
      fechaVencimiento: fechaVencimiento || App.Utilidades.Formato.fechaISO(15),
      estado: pendiente === 0 ? 'Pagada' : (pagado > 0 ? 'Abono parcial' : 'Pendiente'),
      abonos
    };
    estado.cuentasPorPagar.unshift(cuenta);
    App.Datos.Almacen.guardarEstado(estado);
    return cuenta;
  }

  function registrarAbonoCobrar(cuentaId, { monto, metodoPago, observaciones = '' }) {
    const estado = App.Datos.Almacen.cargarEstado();
    const cuenta = estado.cuentasPorCobrar.find((c) => c.id === cuentaId);
    if (!cuenta) throw new Error('Cuenta por cobrar no encontrada.');

    const valor = Number(monto);
    if (isNaN(valor) || valor <= 0) throw new Error('El abono debe ser mayor a cero.');
    if (valor > cuenta.saldoPendiente) throw new Error('El abono supera el saldo pendiente.');

    cuenta.valorAbonado += valor;
    cuenta.saldoPendiente -= valor;
    cuenta.estado = cuenta.saldoPendiente <= 0 ? 'Pagada' : 'Abono parcial';
    cuenta.abonos.push({
      fecha: App.Utilidades.Formato.fechaISO(0),
      monto: valor,
      metodoPago: metodoPago || 'Efectivo',
      observaciones
    });

    App.Datos.Almacen.guardarEstado(estado);

    // Registrar ingreso en caja si se recibió dinero
    App.Servicios.Caja.registrarMovimiento({
      tipo: 'Ingreso',
      categoria: 'Abono Cuenta por Cobrar',
      metodoPago: metodoPago || 'Efectivo',
      monto: valor,
      descripcion: `Abono ${cuenta.numeroVenta}`,
      referencia: cuenta.numeroVenta
    });

    return cuenta;
  }

  function registrarAbonoPagar(cuentaId, { monto, metodoPago, observaciones = '' }) {
    const estado = App.Datos.Almacen.cargarEstado();
    const cuenta = estado.cuentasPorPagar.find((c) => c.id === cuentaId);
    if (!cuenta) throw new Error('Cuenta por pagar no encontrada.');

    const valor = Number(monto);
    if (isNaN(valor) || valor <= 0) throw new Error('El pago debe ser mayor a cero.');
    if (valor > cuenta.saldoPendiente) throw new Error('El pago supera el saldo pendiente.');

    cuenta.valorPagado += valor;
    cuenta.saldoPendiente -= valor;
    cuenta.estado = cuenta.saldoPendiente <= 0 ? 'Pagada' : 'Abono parcial';
    cuenta.abonos.push({
      fecha: App.Utilidades.Formato.fechaISO(0),
      monto: valor,
      metodoPago: metodoPago || 'Efectivo',
      observaciones
    });

    App.Datos.Almacen.guardarEstado(estado);

    // Si el pago sale en efectivo de caja, registrar egreso
    if (metodoPago === 'Efectivo') {
      App.Servicios.Caja.registrarMovimiento({
        tipo: 'Egreso',
        categoria: 'Pago a Proveedor',
        metodoPago: 'Efectivo',
        monto: valor,
        descripcion: `Abono a compra ${cuenta.numeroCompra}`,
        referencia: cuenta.numeroCompra
      });
    }

    return cuenta;
  }

  function obtenerTotalesCuentas() {
    const totalPorCobrar = listarCuentasPorCobrar().reduce((acc, c) => acc + (Number(c.saldoPendiente) || 0), 0);
    const totalPorPagar = listarCuentasPorPagar().reduce((acc, c) => acc + (Number(c.saldoPendiente) || 0), 0);
    return { totalPorCobrar, totalPorPagar };
  }

  App.Servicios.Cuentas = {
    listarCuentasPorCobrar,
    listarCuentasPorPagar,
    crearCuentaPorCobrar,
    crearCuentaPorPagar,
    registrarAbonoCobrar,
    registrarAbonoPagar,
    obtenerTotalesCuentas
  };
})(window);
