/**
 * Servicio de Clientes y Restaurantes.
 * Calcula métricas comerciales reales por cliente (historial, total comprado, saldo pendiente).
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Servicios = App.Servicios || {};

  function listarClientes() {
    return App.Datos.Almacen.cargarEstado().clientes;
  }

  function obtenerClientePorId(id) {
    return listarClientes().find((c) => c.id === id) || null;
  }

  function guardarCliente(datos, idEditar = null) {
    const estado = App.Datos.Almacen.cargarEstado();
    if (idEditar) {
      const idx = estado.clientes.findIndex((c) => c.id === idEditar);
      if (idx === -1) return null;
      estado.clientes[idx] = { ...estado.clientes[idx], ...datos };
      App.Datos.Almacen.guardarEstado(estado);
      return estado.clientes[idx];
    }

    const nuevo = {
      id: App.Datos.Almacen.generarId('cli'),
      nombreComercial: datos.nombreComercial,
      identificacion: datos.identificacion,
      contacto: datos.contacto,
      telefono: datos.telefono,
      direccion: datos.direccion,
      correo: datos.correo || '',
      estado: datos.estado || 'Activo'
    };
    estado.clientes.push(nuevo);
    App.Datos.Almacen.guardarEstado(estado);
    return nuevo;
  }

  function obtenerResumenCliente(clienteId) {
    const estado = App.Datos.Almacen.cargarEstado();
    const pedidos = estado.pedidos.filter((p) => p.clienteId === clienteId);
    const ventas = estado.ventas.filter((v) => v.clienteId === clienteId);
    const cuentas = estado.cuentasPorCobrar.filter((c) => c.clienteId === clienteId && c.saldoPendiente > 0);

    const totalComprado = ventas.reduce((acc, v) => acc + (Number(v.total) || 0), 0);
    const saldoPendiente = cuentas.reduce((acc, c) => acc + (Number(c.saldoPendiente) || 0), 0);

    const fechasVentas = ventas.map((v) => v.fecha).sort().reverse();
    const ultimaCompra = fechasVentas.length > 0 ? fechasVentas[0] : null;

    return {
      pedidos,
      ventas,
      cantidadPedidos: pedidos.length,
      totalComprado,
      saldoPendiente,
      ultimaCompra
    };
  }

  App.Servicios.Clientes = {
    listarClientes,
    obtenerClientePorId,
    guardarCliente,
    obtenerResumenCliente
  };
})(window);
