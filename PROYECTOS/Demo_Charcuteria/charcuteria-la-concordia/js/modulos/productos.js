/**
 * Módulo 4A: Catálogo de Productos.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Modulos = App.Modulos || {};

  const CATEGORIAS = ['Carnes Frías', 'Quesos', 'Embutidos', 'Ahumados', 'Otros'];
  const UNIDADES = ['Kilogramos', 'Gramos', 'Unidades', 'Paquetes', 'Cajas'];
  let filtroTexto = '';
  let filtroCategoria = '';

  function renderizar(contenedor) {
    const { icono, escaparHtml, refrescarIconos } = App.Utilidades.DOM;
    const { formatearMoneda, formatearFecha } = App.Utilidades.Formato;

    const proveedores = App.Servicios.Proveedores.listarProveedores();
    const productos = App.Servicios.Inventario.listarProductos().filter((p) => {
      const q = filtroTexto.toLowerCase();
      const okTxt = !q || p.nombre.toLowerCase().includes(q) || p.codigo.toLowerCase().includes(q);
      const okCat = !filtroCategoria || p.categoria === filtroCategoria;
      return okTxt && okCat;
    });

    contenedor.innerHTML = `
      <div class="cabecera-modulo">
        <div class="cabecera-modulo-info">
          <h2>Catálogo de Productos</h2>
          <p>Administra precios de compra, precios de venta, unidades de medida, lotes y stock mínimo.</p>
        </div>
        <div class="acciones-modulo">
          <button type="button" class="btn btn-primario" id="btn-nuevo-producto">
            ${icono('plus-circle')} Agregar producto
          </button>
        </div>
      </div>

      <div class="tarjeta">
        <div class="barra-filtros">
          <div class="campo-busqueda">
            ${icono('search')}
            <input type="text" id="prod-filtro-texto" placeholder="Buscar por código o nombre..." value="${escaparHtml(filtroTexto)}">
          </div>
          <select id="prod-filtro-cat" class="filtro-select">
            <option value="">Todas las categorías</option>
            ${CATEGORIAS.map((c) => `<option value="${c}" ${filtroCategoria === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>

        <div class="tabla-contenedor">
          <table class="tabla-datos">
            <thead>
              <tr>
                <th>Código</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Unidad</th>
                <th class="texto-derecha">P. Compra</th>
                <th class="texto-derecha">P. Venta</th>
                <th>Lote / Vence</th>
                <th>Stock</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody id="tabla-productos-cuerpo"></tbody>
          </table>
        </div>
      </div>
    `;

    const tbody = contenedor.querySelector('#tabla-productos-cuerpo');
    if (productos.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9"><div class="estado-vacio">${icono('package')}<p>No se encontraron productos.</p></div></td></tr>`;
    } else {
      tbody.innerHTML = productos
        .map((p) => {
          const prov = proveedores.find((pr) => pr.id === p.proveedorId);
          const bajo = Number(p.existencias) <= Number(p.stockMinimo);
          return `
            <tr>
              <td class="fuente-mono negrita">${escaparHtml(p.codigo)}</td>
              <td>
                <div class="negrita">${escaparHtml(p.nombre)}</div>
                <div class="texto-tenue" style="font-size:0.75rem">${escaparHtml(prov ? prov.nombreComercial : 'Sin proveedor')}</div>
              </td>
              <td><span class="etiqueta etiqueta-neutro">${escaparHtml(p.categoria)}</span></td>
              <td>${escaparHtml(p.unidadMedida)}</td>
              <td class="texto-derecha">${formatearMoneda(p.precioCompra)}</td>
              <td class="texto-derecha negrita">${formatearMoneda(p.precioVenta)}</td>
              <td>
                <span class="lote-pill">${escaparHtml(p.lote)}</span>
                <div class="texto-tenue" style="font-size:0.72rem; margin-top:2px;">${formatearFecha(p.fechaVencimiento)}</div>
              </td>
              <td>
                <span class="etiqueta ${bajo ? 'etiqueta-peligro' : 'etiqueta-exito'}">${p.existencias}</span>
              </td>
              <td>
                <button type="button" class="btn-icono btn-editar-producto" data-id="${p.id}" title="Editar producto">${icono('pencil')}</button>
              </td>
            </tr>
          `;
        })
        .join('');
    }

    contenedor.querySelector('#btn-nuevo-producto').addEventListener('click', () => abrirFormularioProducto());
    contenedor.querySelector('#prod-filtro-texto').addEventListener('input', (e) => {
      filtroTexto = e.target.value;
      renderizar(contenedor);
    });
    contenedor.querySelector('#prod-filtro-cat').addEventListener('change', (e) => {
      filtroCategoria = e.target.value;
      renderizar(contenedor);
    });
    contenedor.querySelectorAll('.btn-editar-producto').forEach((b) =>
      b.addEventListener('click', () => abrirFormularioProducto(b.dataset.id))
    );

    refrescarIconos();
  }

  function abrirFormularioProducto(productoId = null) {
    const { escaparHtml } = App.Utilidades.DOM;
    const { fechaISO } = App.Utilidades.Formato;
    const proveedores = App.Servicios.Proveedores.listarProveedores();
    const p = productoId ? App.Servicios.Inventario.obtenerProductoPorId(productoId) : null;

    const div = document.createElement('div');
    div.innerHTML = `
      <div class="formulario-grid">
        <div class="campo-formulario">
          <label>Código <span class="obligatorio">*</span></label>
          <input type="text" id="prod-codigo" value="${p ? escaparHtml(p.codigo) : ''}" placeholder="Ej: CHR-009">
        </div>
        <div class="campo-formulario">
          <label>Nombre del producto <span class="obligatorio">*</span></label>
          <input type="text" id="prod-nombre" value="${p ? escaparHtml(p.nombre) : ''}" placeholder="Ej: Queso Campesino">
        </div>
        <div class="campo-formulario">
          <label>Categoría</label>
          <select id="prod-categoria">
            ${CATEGORIAS.map((c) => `<option value="${c}" ${p && p.categoria === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="campo-formulario">
          <label>Unidad de medida</label>
          <select id="prod-unidad">
            ${UNIDADES.map((u) => `<option value="${u}" ${p && p.unidadMedida === u ? 'selected' : ''}>${u}</option>`).join('')}
          </select>
        </div>
        <div class="campo-formulario">
          <label>Precio de compra (COP)</label>
          <input type="number" id="prod-pcompra" min="0" step="100" value="${p ? p.precioCompra : 0}">
        </div>
        <div class="campo-formulario">
          <label>Precio de venta (COP) <span class="obligatorio">*</span></label>
          <input type="number" id="prod-pventa" min="0" step="100" value="${p ? p.precioVenta : 0}">
        </div>
        <div class="campo-formulario">
          <label>Existencias actuales</label>
          <input type="number" id="prod-existencias" min="0" step="0.5" value="${p ? p.existencias : 0}" ${p ? 'disabled' : ''}>
          ${p ? '<span class="campo-ayuda">Las existencias de productos creados se ajustan desde Inventario.</span>' : ''}
        </div>
        <div class="campo-formulario">
          <label>Stock mínimo de alerta</label>
          <input type="number" id="prod-minimo" min="0" step="1" value="${p ? p.stockMinimo : 10}">
        </div>
        <div class="campo-formulario">
          <label>Proveedor principal</label>
          <select id="prod-proveedor">
            <option value="">Sin proveedor asignado</option>
            ${proveedores.map((pr) => `<option value="${pr.id}" ${p && p.proveedorId === pr.id ? 'selected' : ''}>${escaparHtml(pr.nombreComercial)}</option>`).join('')}
          </select>
        </div>
        <div class="campo-formulario">
          <label>Lote actual (Demostrativo)</label>
          <input type="text" id="prod-lote" value="${p ? escaparHtml(p.lote) : 'L-2611-N'}">
        </div>
        <div class="campo-formulario">
          <label>Fecha de vencimiento</label>
          <input type="date" id="prod-vence" value="${p ? p.fechaVencimiento : fechaISO(30)}">
        </div>
        <div class="campo-formulario ancho-completo">
          <label>Descripción</label>
          <textarea id="prod-desc">${p ? escaparHtml(p.descripcion) : ''}</textarea>
        </div>
      </div>
    `;

    App.Utilidades.Modales.abrirModal({
      titulo: p ? `Editar ${p.nombre}` : 'Agregar Nuevo Producto',
      contenido: div,
      tamano: 'grande',
      botones: [
        { texto: 'Cancelar', clase: 'btn btn-contorno', alHacerClic: App.Utilidades.Modales.cerrarModal },
        {
          texto: 'Guardar producto',
          clase: 'btn btn-primario',
          alHacerClic: () => {
            const nombre = div.querySelector('#prod-nombre').value.trim();
            const precioVenta = Number(div.querySelector('#prod-pventa').value);
            if (!App.Utilidades.Validaciones.esTextoValido(nombre)) {
              App.Utilidades.Notificaciones.error('El nombre del producto es obligatorio.');
              return;
            }
            if (!App.Utilidades.Validaciones.esNumeroPositivo(precioVenta)) {
              App.Utilidades.Notificaciones.error('El precio de venta debe ser mayor a cero.');
              return;
            }

            const datos = {
              codigo: div.querySelector('#prod-codigo').value.trim(),
              nombre,
              categoria: div.querySelector('#prod-categoria').value,
              unidadMedida: div.querySelector('#prod-unidad').value,
              precioCompra: Number(div.querySelector('#prod-pcompra').value) || 0,
              precioVenta,
              stockMinimo: Number(div.querySelector('#prod-minimo').value) || 0,
              proveedorId: div.querySelector('#prod-proveedor').value,
              lote: div.querySelector('#prod-lote').value.trim(),
              fechaVencimiento: div.querySelector('#prod-vence').value,
              descripcion: div.querySelector('#prod-desc').value.trim()
            };
            if (!p) {
              datos.existencias = Number(div.querySelector('#prod-existencias').value) || 0;
            }

            App.Servicios.Inventario.guardarProducto(datos, p ? p.id : null);
            App.Utilidades.Modales.cerrarModal();
            App.Utilidades.Notificaciones.exito('Producto guardado en el catálogo.');
            App.Navegacion.recargarVistaActual();
          }
        }
      ]
    });
  }

  App.Modulos.Productos = { renderizar };
})(window);
