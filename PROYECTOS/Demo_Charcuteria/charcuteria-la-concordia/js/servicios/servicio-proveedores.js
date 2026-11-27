/**
 * Servicio de Proveedores.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Servicios = App.Servicios || {};

  function listarProveedores() {
    return App.Datos.Almacen.cargarEstado().proveedores;
  }

  function obtenerProveedorPorId(id) {
    return listarProveedores().find((p) => p.id === id) || null;
  }

  function guardarProveedor(datos, idEditar = null) {
    const estado = App.Datos.Almacen.cargarEstado();
    if (idEditar) {
      const idx = estado.proveedores.findIndex((p) => p.id === idEditar);
      if (idx === -1) return null;
      estado.proveedores[idx] = { ...estado.proveedores[idx], ...datos };
      App.Datos.Almacen.guardarEstado(estado);
      return estado.proveedores[idx];
    }

    const nuevo = {
      id: App.Datos.Almacen.generarId('prov'),
      nombreComercial: datos.nombreComercial,
      nit: datos.nit,
      contacto: datos.contacto,
      telefono: datos.telefono,
      correo: datos.correo || '',
      direccion: datos.direccion || '',
      estado: datos.estado || 'Activo'
    };
    estado.proveedores.push(nuevo);
    App.Datos.Almacen.guardarEstado(estado);
    return nuevo;
  }

  App.Servicios.Proveedores = {
    listarProveedores,
    obtenerProveedorPorId,
    guardarProveedor
  };
})(window);
