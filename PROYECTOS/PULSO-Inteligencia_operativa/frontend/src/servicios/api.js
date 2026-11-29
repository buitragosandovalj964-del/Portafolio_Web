import { clienteHttp } from './clienteHttp.js';

/**
 * Funciones de acceso a la API, agrupadas por módulo.
 * Las páginas nunca llaman a axios directamente: siempre pasan por aquí.
 */
const datos = (promesa) => promesa.then((respuesta) => respuesta.data);

export const apiAutenticacion = {
  iniciarSesion: (cuerpo) => datos(clienteHttp.post('/auth/login', cuerpo)),
  registrarNegocio: (cuerpo) => datos(clienteHttp.post('/auth/register-business', cuerpo)),
  cerrarSesion: () => clienteHttp.post('/auth/logout'),
};

export const apiUsuarios = {
  listar: () => datos(clienteHttp.get('/users')),
  crear: (cuerpo) => datos(clienteHttp.post('/users', cuerpo)),
  actualizar: (id, cuerpo) => datos(clienteHttp.put(`/users/${id}`, cuerpo)),
  restablecerContrasena: (id, nuevaContrasena) =>
    clienteHttp.put(`/users/${id}/password`, { newPassword: nuevaContrasena }),
  actualizarPerfil: (cuerpo) => datos(clienteHttp.patch('/users/me', cuerpo)),
  cambiarContrasena: (cuerpo) => clienteHttp.put('/users/me/password', cuerpo),
};

export const apiNegocio = {
  obtener: () => datos(clienteHttp.get('/business')),
  actualizar: (cuerpo) => datos(clienteHttp.put('/business', cuerpo)),
};

export const apiCategorias = {
  listar: () => datos(clienteHttp.get('/categories')),
  crear: (cuerpo) => datos(clienteHttp.post('/categories', cuerpo)),
  actualizar: (id, cuerpo) => datos(clienteHttp.put(`/categories/${id}`, cuerpo)),
  eliminar: (id) => clienteHttp.delete(`/categories/${id}`),
};

export const apiProductos = {
  buscar: (parametros) => datos(clienteHttp.get('/products', { params: parametros })),
  obtener: (id) => datos(clienteHttp.get(`/products/${id}`)),
  crear: (cuerpo) => datos(clienteHttp.post('/products', cuerpo)),
  actualizar: (id, cuerpo) => datos(clienteHttp.put(`/products/${id}`, cuerpo)),
  activar: (id) => datos(clienteHttp.patch(`/products/${id}/activate`)),
  desactivar: (id) => datos(clienteHttp.patch(`/products/${id}/deactivate`)),
};

export const apiInventario = {
  movimientos: (parametros) => datos(clienteHttp.get('/inventory/movements', { params: parametros })),
  registrar: (cuerpo) => datos(clienteHttp.post('/inventory/movements', cuerpo)),
};

export const apiVentas = {
  crear: (cuerpo) => datos(clienteHttp.post('/sales', cuerpo)),
  listar: (parametros) => datos(clienteHttp.get('/sales', { params: parametros })),
  obtener: (id) => datos(clienteHttp.get(`/sales/${id}`)),
  anular: (id, motivo) => datos(clienteHttp.post(`/sales/${id}/cancel`, { reason: motivo })),
};

export const apiClientes = {
  buscar: (parametros) => datos(clienteHttp.get('/customers', { params: parametros })),
  crear: (cuerpo) => datos(clienteHttp.post('/customers', cuerpo)),
  actualizar: (id, cuerpo) => datos(clienteHttp.put(`/customers/${id}`, cuerpo)),
  historial: (id, parametros) => datos(clienteHttp.get(`/customers/${id}/sales`, { params: parametros })),
  activar: (id) => datos(clienteHttp.patch(`/customers/${id}/activate`)),
  desactivar: (id) => datos(clienteHttp.patch(`/customers/${id}/deactivate`)),
};

export const apiProveedores = {
  buscar: (parametros) => datos(clienteHttp.get('/suppliers', { params: parametros })),
  crear: (cuerpo) => datos(clienteHttp.post('/suppliers', cuerpo)),
  actualizar: (id, cuerpo) => datos(clienteHttp.put(`/suppliers/${id}`, cuerpo)),
  abastecimientos: (id, parametros) => datos(clienteHttp.get(`/suppliers/${id}/supplies`, { params: parametros })),
  activar: (id) => datos(clienteHttp.patch(`/suppliers/${id}/activate`)),
  desactivar: (id) => datos(clienteHttp.patch(`/suppliers/${id}/deactivate`)),
};

export const apiGastos = {
  buscar: (parametros) => datos(clienteHttp.get('/expenses', { params: parametros })),
  proximos: (dias = 7) => datos(clienteHttp.get('/expenses/upcoming', { params: { days: dias } })),
  crear: (cuerpo) => datos(clienteHttp.post('/expenses', cuerpo)),
  actualizar: (id, cuerpo) => datos(clienteHttp.put(`/expenses/${id}`, cuerpo)),
  pagar: (id) => datos(clienteHttp.post(`/expenses/${id}/pay`)),
  eliminar: (id) => clienteHttp.delete(`/expenses/${id}`),
};

export const apiDashboard = {
  consultar: (desde, hasta) => datos(clienteHttp.get('/dashboard', { params: { from: desde, to: hasta } })),
};

export const apiReportes = {
  tendencia: (parametros) => datos(clienteHttp.get('/reports/sales-trend', { params: parametros })),
  porProducto: (parametros) => datos(clienteHttp.get('/reports/sales-by-product', { params: parametros })),
  porCategoria: (parametros) => datos(clienteHttp.get('/reports/sales-by-category', { params: parametros })),
  metodosDePago: (parametros) => datos(clienteHttp.get('/reports/payment-methods', { params: parametros })),
  gastosPorCategoria: (parametros) => datos(clienteHttp.get('/reports/expenses-by-category', { params: parametros })),
  bajoRendimiento: (parametros) => datos(clienteHttp.get('/reports/low-performers', { params: parametros })),
  /** Descarga un CSV autenticado (el token va en el header, por eso no es un simple <a href>). */
  descargarCsv: async (ruta, parametros, nombreArchivo) => {
    const respuesta = await clienteHttp.get(ruta, { params: parametros, responseType: 'blob' });
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(respuesta.data);
    enlace.download = nombreArchivo;
    enlace.click();
    URL.revokeObjectURL(enlace.href);
  },
};

export const apiAsistente = {
  preguntar: (pregunta) => datos(clienteHttp.post('/assistant/ask', { question: pregunta })),
};
