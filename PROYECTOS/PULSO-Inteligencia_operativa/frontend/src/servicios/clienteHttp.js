import axios from 'axios';

/**
 * Cliente HTTP único de la aplicación.
 *
 * Estrategia de tokens (ver README, sección Seguridad):
 *  - El access token (JWT, 15 min) vive SOLO en esta variable de memoria. No se guarda en localStorage:
 *    así un ataque XSS no puede robarlo del almacenamiento del navegador.
 *  - El refresh token viaja en una cookie HttpOnly (JavaScript no puede leerla).
 *  - Al recargar la página la memoria se pierde, y se recupera un access token nuevo con el refresh.
 */
let tokenAcceso = null;
let alPerderSesion = () => {};

export function guardarTokenAcceso(token) {
  tokenAcceso = token;
}

export function registrarAlPerderSesion(funcion) {
  alPerderSesion = funcion;
}

export const clienteHttp = axios.create({
  baseURL: '/api/v1',
  withCredentials: true,
  timeout: 20000,
});

clienteHttp.interceptors.request.use((configuracion) => {
  if (tokenAcceso) {
    configuracion.headers.Authorization = `Bearer ${tokenAcceso}`;
  }
  return configuracion;
});

/**
 * Renovación "de vuelo único": si varias peticiones fallan a la vez, solo se hace UN refresh.
 * Es obligatorio porque el refresh token rota: enviar dos refresh con el mismo token
 * se interpretaría como robo y cerraría todas las sesiones.
 */
let renovacionEnCurso = null;

export function renovarSesion() {
  if (!renovacionEnCurso) {
    renovacionEnCurso = axios
      .post('/api/v1/auth/refresh', null, { withCredentials: true })
      .then((respuesta) => {
        tokenAcceso = respuesta.data.accessToken;
        return respuesta.data;
      })
      .finally(() => {
        renovacionEnCurso = null;
      });
  }
  return renovacionEnCurso;
}

const RUTAS_DE_AUTENTICACION = ['/auth/login', '/auth/refresh', '/auth/register-business', '/auth/logout'];

clienteHttp.interceptors.response.use(
  (respuesta) => respuesta,
  async (error) => {
    const original = error.config;
    const esDeAutenticacion = RUTAS_DE_AUTENTICACION.some((ruta) => original?.url?.includes(ruta));
    if (error.response?.status === 401 && original && !original._reintentada && !esDeAutenticacion) {
      original._reintentada = true;
      try {
        await renovarSesion();
        return clienteHttp(original);
      } catch {
        tokenAcceso = null;
        alPerderSesion();
      }
    }
    return Promise.reject(error);
  },
);

/** Extrae un mensaje legible de cualquier error del backend (formato ProblemDetail). */
export function mensajeDeError(error) {
  const datos = error?.response?.data;
  if (datos?.errors) {
    return Object.values(datos.errors).join('. ');
  }
  if (datos?.detail) {
    return datos.detail;
  }
  if (error?.code === 'ERR_NETWORK' || !error?.response) {
    return 'No se pudo conectar con el servidor. Revisa tu conexión.';
  }
  return 'Ocurrió un error inesperado';
}
