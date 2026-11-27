/**
 * Capa de persistencia local (localStorage).
 * Diseñada como repositorio único para facilitar su futura sustitución
 * por peticiones HTTP (fetch / Axios) hacia una API REST en Spring Boot + MySQL.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Datos = App.Datos || {};

  const CLAVE_STORAGE = 'charcuteria_la_concordia_erp_v1';
  let estadoMemoria = null;

  function cargarEstado() {
    if (estadoMemoria) return estadoMemoria;
    try {
      const guardado = global.localStorage.getItem(CLAVE_STORAGE);
      if (guardado) {
        estadoMemoria = JSON.parse(guardado);
        return estadoMemoria;
      }
    } catch (err) {
      console.warn('No se pudo leer localStorage, se cargarán datos iniciales.', err);
    }
    estadoMemoria = App.Datos.obtenerDatosIniciales();
    guardarEstado(estadoMemoria);
    return estadoMemoria;
  }

  function guardarEstado(nuevoEstado) {
    estadoMemoria = nuevoEstado || estadoMemoria;
    try {
      global.localStorage.setItem(CLAVE_STORAGE, JSON.stringify(estadoMemoria));
    } catch (err) {
      console.warn('No se pudo guardar en localStorage.', err);
    }
  }

  function restablecerDemostracion() {
    estadoMemoria = App.Datos.obtenerDatosIniciales();
    guardarEstado(estadoMemoria);
    return estadoMemoria;
  }

  function generarId(prefijo = 'reg') {
    return `${prefijo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function siguienteConsecutivo(lista, prefijo) {
    const numeros = (lista || []).map((item) => {
      const partes = String(item.numero || '').split('-');
      const n = parseInt(partes[partes.length - 1], 10);
      return isNaN(n) ? 0 : n;
    });
    const max = numeros.length ? Math.max(...numeros) : 0;
    return `${prefijo}-${String(max + 1).padStart(3, '0')}`;
  }

  App.Datos.Almacen = {
    cargarEstado,
    guardarEstado,
    restablecerDemostracion,
    generarId,
    siguienteConsecutivo
  };
})(window);
