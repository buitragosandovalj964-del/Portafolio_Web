/**
 * Datos iniciales de demostración para LA CHARCUTERÍA LA CONCORDIA.
 * Precios expresados en Pesos Colombianos (COP).
 * Fechas calculadas dinámicamente respecto a la fecha actual para que
 * el Dashboard y las gráficas siempre muestren actividad reciente realista.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Datos = App.Datos || {};

  function obtenerDatosIniciales() {
    const { fechaISO } = App.Utilidades.Formato;

    const hoy = fechaISO(0);
    const ayer = fechaISO(-1);
    const hace2 = fechaISO(-2);
    const hace3 = fechaISO(-3);
    const hace4 = fechaISO(-4);
    const hace5 = fechaISO(-5);
    const hace6 = fechaISO(-6);
    const manana = fechaISO(1);
    const en7Dias = fechaISO(7);
    const en15Dias = fechaISO(15);

    const proveedores = [
      {
        id: 'prov-1',
        nombreComercial: 'Embutidos Antioquia S.A.S.',
        nit: '900.412.890-1',
        contacto: 'Carlos Andrés Mejía',
        telefono: '310 458 9210',
        correo: 'ventas@embutidosantioquia.com',
        direccion: 'Calle 45 # 28-14, Zona Industrial',
        estado: 'Activo'
      },
      {
        id: 'prov-2',
        nombreComercial: 'Lácteos del Valle Ltda.',
        nit: '890.305.112-4',
        contacto: 'Marta Lucía Ospina',
        telefono: '314 782 3301',
        correo: 'pedidos@lacteosdelvalle.com',
        direccion: 'Carrera 15 # 12-40, Bodega 3',
        estado: 'Activo'
      },
      {
        id: 'prov-3',
        nombreComercial: 'Frigorífico San Martín',
        nit: '901.118.450-7',
        contacto: 'Jorge Iván Restrepo',
        telefono: '320 611 4980',
        correo: 'comercial@frigosanmartin.co',
        direccion: 'Km 4 Vía Central, Parque Logístico',
        estado: 'Activo'
      }
    ];

    const productos = [
      {
        id: 'prod-1',
        codigo: 'CHR-001',
        nombre: 'Jamón Especial de Cerdo',
        categoria: 'Carnes Frías',
        descripcion: 'Jamón cocido prensado ideal para sándwiches y desayunos de restaurante.',
        unidadMedida: 'Kilogramos',
        precioCompra: 19500,
        precioVenta: 26000,
        existencias: 48,
        stockMinimo: 15,
        proveedorId: 'prov-1',
        lote: 'L-2611-A',
        fechaVencimiento: fechaISO(35)
      },
      {
        id: 'prod-2',
        codigo: 'CHR-002',
        nombre: 'Queso Mozzarella Bloque',
        categoria: 'Quesos',
        descripcion: 'Queso mozzarella hilado especial para pizzas, lasañas y gratinados.',
        unidadMedida: 'Kilogramos',
        precioCompra: 21000,
        precioVenta: 28500,
        existencias: 36,
        stockMinimo: 12,
        proveedorId: 'prov-2',
        lote: 'L-2611-Q1',
        fechaVencimiento: fechaISO(28)
      },
      {
        id: 'prod-3',
        codigo: 'CHR-003',
        nombre: 'Queso Doble Crema',
        categoria: 'Quesos',
        descripcion: 'Queso fresco doble crema de alta suavidad para cocina comercial.',
        unidadMedida: 'Kilogramos',
        precioCompra: 18000,
        precioVenta: 24500,
        existencias: 9,
        stockMinimo: 12,
        proveedorId: 'prov-2',
        lote: 'L-2611-Q2',
        fechaVencimiento: fechaISO(14)
      },
      {
        id: 'prod-4',
        codigo: 'CHR-004',
        nombre: 'Salchicha Tradicional x 20 Und',
        categoria: 'Embutidos',
        descripcion: 'Paquete institucional de 20 salchichas tipo perro caliente.',
        unidadMedida: 'Paquetes',
        precioCompra: 13500,
        precioVenta: 18500,
        existencias: 62,
        stockMinimo: 20,
        proveedorId: 'prov-1',
        lote: 'L-2611-S1',
        fechaVencimiento: fechaISO(40)
      },
      {
        id: 'prod-5',
        codigo: 'CHR-005',
        nombre: 'Chorizo Santarrosano',
        categoria: 'Embutidos',
        descripcion: 'Chorizo artesanal de cerdo condimentado, paquete por 10 unidades.',
        unidadMedida: 'Paquetes',
        precioCompra: 16000,
        precioVenta: 22000,
        existencias: 7,
        stockMinimo: 15,
        proveedorId: 'prov-3',
        lote: 'L-2611-C1',
        fechaVencimiento: fechaISO(22)
      },
      {
        id: 'prod-6',
        codigo: 'CHR-006',
        nombre: 'Tocineta Ahumada Tajada',
        categoria: 'Ahumados',
        descripcion: 'Tocineta ahumada en lonjas finas para hamburguesas y pastas.',
        unidadMedida: 'Kilogramos',
        precioCompra: 26000,
        precioVenta: 34500,
        existencias: 24,
        stockMinimo: 10,
        proveedorId: 'prov-3',
        lote: 'L-2611-T1',
        fechaVencimiento: fechaISO(30)
      },
      {
        id: 'prod-7',
        codigo: 'CHR-007',
        nombre: 'Salami Italiano Madurado',
        categoria: 'Carnes Frías',
        descripcion: 'Salami curado para tablas de quesos, pizzas y entradas.',
        unidadMedida: 'Kilogramos',
        precioCompra: 32000,
        precioVenta: 42000,
        existencias: 16,
        stockMinimo: 6,
        proveedorId: 'prov-1',
        lote: 'L-2611-M1',
        fechaVencimiento: fechaISO(60)
      },
      {
        id: 'prod-8',
        codigo: 'CHR-008',
        nombre: 'Mortadela Tradicional',
        categoria: 'Carnes Frías',
        descripcion: 'Mortadela económica de excelente rendimiento para desayunos.',
        unidadMedida: 'Kilogramos',
        precioCompra: 12000,
        precioVenta: 16800,
        existencias: 5,
        stockMinimo: 10,
        proveedorId: 'prov-1',
        lote: 'L-2611-MT',
        fechaVencimiento: fechaISO(19)
      }
    ];

    const clientes = [
      {
        id: 'cli-1',
        nombreComercial: 'Restaurante El Buen Sabor',
        identificacion: 'NIT 900.812.340-2',
        contacto: 'Pedro Nel Gómez',
        telefono: '311 245 8890',
        direccion: 'Calle 10 # 5-22, Centro',
        correo: 'compras@elbuensabor.com',
        estado: 'Activo'
      },
      {
        id: 'cli-2',
        nombreComercial: 'Restaurante La Concordia',
        identificacion: 'NIT 901.045.781-5',
        contacto: 'Sandra Milena Díaz',
        telefono: '315 678 1209',
        direccion: 'Carrera 8 # 14-08, Plaza Principal',
        correo: 'administracion@laconcordia.co',
        estado: 'Activo'
      },
      {
        id: 'cli-3',
        nombreComercial: 'Restaurante El Fogón',
        identificacion: 'CC 79.452.103',
        contacto: 'Luis Eduardo Ramírez',
        telefono: '318 902 4411',
        direccion: 'Avenida Las Palmas # 21-30',
        correo: 'elfogon.restaurante@gmail.com',
        estado: 'Activo'
      },
      {
        id: 'cli-4',
        nombreComercial: 'Restaurante Sabor Casero',
        identificacion: 'NIT 900.671.902-8',
        contacto: 'Claudia Patricia Rojas',
        telefono: '300 512 7764',
        direccion: 'Calle 22 # 9-45, Barrio Norte',
        correo: 'saborcasero@hotmail.com',
        estado: 'Activo'
      },
      {
        id: 'cli-5',
        nombreComercial: 'Restaurante La Esquina',
        identificacion: 'CC 52.884.319',
        contacto: 'Héctor Fabio Morales',
        telefono: '312 334 5598',
        direccion: 'Carrera 12 # 18-02, Esquina Sur',
        correo: 'laesquinacomidas@gmail.com',
        estado: 'Activo'
      }
    ];

    const pedidos = [
      {
        id: 'ped-1',
        numero: 'PED-001',
        clienteId: 'cli-1',
        fechaCreacion: hoy,
        fechaEntrega: hoy,
        items: [
          { productoId: 'prod-1', nombreProducto: 'Jamón Especial de Cerdo', unidadMedida: 'Kilogramos', cantidad: 6, precioUnitario: 26000, subtotal: 156000 },
          { productoId: 'prod-2', nombreProducto: 'Queso Mozzarella Bloque', unidadMedida: 'Kilogramos', cantidad: 5, precioUnitario: 28500, subtotal: 142500 }
        ],
        subtotal: 298500,
        descuento: 8500,
        total: 290000,
        observaciones: 'Entregar antes de las 10:00 a.m. en cocina trasera.',
        estado: 'Entregado',
        inventarioDescontado: true,
        ventaGeneradaId: 'ven-8'
      },
      {
        id: 'ped-2',
        numero: 'PED-002',
        clienteId: 'cli-3',
        fechaCreacion: hoy,
        fechaEntrega: hoy,
        items: [
          { productoId: 'prod-5', nombreProducto: 'Chorizo Santarrosano', unidadMedida: 'Paquetes', cantidad: 8, precioUnitario: 22000, subtotal: 176000 },
          { productoId: 'prod-6', nombreProducto: 'Tocineta Ahumada Tajada', unidadMedida: 'Kilogramos', cantidad: 3, precioUnitario: 34500, subtotal: 103500 }
        ],
        subtotal: 279500,
        descuento: 0,
        total: 279500,
        observaciones: 'Empacar chorizo en bolsas de 2 paquetes.',
        estado: 'Listo',
        inventarioDescontado: false,
        ventaGeneradaId: null
      },
      {
        id: 'ped-3',
        numero: 'PED-003',
        clienteId: 'cli-2',
        fechaCreacion: hoy,
        fechaEntrega: manana,
        items: [
          { productoId: 'prod-3', nombreProducto: 'Queso Doble Crema', unidadMedida: 'Kilogramos', cantidad: 4, precioUnitario: 24500, subtotal: 98000 },
          { productoId: 'prod-4', nombreProducto: 'Salchicha Tradicional x 20 Und', unidadMedida: 'Paquetes', cantidad: 6, precioUnitario: 18500, subtotal: 111000 }
        ],
        subtotal: 209000,
        descuento: 0,
        total: 209000,
        observaciones: 'Pedido programado para apertura de mañana.',
        estado: 'En preparación',
        inventarioDescontado: false,
        ventaGeneradaId: null
      },
      {
        id: 'ped-4',
        numero: 'PED-004',
        clienteId: 'cli-4',
        fechaCreacion: hoy,
        fechaEntrega: manana,
        items: [
          { productoId: 'prod-7', nombreProducto: 'Salami Italiano Madurado', unidadMedida: 'Kilogramos', cantidad: 2, precioUnitario: 42000, subtotal: 84000 },
          { productoId: 'prod-2', nombreProducto: 'Queso Mozzarella Bloque', unidadMedida: 'Kilogramos', cantidad: 4, precioUnitario: 28500, subtotal: 114000 }
        ],
        subtotal: 198000,
        descuento: 0,
        total: 198000,
        observaciones: 'Llamar al llegar a portería.',
        estado: 'Recibido',
        inventarioDescontado: false,
        ventaGeneradaId: null
      },
      {
        id: 'ped-5',
        numero: 'PED-005',
        clienteId: 'cli-5',
        fechaCreacion: ayer,
        fechaEntrega: ayer,
        items: [
          { productoId: 'prod-4', nombreProducto: 'Salchicha Tradicional x 20 Und', unidadMedida: 'Paquetes', cantidad: 10, precioUnitario: 18500, subtotal: 185000 }
        ],
        subtotal: 185000,
        descuento: 5000,
        total: 180000,
        observaciones: 'Entregado completo.',
        estado: 'Entregado',
        inventarioDescontado: true,
        ventaGeneradaId: 'ven-7'
      }
    ];

    const ventas = [
      {
        id: 'ven-1',
        numero: 'VEN-001',
        fecha: hace6,
        clienteId: 'cli-1',
        pedidoId: null,
        items: [
          { productoId: 'prod-1', nombreProducto: 'Jamón Especial de Cerdo', cantidad: 8, precioUnitario: 26000, subtotal: 208000 },
          { productoId: 'prod-2', nombreProducto: 'Queso Mozzarella Bloque', cantidad: 6, precioUnitario: 28500, subtotal: 171000 }
        ],
        subtotal: 379000,
        descuento: 0,
        total: 379000,
        metodoPago: 'Efectivo',
        empleado: 'Laura Martínez',
        observaciones: 'Pago contra entrega'
      },
      {
        id: 'ven-2',
        numero: 'VEN-002',
        fecha: hace5,
        clienteId: 'cli-2',
        pedidoId: null,
        items: [
          { productoId: 'prod-5', nombreProducto: 'Chorizo Santarrosano', cantidad: 12, precioUnitario: 22000, subtotal: 264000 },
          { productoId: 'prod-6', nombreProducto: 'Tocineta Ahumada Tajada', cantidad: 4, precioUnitario: 34500, subtotal: 138000 }
        ],
        subtotal: 402000,
        descuento: 12000,
        total: 390000,
        metodoPago: 'Transferencia',
        empleado: 'Laura Martínez',
        observaciones: 'Transferencia Bancolombia confirmada'
      },
      {
        id: 'ven-3',
        numero: 'VEN-003',
        fecha: hace4,
        clienteId: 'cli-3',
        pedidoId: null,
        items: [
          { productoId: 'prod-2', nombreProducto: 'Queso Mozzarella Bloque', cantidad: 10, precioUnitario: 28500, subtotal: 285000 },
          { productoId: 'prod-4', nombreProducto: 'Salchicha Tradicional x 20 Und', cantidad: 10, precioUnitario: 18500, subtotal: 185000 }
        ],
        subtotal: 470000,
        descuento: 0,
        total: 470000,
        metodoPago: 'Crédito',
        empleado: 'Andrés Gómez',
        observaciones: 'Crédito a 15 días autorizado'
      },
      {
        id: 'ven-4',
        numero: 'VEN-004',
        fecha: hace3,
        clienteId: 'cli-4',
        pedidoId: null,
        items: [
          { productoId: 'prod-1', nombreProducto: 'Jamón Especial de Cerdo', cantidad: 5, precioUnitario: 26000, subtotal: 130000 },
          { productoId: 'prod-3', nombreProducto: 'Queso Doble Crema', cantidad: 5, precioUnitario: 24500, subtotal: 122500 }
        ],
        subtotal: 252500,
        descuento: 2500,
        total: 250000,
        metodoPago: 'Efectivo',
        empleado: 'Laura Martínez',
        observaciones: 'Venta directa'
      },
      {
        id: 'ven-5',
        numero: 'VEN-005',
        fecha: hace2,
        clienteId: 'cli-1',
        pedidoId: null,
        items: [
          { productoId: 'prod-6', nombreProducto: 'Tocineta Ahumada Tajada', cantidad: 6, precioUnitario: 34500, subtotal: 207000 },
          { productoId: 'prod-7', nombreProducto: 'Salami Italiano Madurado', cantidad: 3, precioUnitario: 42000, subtotal: 126000 }
        ],
        subtotal: 333000,
        descuento: 0,
        total: 333000,
        metodoPago: 'Transferencia',
        empleado: 'Andrés Gómez',
        observaciones: 'Nequi empresarial'
      },
      {
        id: 'ven-6',
        numero: 'VEN-006',
        fecha: ayer,
        clienteId: 'cli-2',
        pedidoId: null,
        items: [
          { productoId: 'prod-2', nombreProducto: 'Queso Mozzarella Bloque', cantidad: 8, precioUnitario: 28500, subtotal: 228000 },
          { productoId: 'prod-8', nombreProducto: 'Mortadela Tradicional', cantidad: 6, precioUnitario: 16800, subtotal: 100800 }
        ],
        subtotal: 328800,
        descuento: 0,
        total: 328800,
        metodoPago: 'Crédito',
        empleado: 'Laura Martínez',
        observaciones: 'Factura semanal restaurante'
      },
      {
        id: 'ven-7',
        numero: 'VEN-007',
        fecha: ayer,
        clienteId: 'cli-5',
        pedidoId: 'ped-5',
        items: [
          { productoId: 'prod-4', nombreProducto: 'Salchicha Tradicional x 20 Und', cantidad: 10, precioUnitario: 18500, subtotal: 185000 }
        ],
        subtotal: 185000,
        descuento: 5000,
        total: 180000,
        metodoPago: 'Efectivo',
        empleado: 'Andrés Gómez',
        observaciones: 'Facturación de PED-005'
      },
      {
        id: 'ven-8',
        numero: 'VEN-008',
        fecha: hoy,
        clienteId: 'cli-1',
        pedidoId: 'ped-1',
        items: [
          { productoId: 'prod-1', nombreProducto: 'Jamón Especial de Cerdo', cantidad: 6, precioUnitario: 26000, subtotal: 156000 },
          { productoId: 'prod-2', nombreProducto: 'Queso Mozzarella Bloque', cantidad: 5, precioUnitario: 28500, subtotal: 142500 }
        ],
        subtotal: 298500,
        descuento: 8500,
        total: 290000,
        metodoPago: 'Efectivo',
        empleado: 'Laura Martínez',
        observaciones: 'Pago en efectivo de pedido PED-001'
      },
      {
        id: 'ven-9',
        numero: 'VEN-009',
        fecha: hoy,
        clienteId: null,
        pedidoId: null,
        items: [
          { productoId: 'prod-5', nombreProducto: 'Chorizo Santarrosano', cantidad: 3, precioUnitario: 22000, subtotal: 66000 },
          { productoId: 'prod-3', nombreProducto: 'Queso Doble Crema', cantidad: 2, precioUnitario: 24500, subtotal: 49000 }
        ],
        subtotal: 115000,
        descuento: 0,
        total: 115000,
        metodoPago: 'Transferencia',
        empleado: 'Laura Martínez',
        observaciones: 'Venta directa mostrador'
      }
    ];

    const compras = [
      {
        id: 'com-1',
        numero: 'COM-001',
        proveedorId: 'prov-1',
        fecha: hace3,
        items: [
          { productoId: 'prod-1', nombreProducto: 'Jamón Especial de Cerdo', cantidad: 30, costoUnitario: 19500, subtotal: 585000 },
          { productoId: 'prod-4', nombreProducto: 'Salchicha Tradicional x 20 Und', cantidad: 40, costoUnitario: 13500, subtotal: 540000 }
        ],
        total: 1125000,
        metodoPago: 'Transferencia',
        valorPagado: 625000,
        saldoPendiente: 500000,
        estado: 'Abono parcial'
      },
      {
        id: 'com-2',
        numero: 'COM-002',
        proveedorId: 'prov-2',
        fecha: ayer,
        items: [
          { productoId: 'prod-2', nombreProducto: 'Queso Mozzarella Bloque', cantidad: 25, costoUnitario: 21000, subtotal: 525000 }
        ],
        total: 525000,
        metodoPago: 'Crédito',
        valorPagado: 0,
        saldoPendiente: 525000,
        estado: 'Pendiente'
      }
    ];

    const cuentasPorCobrar = [
      {
        id: 'cxc-1',
        clienteId: 'cli-3',
        ventaId: 'ven-3',
        numeroVenta: 'VEN-003',
        valorTotal: 470000,
        valorAbonado: 150000,
        saldoPendiente: 320000,
        fechaEmision: hace4,
        fechaVencimiento: en7Dias,
        estado: 'Abono parcial',
        abonos: [
          { fecha: hace2, monto: 150000, metodoPago: 'Transferencia', observaciones: 'Primer abono parcial' }
        ]
      },
      {
        id: 'cxc-2',
        clienteId: 'cli-2',
        ventaId: 'ven-6',
        numeroVenta: 'VEN-006',
        valorTotal: 328800,
        valorAbonado: 0,
        saldoPendiente: 328800,
        fechaEmision: ayer,
        fechaVencimiento: en15Dias,
        estado: 'Pendiente',
        abonos: []
      }
    ];

    const cuentasPorPagar = [
      {
        id: 'cxp-1',
        proveedorId: 'prov-1',
        compraId: 'com-1',
        numeroCompra: 'COM-001',
        valorTotal: 1125000,
        valorPagado: 625000,
        saldoPendiente: 500000,
        fechaEmision: hace3,
        fechaVencimiento: en7Dias,
        estado: 'Abono parcial',
        abonos: [
          { fecha: hace3, monto: 625000, metodoPago: 'Transferencia', observaciones: 'Anticipo inicial de factura' }
        ]
      },
      {
        id: 'cxp-2',
        proveedorId: 'prov-2',
        compraId: 'com-2',
        numeroCompra: 'COM-002',
        valorTotal: 525000,
        valorPagado: 0,
        saldoPendiente: 525000,
        fechaEmision: ayer,
        fechaVencimiento: en15Dias,
        estado: 'Pendiente',
        abonos: []
      }
    ];

    const movimientosInventario = [
      {
        id: 'mov-1',
        fecha: `${hace3} 08:30`,
        productoId: 'prod-1',
        tipo: 'Entrada',
        motivo: 'Compra a proveedor COM-001',
        cantidad: 30,
        stockAnterior: 24,
        stockNuevo: 54,
        lote: 'L-2611-A',
        referencia: 'COM-001',
        usuario: 'Carlos Ruiz'
      },
      {
        id: 'mov-2',
        fecha: `${ayer} 14:15`,
        productoId: 'prod-4',
        tipo: 'Salida',
        motivo: 'Entrega de pedido PED-005',
        cantidad: 10,
        stockAnterior: 72,
        stockNuevo: 62,
        lote: 'L-2611-S1',
        referencia: 'PED-005',
        usuario: 'Andrés Gómez'
      },
      {
        id: 'mov-3',
        fecha: `${hoy} 09:40`,
        productoId: 'prod-1',
        tipo: 'Salida',
        motivo: 'Entrega de pedido PED-001',
        cantidad: 6,
        stockAnterior: 54,
        stockNuevo: 48,
        lote: 'L-2611-A',
        referencia: 'PED-001',
        usuario: 'Laura Martínez'
      }
    ];

    const cajaActual = {
      abierta: true,
      fechaApertura: `${hoy} 07:00`,
      responsableApertura: 'Laura Martínez',
      saldoInicial: 200000,
      movimientos: [
        {
          id: 'caj-1',
          fecha: `${hoy} 09:45`,
          tipo: 'Ingreso',
          categoria: 'Venta',
          metodoPago: 'Efectivo',
          monto: 290000,
          descripcion: 'Pago venta VEN-008 (PED-001)',
          referencia: 'VEN-008',
          responsable: 'Laura Martínez'
        },
        {
          id: 'caj-2',
          fecha: `${hoy} 10:30`,
          tipo: 'Ingreso',
          categoria: 'Venta',
          metodoPago: 'Transferencia',
          monto: 115000,
          descripcion: 'Pago venta mostrador VEN-009 (Transferencia)',
          referencia: 'VEN-009',
          responsable: 'Laura Martínez'
        },
        {
          id: 'caj-3',
          fecha: `${hoy} 11:15`,
          tipo: 'Gasto',
          categoria: 'Domicilios / Transporte',
          metodoPago: 'Efectivo',
          monto: 25000,
          descripcion: 'Pago combustible moto domicilios',
          referencia: 'GAS-001',
          responsable: 'Laura Martínez'
        },
        {
          id: 'caj-4',
          fecha: `${hoy} 12:10`,
          tipo: 'Egreso',
          categoria: 'Insumos de empaque',
          metodoPago: 'Efectivo',
          monto: 18000,
          descripcion: 'Compra bolsas térmicas y etiquetas',
          referencia: 'EGR-001',
          responsable: 'Laura Martínez'
        }
      ]
    };

    const historialCierresCaja = [
      {
        id: 'cie-1',
        fechaApertura: `${ayer} 07:00`,
        fechaCierre: `${ayer} 19:00`,
        saldoInicial: 180000,
        ingresosEfectivo: 180000,
        egresosEfectivo: 30000,
        dineroEsperado: 330000,
        dineroContado: 330000,
        diferencia: 0,
        transferenciasRecibidas: 0,
        observaciones: 'Cierre sin novedades.',
        responsable: 'Laura Martínez'
      }
    ];

    const usuarios = [
      { id: 'usr-1', nombre: 'Don Rodrigo Valencia', correo: 'admin@laconcordia.co', rol: 'Administrador', estado: 'Activo' },
      { id: 'usr-2', nombre: 'Laura Martínez', correo: 'caja@laconcordia.co', rol: 'Cajero', estado: 'Activo' },
      { id: 'usr-3', nombre: 'Andrés Gómez', correo: 'ventas@laconcordia.co', rol: 'Vendedor', estado: 'Activo' },
      { id: 'usr-4', nombre: 'Carlos Ruiz', correo: 'bodega@laconcordia.co', rol: 'Bodega', estado: 'Activo' },
      { id: 'usr-5', nombre: 'Diana Sofía Pérez', correo: 'contabilidad@laconcordia.co', rol: 'Contador', estado: 'Activo' }
    ];

    return {
      empresa: {
        nombre: 'LA CHARCUTERÍA LA CONCORDIA',
        nit: 'NIT 900.123.456-7',
        telefono: '(601) 456 7890 · 310 555 0199',
        direccion: 'Plaza de Mercado La Concordia, Local 14',
        ciudad: 'Colombia'
      },
      usuarioActivoId: 'usr-1',
      proveedores,
      productos,
      clientes,
      pedidos,
      ventas,
      compras,
      cuentasPorCobrar,
      cuentasPorPagar,
      movimientosInventario,
      cajaActual,
      historialCierresCaja,
      usuarios
    };
  }

  App.Datos.obtenerDatosIniciales = obtenerDatosIniciales;
})(window);
