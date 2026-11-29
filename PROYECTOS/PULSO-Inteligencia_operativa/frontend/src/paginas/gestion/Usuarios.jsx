import { useState } from 'react';
import { KeyRound, Pencil, UserPlus } from 'lucide-react';
import { apiUsuarios } from '../../servicios/api.js';
import { mensajeDeError } from '../../servicios/clienteHttp.js';
import { useDatos } from '../../hooks/useDatos.js';
import { useFormulario } from '../../hooks/useFormulario.js';
import { useSesion } from '../../contexto/ContextoSesion.jsx';
import { ETIQUETAS } from '../../utilidades/formato.js';
import Boton from '../../componentes/ui/Boton.jsx';
import { CampoSelect, CampoTexto } from '../../componentes/ui/Campos.jsx';
import EncabezadoPagina from '../../componentes/ui/EncabezadoPagina.jsx';
import EstadoVacio from '../../componentes/ui/EstadoVacio.jsx';
import Insignia from '../../componentes/ui/Insignia.jsx';
import Modal from '../../componentes/ui/Modal.jsx';
import { useNotificar } from '../../componentes/ui/Notificaciones.jsx';
import Tabla from '../../componentes/ui/Tabla.jsx';
import Tarjeta from '../../componentes/ui/Tarjeta.jsx';

