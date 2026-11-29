import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { guardarTokenAcceso, registrarAlPerderSesion, renovarSesion } from '../servicios/clienteHttp.js';
import { apiAutenticacion } from '../servicios/api.js';

const ContextoSesion = createContext(null);

const SIN_SESION = { cargando: false, usuario: null, negocio: null };

/**
 * Mantiene quién está autenticado. Al abrir la app intenta recuperar la sesión con la cookie de refresh;
 * si no hay sesión válida, el usuario queda como "no autenticado".
 */
export function ProveedorSesion({ children }) {
  const [estado, setEstado] = useState({ cargando: true, usuario: null, negocio: null });

  const aplicarSesion = useCallback((respuesta) => {
    guardarTokenAcceso(respuesta.accessToken);
    setEstado({ cargando: false, usuario: respuesta.session.user, negocio: respuesta.session.business });
    return respuesta.session.user;
  }, []);

  useEffect(() => {
    registrarAlPerderSesion(() => setEstado(SIN_SESION));
    renovarSesion().then(aplicarSesion).catch(() => setEstado(SIN_SESION));
  }, [aplicarSesion]);

  const iniciarSesion = useCallback(async (correo, contrasena) => {
    const respuesta = await apiAutenticacion.iniciarSesion({ email: correo, password: contrasena });
    return aplicarSesion(respuesta);
  }, [aplicarSesion]);

  const registrarNegocio = useCallback(async (datos) => {
    const respuesta = await apiAutenticacion.registrarNegocio(datos);
    return aplicarSesion(respuesta);
  }, [aplicarSesion]);

  const cerrarSesion = useCallback(async () => {
    try {
      await apiAutenticacion.cerrarSesion();
    } finally {
      guardarTokenAcceso(null);
      setEstado(SIN_SESION);
    }
  }, []);

  const actualizarUsuario = useCallback((usuario) => setEstado((previo) => ({ ...previo, usuario })), []);
  const actualizarNegocio = useCallback((negocio) => setEstado((previo) => ({ ...previo, negocio })), []);

  const valor = useMemo(
    () => ({ ...estado, iniciarSesion, registrarNegocio, cerrarSesion, actualizarUsuario, actualizarNegocio }),
    [estado, iniciarSesion, registrarNegocio, cerrarSesion, actualizarUsuario, actualizarNegocio],
  );

  return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>;
}

export function useSesion() {
  return useContext(ContextoSesion);
}
