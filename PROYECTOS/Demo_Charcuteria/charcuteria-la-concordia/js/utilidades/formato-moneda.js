/**
 * Utilidades de formato monetario (COP), fechas y números.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Utilidades = App.Utilidades || {};

  /**
   * Formatea un valor numérico en pesos colombianos: "$ 150.000 COP"
   * @param {number} valor
   * @returns {string}
   */
  function formatearMoneda(valor) {
    const numero = Number(valor) || 0;
    const negativo = numero < 0;
    const absoluto = Math.round(Math.abs(numero));
    const formateado = absoluto.toLocaleString('es-CO');
    return (negativo ? '- ' : '') + '$ ' + formateado + ' COP';
  }

  /**
   * Formatea un número compacto para ejes de gráficas.
   * @param {number} valor
   * @returns {string}
   */
  function formatearMonedaCorta(valor) {
    const n = Number(valor) || 0;
    if (n >= 1000000) return '$ ' + (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return '$ ' + Math.round(n / 1000) + 'k';
    return '$ ' + n;
  }

  /**
   * Retorna la fecha actual en formato YYYY-MM-DD (zona local).
   * @param {number} diasDesplazamiento
   * @returns {string}
   */
  function fechaISO(diasDesplazamiento = 0) {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + diasDesplazamiento);
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }

  /**
   * Retorna fecha y hora actual legible.
   * @returns {string}
   */
  function fechaHoraActualISO() {
    const ahora = new Date();
    const fecha = fechaISO(0);
    const hora = String(ahora.getHours()).padStart(2, '0');
    const min = String(ahora.getMinutes()).padStart(2, '0');
    return `${fecha} ${hora}:${min}`;
  }

  /**
   * Formatea una fecha YYYY-MM-DD a formato legible en español.
   * @param {string} fechaStr
   * @returns {string}
   */
  function formatearFecha(fechaStr) {
    if (!fechaStr) return '—';
    const soloFecha = String(fechaStr).slice(0, 10);
    const partes = soloFecha.split('-');
    if (partes.length !== 3) return fechaStr;
    const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const anio = partes[0];
    const mesIdx = parseInt(partes[1], 10) - 1;
    const dia = parseInt(partes[2], 10);
    if (mesIdx < 0 || mesIdx > 11 || isNaN(dia)) return fechaStr;
    return `${dia} ${meses[mesIdx]} ${anio}`;
  }

  /**
   * Formatea la fecha larga del día para la barra superior.
   * @returns {string}
   */
  function fechaLargaHoy() {
    const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const texto = new Date().toLocaleDateString('es-CO', opciones);
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  App.Utilidades.Formato = {
    formatearMoneda,
    formatearMonedaCorta,
    fechaISO,
    fechaHoraActualISO,
    formatearFecha,
    fechaLargaHoy
  };
})(window);