function FormularioUsuario({ usuarioEditado, onGuardado, onCerrar }) {
  const notificar = useNotificar();
  const { valores, cambiar } = useFormulario({
    fullName: usuarioEditado?.fullName ?? '', email: usuarioEditado?.email ?? '', password: '',
    role: usuarioEditado?.role ?? 'CASHIER', active: usuarioEditado?.active ?? true,
  });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const guardar = async (evento) => {
    evento.preventDefault();
    setGuardando(true);
    setError('');
    try {
      if (usuarioEditado) await apiUsuarios.actualizar(usuarioEditado.id, { fullName: valores.fullName, role: valores.role, active: valores.active });
      else await apiUsuarios.crear({ fullName: valores.fullName, email: valores.email, password: valores.password, role: valores.role });
      notificar.exito(usuarioEditado ? 'Usuario actualizado' : 'Usuario creado');
      onGuardado();
    } catch (excepcion) {
      setError(mensajeDeError(excepcion));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal abierto titulo={usuarioEditado ? 'Editar usuario' : 'Nuevo usuario'} onCerrar={onCerrar}
      pie={<><Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton><Boton type="submit" form="form-usuario" cargando={guardando}>Guardar</Boton></>}>
      <form id="form-usuario" onSubmit={guardar} className="space-y-4">
        <CampoTexto etiqueta="Nombre completo" required value={valores.fullName} onChange={cambiar('fullName')} />
        {!usuarioEditado && (
          <>
            <CampoTexto etiqueta="Correo" type="email" required value={valores.email} onChange={cambiar('email')} />
            <CampoTexto etiqueta="Contraseña inicial" type="password" required value={valores.password} onChange={cambiar('password')}
              ayuda="Mínimo 8 caracteres, con una letra y un número. Compártela de forma segura." />
          </>
        )}
        <CampoSelect etiqueta="Rol" value={valores.role} onChange={cambiar('role')}>
          {Object.entries(ETIQUETAS.rol).map(([clave, texto]) => <option key={clave} value={clave}>{texto}</option>)}
        </CampoSelect>
        {usuarioEditado && (
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={valores.active} onChange={cambiar('active')} className="accent-pulso-500" /> Usuario activo (puede iniciar sesión)</label>
        )}
        {error && <p role="alert" className="rounded-lg bg-peligro-100 px-3 py-2 text-sm text-peligro-500">{error}</p>}
      </form>
    </Modal>
  );
}

function RestablecerContrasena({ usuarioObjetivo, onCerrar }) {
  const notificar = useNotificar();
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const guardar = async (evento) => {
    evento.preventDefault();
    setGuardando(true);
    setError('');
    try {
      await apiUsuarios.restablecerContrasena(usuarioObjetivo.id, contrasena);
      notificar.exito('Contraseña restablecida');
      onCerrar();
    } catch (excepcion) {
      setError(mensajeDeError(excepcion));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal abierto titulo={`Restablecer contraseña · ${usuarioObjetivo.fullName}`} onCerrar={onCerrar}
      pie={<><Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton><Boton type="submit" form="form-reset" cargando={guardando}>Restablecer</Boton></>}>
      <form id="form-reset" onSubmit={guardar} className="space-y-4">
        <CampoTexto etiqueta="Nueva contraseña" type="password" required value={contrasena} onChange={(e) => setContrasena(e.target.value)}
          ayuda="Mínimo 8 caracteres, con una letra y un número." />
        {error && <p role="alert" className="rounded-lg bg-peligro-100 px-3 py-2 text-sm text-peligro-500">{error}</p>}
      </form>
    </Modal>
  );
}

export default function Usuarios() {
  const { usuario: yo } = useSesion();
  const { datos, cargando, error, recargar } = useDatos(() => apiUsuarios.listar(), []);
  const [edicion, setEdicion] = useState(null);
  const [reinicio, setReinicio] = useState(null);

  const columnas = [
    { clave: 'fullName', titulo: 'Usuario', render: (u) => (<div><p className="font-semibold text-tinta-900">{u.fullName}{u.id === yo.id && <span className="ml-2 text-xs font-normal text-tinta-500">(tú)</span>}</p><p className="text-xs text-tinta-500">{u.email}</p></div>) },
    { clave: 'role', titulo: 'Rol', render: (u) => <Insignia tono={u.role === 'ADMIN' ? 'acento' : u.role === 'MANAGER' ? 'azul' : 'neutro'}>{ETIQUETAS.rol[u.role]}</Insignia> },
    { clave: 'active', titulo: 'Estado', alinear: 'centro', render: (u) => <Insignia tono={u.active ? 'exito' : 'peligro'}>{u.active ? 'Activo' : 'Inactivo'}</Insignia> },
    { clave: 'acciones', titulo: '', alinear: 'derecha', render: (u) => (
      <div className="flex justify-end gap-1">
        <Boton variante="fantasma" tamano="sm" icono={Pencil} aria-label={`Editar ${u.fullName}`} onClick={() => setEdicion(u)} />
        <Boton variante="fantasma" tamano="sm" icono={KeyRound} aria-label={`Restablecer contraseña de ${u.fullName}`} onClick={() => setReinicio(u)} />
      </div>) },
  ];

  return (
    <div className="animar-aparecer">
      <EncabezadoPagina titulo="Usuarios" descripcion="Tu equipo y lo que puede hacer cada persona."
        acciones={<Boton icono={UserPlus} onClick={() => setEdicion({})}>Nuevo usuario</Boton>} />

      <div className="mb-6 grid gap-3 text-sm sm:grid-cols-3">
        {[['Administrador', 'Todo: usuarios, configuración, reportes y operación.'], ['Gerente', 'Productos, inventario, gastos, proveedores y reportes. Sin administrar usuarios.'], ['Cajero', 'Registrar ventas y consultar productos y clientes. Descuento máximo 10%.']].map(([rol, texto]) => (
          <div key={rol} className="rounded-2xl border border-calido-200 bg-white p-4 shadow-tarjeta"><p className="font-bold text-tinta-900">{rol}</p><p className="mt-1 text-xs text-tinta-500">{texto}</p></div>
        ))}
      </div>

      <Tarjeta cuerpoClassName="!p-0">
        {error ? <EstadoVacio titulo="No se pudieron cargar los usuarios" descripcion={error} accion={<Boton onClick={recargar}>Reintentar</Boton>} /> : (
          <Tabla columnas={columnas} filas={datos} cargando={cargando} />
        )}
      </Tarjeta>
      {edicion && <FormularioUsuario usuarioEditado={edicion.id ? edicion : null} onCerrar={() => setEdicion(null)} onGuardado={() => { setEdicion(null); recargar(); }} />}
      {reinicio && <RestablecerContrasena usuarioObjetivo={reinicio} onCerrar={() => setReinicio(null)} />}
    </div>
  );
}
