/**
 * Servicio de Productos e Inventario.
 * Controla catálogo, existencias, lotes, vencimientos y movimientos de bodega.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Servicios = App.Servicios || {};

  function obtenerEstado() {
    return App.Datos.Almacen.cargarEstado();
  }

  function obtenerUsuarioActualNombre() {
    const estado = obtenerEstado();
    const usr = estado.usuarios.find((u) => u.id === estado.usuarioActivoId);
    return usr ? usr.nombre : 'Administrador';
  }

  function listarProductos() {
    return obtenerEstado().productos;
  }

  function obtenerProductoPorId(id) {
    return obtenerEstado().productos.find((p) => p.id === id) || null;
  }

  function guardarProducto(datos, idEditar = null) {
    const estado = obtenerEstado();
    const Almacen = App.Datos.Almacen;

    if (idEditar) {
      const idx = estado.productos.findIndex((p) => p.id === idEditar);
      if (idx === -1) return null;
      estado.productos[idx] = { ...estado.productos[idx], ...datos };
      Almacen.guardarEstado(estado);
      return estado.productos[idx];
    }

    const nuevo = {
      id: Almacen.generarId('prod'),
      codigo: datos.codigo || `CHR-${String(estado.productos.length + 1).padStart(3, '0')}`,
      nombre: datos.nombre,
      categoria: datos.categoria || 'Embutidos',
      descripcion: datos.descripcion || '',
      unidadMedida: datos.unidadMedida || 'Kilogramos',
      precioCompra: Number(datos.precioCompra) || 0,
      precioVenta: Number(datos.precioVenta) || 0,
      existencias: Number(datos.existencias) || 0,
      stockMinimo: Number(datos.stockMinimo) || 5,
      proveedorId: datos.proveedorId || '',
      lote: datos.lote || 'L-2611-N',
      fechaVencimiento: datos.fechaVencimiento || App.Utilidades.Formato.fechaISO(30)
    };
    estado.productos.push(nuevo);
    Almacen.guardarEstado(estado);
    return nuevo;
  }

  function registrarMovimiento({ productoId, tipo, cantidad, motivo, referencia = '', lote = '' }) {
    const estado = obtenerEstado();
    const producto = estado.productos.find((p) => p.id === productoId);
    if (!producto) throw new Error('Producto no encontrado.');

    const cant = Number(cantidad);
    if (isNaN(cant) || cant <= 0) throw new Error('La cantidad debe ser mayor a cero.');

    const stockAnterior = Number(producto.existencias) || 0;
    let stockNuevo = stockAnterior;

    if (tipo === 'Entrada') {
      stockNuevo = stockAnterior + cant;
    } else if (tipo === 'Salida') {
      stockNuevo = Math.max(0, stockAnterior - cant);
    } else if (tipo === 'Ajuste') {
      stockNuevo = cant;
    }

    producto.existencias = Number(stockNuevo.toFixed(2));
    if (lote) producto.lote = lote;

    const movimiento = {
      id: App.Datos.Almacen.generarId('mov'),
      fecha: App.Utilidades.Formato.fechaHoraActualISO(),
      productoId: producto.id,
      tipo,
      motivo: motivo || tipo,
      cantidad: cant,
      stockAnterior,
      stockNuevo: producto.existencias,
      lote: lote || producto.lote || '—',
      referencia,
      usuario: obtenerUsuarioActualNombre()
    };

    estado.movimientosInventario.unshift(movimiento);
    App.Datos.Almacen.guardarEstado(estado);
    return movimiento;
  }

  function registrarEntrada(productoId, cantidad, motivo, referencia = '', lote = '') {
    return registrarMovimiento({ productoId, tipo: 'Entrada', cantidad, motivo, referencia, lote });
  }

  function registrarSalida(productoId, cantidad, motivo, referencia = '') {
    return registrarMovimiento({ productoId, tipo: 'Salida', cantidad, motivo, referencia });
  }

  function ajustarInventario(productoId, nuevaExistencia, motivo) {
    const estado = obtenerEstado();
    const producto = estado.productos.find((p) => p.id === productoId);
    if (!producto) throw new Error('Producto no encontrado.');
    const cant = Number(nuevaExistencia);
    if (isNaN(cant) || cant < 0) throw new Error('La existencia ajustada no puede ser negativa.');

    const stockAnterior = Number(producto.existencias) || 0;
    producto.existencias = Number(cant.toFixed(2));

    const movimiento = {
      id: App.Datos.Almacen.generarId('mov'),
      fecha: App.Utilidades.Formato.fechaHoraActualISO(),
      productoId: producto.id,
      tipo: 'Ajuste',
      motivo: motivo || 'Ajuste manual de inventario',
      cantidad: Math.abs(cant - stockAnterior),
      stockAnterior,
      stockNuevo: producto.existencias,
      lote: producto.lote || '—',
      referencia: 'AJUSTE',
      usuario: obtenerUsuarioActualNombre()
    };

    estado.movimientosInventario.unshift(movimiento);
    App.Datos.Almacen.guardarEstado(estado);
    return movimiento;
  }

  function obtenerProductosStockBajo() {
    return listarProductos().filter((p) => Number(p.existencias) <= Number(p.stockMinimo));
  }

  function listarMovimientos() {
    return obtenerEstado().movimientosInventario;
  }

  App.Servicios.Inventario = {
    listarProductos,
    obtenerProductoPorId,
    guardarProducto,
    registrarEntrada,
    registrarSalida,
    ajustarInventario,
    obtenerProductosStockBajo,
    listarMovimientos
  };
})(window);
