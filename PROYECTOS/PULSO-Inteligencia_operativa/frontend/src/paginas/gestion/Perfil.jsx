import { useState } from 'react';
import { apiUsuarios } from '../../servicios/api.js';
import { mensajeDeError } from '../../servicios/clienteHttp.js';
import { useSesion } from '../../contexto/ContextoSesion.jsx';
import { ETIQUETAS } from '../../utilidades/formato.js';
import Boton from '../../componentes/ui/Boton.jsx';
import { CampoTexto } from '../../componentes/ui/Campos.jsx';
import EncabezadoPagina from '../../componentes/ui/EncabezadoPagina.jsx';
import Insignia from '../../componentes/ui/Insignia.jsx';
import { useNotificar } from '../../componentes/ui/Notificaciones.jsx';
import Tarjeta from '../../componentes/ui/Tarjeta.jsx';

export default function Perfil() {
  const { usuario, actualizarUsuario } = useSesion();
  const notificar = useNotificar();
  const [nombre, setNombre] = useState(usuario.fullName);
  const [guardandoNombre, setGuardandoNombre] = useState(false);
  const [contrasenas, setContrasenas] = useState({ actual: '', nueva: '' });
  const [guardandoClave, setGuardandoClave] = useState(false);
  const [errorClave, setErrorClave] = useState('');

  const guardarNombre = async (evento) => {
    evento.preventDefault();
    setGuardandoNombre(true);
    try {
      actualizarUsuario(await apiUsuarios.actualizarPerfil({ fullName: nombre }));
      notificar.exito('Perfil actualizado');
    } catch (excepcion) {
      notificar.error(mensajeDeError(excepcion));
    } finally {
      setGuardandoNombre(false);
    }
  };

  const cambiarClave = async (evento) => {
    evento.preventDefault();
    setGuardandoClave(true);
    setErrorClave('');
    try {
      await apiUsuarios.cambiarContrasena({ currentPassword: contrasenas.actual, newPassword: contrasenas.nueva });
      notificar.exito('Contraseña actualizada');
      setContrasenas({ actual: '', nueva: '' });
    } catch (excepcion) {
      setErrorClave(mensajeDeError(excepcion));
    } finally {
      setGuardandoClave(false);
    }
  };

  return (
    <div className="animar-aparecer mx-auto max-w-2xl space-y-6">
      <EncabezadoPagina titulo="Mi perfil" descripcion="Tus datos de acceso." />
      <Tarjeta titulo="Datos personales">
        <form onSubmit={guardarNombre} className="space-y-4">
          <CampoTexto etiqueta="Nombre completo" required value={nombre} onChange={(e) => setNombre(e.target.value)} />
          <CampoTexto etiqueta="Correo" value={usuario.email} disabled ayuda="El correo no se puede cambiar." />
          <div className="flex items-center justify-between">
            <Insignia tono="azul">{ETIQUETAS.rol[usuario.role]}</Insignia>
            <Boton type="submit" cargando={guardandoNombre} disabled={nombre.trim() === usuario.fullName}>Guardar</Boton>
          </div>
        </form>
      </Tarjeta>
      <Tarjeta titulo="Cambiar contraseña">
        <form onSubmit={cambiarClave} className="space-y-4">
          <CampoTexto etiqueta="Contraseña actual" type="password" autoComplete="current-password" required value={contrasenas.actual}
            onChange={(e) => setContrasenas((p) => ({ ...p, actual: e.target.value }))} />
          <CampoTexto etiqueta="Nueva contraseña" type="password" autoComplete="new-password" required value={contrasenas.nueva}
            onChange={(e) => setContrasenas((p) => ({ ...p, nueva: e.target.value }))} ayuda="Mínimo 8 caracteres, con una letra y un número." />
          {errorClave && <p role="alert" className="rounded-lg bg-peligro-100 px-3 py-2 text-sm text-peligro-500">{errorClave}</p>}
          <div className="flex justify-end"><Boton type="submit" cargando={guardandoClave}>Actualizar contraseña</Boton></div>
        </form>
      </Tarjeta>
    </div>
  );
}
