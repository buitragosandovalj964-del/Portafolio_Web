/**
 * Utilidades de validación de formularios y datos comerciales.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Utilidades = App.Utilidades || {};

  function esTextoValido(texto, minLongitud = 2) {
    return typeof texto === 'string' && texto.trim().length >= minLongitud;
  }

  function esNumeroPositivo(valor, permitirCero = false) {
    const num = Number(valor);
    if (isNaN(num)) return false;
    return permitirCero ? num >= 0 : num > 0;
  }

  function esCorreoValido(correo) {
    if (!correo) return true; // Opcional cuando no es requerido
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(correo).trim());
  }

  function validarItems(items) {
    if (!Array.isArray(items) || items.length === 0) {
      return 'Debe agregar al menos un producto.';
    }
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.productoId) {
        return `Seleccione un producto en la fila ${i + 1}.`;
      }
      if (!esNumeroPositivo(item.cantidad)) {
        return `La cantidad debe ser mayor a cero en la fila ${i + 1}.`;
      }
      if (!esNumeroPositivo(item.precioUnitario ?? item.costoUnitario, true)) {
        return `El valor unitario no puede ser negativo en la fila ${i + 1}.`;
      }
    }
    return null;
  }

  App.Utilidades.Validaciones = {
    esTextoValido,
    esNumeroPositivo,
    esCorreoValido,
    validarItems
  };
})(window);
