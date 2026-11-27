/**
 * Componente reutilizable para agregar múltiples productos en formularios
 * de Pedidos, Ventas y Compras, evitando duplicación de código.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Utilidades = App.Utilidades || {};

  function crearEditorItems({ contenedor, itemsIniciales = [], modo = 'venta', alCambiar }) {
    const productos = App.Servicios.Inventario.listarProductos();
    const { formatearMoneda } = App.Utilidades.Formato;
    const { escaparHtml } = App.Utilidades.DOM;

    let filas = itemsIniciales.length
      ? itemsIniciales.map((i) => ({ ...i }))
      : [{ productoId: productos[0]?.id || '', cantidad: 1, valorUnitario: obtenerPrecioDefecto(productos[0], modo) }];

    function obtenerPrecioDefecto(prod, m) {
      if (!prod) return 0;
      return m === 'compra' ? Number(prod.precioCompra) : Number(prod.precioVenta);
    }

    function calcularYNotificar() {
      const itemsProcesados = filas
        .filter((f) => f.productoId)
        .map((f) => {
          const prod = productos.find((p) => p.id === f.productoId);
          const cant = Number(f.cantidad) || 0;
          const val = Number(f.valorUnitario) || 0;
          const sub = Math.round(cant * val);
          return {
            productoId: f.productoId,
            nombreProducto: prod ? prod.nombre : '',
            unidadMedida: prod ? prod.unidadMedida : 'Unidades',
            cantidad: cant,
            precioUnitario: val,
            costoUnitario: val,
            subtotal: sub
          };
        });
      const total = itemsProcesados.reduce((acc, i) => acc + i.subtotal, 0);
      if (typeof alCambiar === 'function') {
        alCambiar(itemsProcesados, total);
      }
    }

    function renderizar() {
      const etiquetaValor = modo === 'compra' ? 'Costo unit.' : 'Precio unit.';
      contenedor.innerHTML = `
        <div class="bloque-items-formulario">
          <div class="bloque-items-cabecera">
            <span>Productos del documento</span>
            <button type="button" class="btn btn-sm btn-secundario" id="btn-agregar-fila-item">
              <i data-lucide="plus"></i> Agregar producto
            </button>
          </div>
          <div class="lista-items-formulario" id="lista-filas-items"></div>
        </div>
      `;

      const listaEl = contenedor.querySelector('#lista-filas-items');

      filas.forEach((fila, idx) => {
        const sub = Math.round((Number(fila.cantidad) || 0) * (Number(fila.valorUnitario) || 0));
        const filaDiv = document.createElement('div');
        filaDiv.className = 'fila-item-formulario';

        const opcionesProd = productos.map((p) => {
          const sel = p.id === fila.productoId ? 'selected' : '';
          return `<option value="${escaparHtml(p.id)}" ${sel}>${escaparHtml(p.nombre)} (${escaparHtml(p.unidadMedida)})</option>`;
        }).join('');

        filaDiv.innerHTML = `
          <select class="sel-item-prod" aria-label="Producto">
            <option value="">Seleccione producto...</option>
            ${opcionesProd}
          </select>
          <input type="number" class="inp-item-cant" min="0.1" step="0.5" value="${fila.cantidad}" placeholder="Cant." title="Cantidad">
          <input type="number" class="inp-item-val" min="0" step="100" value="${fila.valorUnitario}" placeholder="${etiquetaValor}" title="${etiquetaValor}">
          <div class="subtotal-item-texto">${formatearMoneda(sub)}</div>
          <button type="button" class="btn-icono btn-quitar-item" title="Quitar fila" ${filas.length === 1 ? 'disabled' : ''}>
            <i data-lucide="trash-2"></i>
          </button>
        `;

        const selProd = filaDiv.querySelector('.sel-item-prod');
        const inpCant = filaDiv.querySelector('.inp-item-cant');
        const inpVal = filaDiv.querySelector('.inp-item-val');
        const subEl = filaDiv.querySelector('.subtotal-item-texto');
        const btnQuitar = filaDiv.querySelector('.btn-quitar-item');

        selProd.addEventListener('change', () => {
          fila.productoId = selProd.value;
          const prod = productos.find((p) => p.id === fila.productoId);
          fila.valorUnitario = obtenerPrecioDefecto(prod, modo);
          inpVal.value = fila.valorUnitario;
          subEl.textContent = formatearMoneda((Number(fila.cantidad) || 0) * fila.valorUnitario);
          calcularYNotificar();
        });

        inpCant.addEventListener('input', () => {
          fila.cantidad = inpCant.value;
          subEl.textContent = formatearMoneda((Number(fila.cantidad) || 0) * (Number(fila.valorUnitario) || 0));
          calcularYNotificar();
        });

        inpVal.addEventListener('input', () => {
          fila.valorUnitario = inpVal.value;
          subEl.textContent = formatearMoneda((Number(fila.cantidad) || 0) * (Number(fila.valorUnitario) || 0));
          calcularYNotificar();
        });

        btnQuitar.addEventListener('click', () => {
          if (filas.length > 1) {
            filas.splice(idx, 1);
            renderizar();
            calcularYNotificar();
          }
        });

        listaEl.appendChild(filaDiv);
      });

      const btnAgregar = contenedor.querySelector('#btn-agregar-fila-item');
      btnAgregar.addEventListener('click', () => {
        const primerProd = productos[0];
        filas.push({
          productoId: primerProd ? primerProd.id : '',
          cantidad: 1,
          valorUnitario: obtenerPrecioDefecto(primerProd, modo)
        });
        renderizar();
        calcularYNotificar();
      });

      App.Utilidades.DOM.refrescarIconos();
    }

    renderizar();
    calcularYNotificar();

    return {
      obtenerItems: () =>
        filas
          .filter((f) => f.productoId)
          .map((f) => {
            const prod = productos.find((p) => p.id === f.productoId);
            const cant = Number(f.cantidad) || 0;
            const val = Number(f.valorUnitario) || 0;
            return {
              productoId: f.productoId,
              nombreProducto: prod ? prod.nombre : '',
              unidadMedida: prod ? prod.unidadMedida : 'Unidades',
              cantidad: cant,
              precioUnitario: val,
              costoUnitario: val,
              subtotal: Math.round(cant * val)
            };
          })
    };
  }

  App.Utilidades.ItemsFormulario = { crearEditorItems };
})(window);
