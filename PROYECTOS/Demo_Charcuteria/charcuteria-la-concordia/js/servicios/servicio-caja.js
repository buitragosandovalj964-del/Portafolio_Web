/**
 * Servicio de Caja y Cuadre Diario.
 * Regla clave:
 *   Dinero esperado = saldo inicial + ingresos en efectivo - egresos en efectivo.
 * No mezcla transferencias ni otros medios electrónicos con el efectivo físico de caja.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Servicios = App.Servicios || {};

  function obtenerEstadoCaja() {
    return App.Datos.Almacen.cargarEstado().cajaActual;
  }

  function obtenerUsuarioActualNombre() {
    const estado = App.Datos.Almacen.cargarEstado();
    const usr = estado.usuarios.find((u) => u.id === estado.usuarioActivoId);
    return usr ? usr.nombre : 'Cajero';
  }

  function obtenerResumenCaja() {
    const caja = obtenerEstadoCaja();
    const movimientos = caja.movimientos || [];

    const ingresosEfectivo = movimientos
      .filter((m) => m.tipo === 'Ingreso' && m.metodoPago === 'Efectivo')
      .reduce((acc, m) => acc + (Number(m.monto) || 0), 0);

    const egresosEfectivo = movimientos
      .filter((m) => (m.tipo === 'Egreso' || m.tipo === 'Gasto') && m.metodoPago === 'Efectivo')
      .reduce((acc, m) => acc + (Number(m.monto) || 0), 0);

    const ingresosTransferencia = movimientos
      .filter((m) => m.tipo === 'Ingreso' && m.metodoPago === 'Transferencia')
      .reduce((acc, m) => acc + (Number(m.monto) || 0), 0);

    const ingresosOtros = movimientos
      .filter((m) => m.tipo === 'Ingreso' && m.metodoPago === 'Otros')
      .reduce((acc, m) => acc + (Number(m.monto) || 0), 0);

    const gastosTotales = movimientos
      .filter((m) => m.tipo === 'Gasto' || m.tipo === 'Egreso')
      .reduce((acc, m) => acc + (Number(m.monto) || 0), 0);

    const saldoInicial = caja.abierta ? Number(caja.saldoInicial) || 0 : 0;
    const dineroEsperado = caja.abierta ? saldoInicial + ingresosEfectivo - egresosEfectivo : 0;

    return {
      abierta: caja.abierta,
      fechaApertura: caja.fechaApertura,
      responsableApertura: caja.responsableApertura,
      saldoInicial,
      ingresosEfectivo,
      egresosEfectivo,
      dineroEsperado,
      ingresosTransferencia,
      ingresosOtros,
      gastosTotales,
      movimientos
    };
  }

  function abrirCaja(saldoInicial, responsable = '') {
    const estado = App.Datos.Almacen.cargarEstado();
    if (estado.cajaActual.abierta) {
      throw new Error('La caja ya se encuentra abierta.');
    }
    const monto = Number(saldoInicial);
    if (isNaN(monto) || monto < 0) {
      throw new Error('El saldo inicial debe ser mayor o igual a cero.');
    }

    estado.cajaActual = {
      abierta: true,
      fechaApertura: App.Utilidades.Formato.fechaHoraActualISO(),
      responsableApertura: responsable || obtenerUsuarioActualNombre(),
      saldoInicial: monto,
      movimientos: []
    };

    App.Datos.Almacen.guardarEstado(estado);
    return estado.cajaActual;
  }

  function registrarMovimiento({ tipo, categoria, metodoPago, monto, descripcion, referencia = '' }) {
    const estado = App.Datos.Almacen.cargarEstado();
    if (!estado.cajaActual.abierta) {
      return null;
    }
    const valor = Number(monto);
    if (isNaN(valor) || valor <= 0) {
      throw new Error('El monto del movimiento debe ser mayor a cero.');
    }

    const mov = {
      id: App.Datos.Almacen.generarId('caj'),
      fecha: App.Utilidades.Formato.fechaHoraActualISO(),
      tipo,
      categoria: categoria || tipo,
      metodoPago: metodoPago || 'Efectivo',
      monto: valor,
      descripcion: descripcion || categoria || tipo,
      referencia,
      responsable: obtenerUsuarioActualNombre()
    };

    estado.cajaActual.movimientos.unshift(mov);
    App.Datos.Almacen.guardarEstado(estado);
    return mov;
  }

  function cerrarCaja({ dineroContado, observaciones = '', responsable = '' }) {
    const estado = App.Datos.Almacen.cargarEstado();
    if (!estado.cajaActual.abierta) {
      throw new Error('No hay una caja abierta para cerrar.');
    }
    const contado = Number(dineroContado);
    if (isNaN(contado) || contado < 0) {
      throw new Error('Ingrese un valor válido para el dinero contado.');
    }

    const resumen = obtenerResumenCaja();
    const diferencia = contado - resumen.dineroEsperado;

    const cierre = {
      id: App.Datos.Almacen.generarId('cie'),
      fechaApertura: resumen.fechaApertura,
      fechaCierre: App.Utilidades.Formato.fechaHoraActualISO(),
      saldoInicial: resumen.saldoInicial,
      ingresosEfectivo: resumen.ingresosEfectivo,
      egresosEfectivo: resumen.egresosEfectivo,
      dineroEsperado: resumen.dineroEsperado,
      dineroContado: contado,
      diferencia,
      transferenciasRecibidas: resumen.ingresosTransferencia,
      observaciones,
      responsable: responsable || obtenerUsuarioActualNombre()
    };

    estado.historialCierresCaja.unshift(cierre);
    estado.cajaActual = {
      abierta: false,
      fechaApertura: null,
      responsableApertura: null,
      saldoInicial: 0,
      movimientos: []
    };

    App.Datos.Almacen.guardarEstado(estado);
    return cierre;
  }

  function listarCierres() {
    return App.Datos.Almacen.cargarEstado().historialCierresCaja;
  }

  App.Servicios.Caja = {
    obtenerEstadoCaja,
    obtenerResumenCaja,
    abrirCaja,
    registrarMovimiento,
    cerrarCaja,
    listarCierres
  };
})(window);
