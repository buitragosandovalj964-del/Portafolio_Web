/**
 * Servicio de Compras a Proveedores.
 * Reglas clave:
 *  - Al confirmar una compra, aumenta las existencias correspondientes.
 *  - Si existe un saldo pendiente, lo registra automáticamente como Cuenta por Pagar.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Servicios = App.Servicios || {};

  function listarCompras() {
    return App.Datos.Almacen.cargarEstado().compras;
  }

  function registrarCompra(datos) {
    const estado = App.Datos.Almacen.cargarEstado();
    const Almacen = App.Datos.Almacen;

    const total = datos.items.reduce((acc, i) => acc + (Number(i.subtotal) || 0), 0);
    const valorPagado = Math.min(total, Math.max(0, Number(datos.valorPagado) || 0));
    const saldoPendiente = Math.max(0, total - valorPagado);
    const numero = Almacen.siguienteConsecutivo(estado.compras, 'COM');

    const nuevaCompra = {
      id: Almacen.generarId('com'),
      numero,
      proveedorId: datos.proveedorId,
      fecha: datos.fecha || App.Utilidades.Formato.fechaISO(0),
      items: datos.items,
      total,
      metodoPago: datos.metodoPago || 'Efectivo',
      valorPagado,
      saldoPendiente,
      estado: saldoPendiente === 0 ? 'Pagado' : (valorPagado > 0 ? 'Abono parcial' : 'Pendiente')
    };

    estado.compras.unshift(nuevaCompra);
    Almacen.guardarEstado(estado);

    // 1. Aumentar existencias de cada producto comprado
    nuevaCompra.items.forEach((item) => {
      App.Servicios.Inventario.registrarEntrada(
        item.productoId,
        item.cantidad,
        `Compra a proveedor ${numero}`,
        numero,
        item.lote || ''
      );
    });

    // 2. Si existe saldo pendiente -> Cuenta por pagar
    if (saldoPendiente > 0) {
      App.Servicios.Cuentas.crearCuentaPorPagar({
        proveedorId: nuevaCompra.proveedorId,
        compraId: nuevaCompra.id,
        numeroCompra: numero,
        valorTotal: total,
        valorPagado,
        fechaVencimiento: datos.fechaVencimiento || App.Utilidades.Formato.fechaISO(15)
      });
    }

    // 3. Si hubo pago en efectivo -> Egreso en caja
    if (valorPagado > 0 && nuevaCompra.metodoPago === 'Efectivo') {
      App.Servicios.Caja.registrarMovimiento({
        tipo: 'Egreso',
        categoria: 'Compra a Proveedor',
        metodoPago: 'Efectivo',
        monto: valorPagado,
        descripcion: `Pago compra ${numero}`,
        referencia: numero
      });
    }

    return nuevaCompra;
  }

  App.Servicios.Compras = {
    listarCompras,
    registrarCompra
  };
})(window);
