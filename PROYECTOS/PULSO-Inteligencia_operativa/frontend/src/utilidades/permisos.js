/**
 * Qué roles ven cada sección en la INTERFAZ.
 * ⚠ Esto es solo comodidad (ocultar lo que no se puede usar). La seguridad real
 * está en el backend, que rechaza con 403 cualquier acción no permitida.
 */
export const TODOS = ['ADMIN', 'MANAGER', 'CASHIER'];
export const GESTION = ['ADMIN', 'MANAGER'];
export const SOLO_ADMIN = ['ADMIN'];

export function paginaInicialDelRol(rol) {
  return GESTION.includes(rol) ? '/app' : '/app/pos';
}
