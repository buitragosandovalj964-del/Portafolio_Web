import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck, UserCog, ShoppingBasket } from 'lucide-react';
import { useSesion } from '../../contexto/ContextoSesion.jsx';
import { mensajeDeError } from '../../servicios/clienteHttp.js';
import { paginaInicialDelRol } from '../../utilidades/permisos.js';
import Boton from '../../componentes/ui/Boton.jsx';
import { CampoTexto } from '../../componentes/ui/Campos.jsx';
import PlantillaAuth from './PlantillaAuth.jsx';

// Cuentas de la DEMO (datos ficticios). Solo existen si el backend corre con PULSO_DEMO_DATA=true.
const CUENTAS_DEMO = [
  { rotulo: 'Administrador', correo: 'admin@pulso.demo', icono: ShieldCheck },
  { rotulo: 'Gerente', correo: 'gerente@pulso.demo', icono: UserCog },
  { rotulo: 'Cajero', correo: 'cajero@pulso.demo', icono: ShoppingBasket },
];
const CONTRASENA_DEMO = 'Demo1234';

export default function Entrar() {
  const navegar = useNavigate();
  const { iniciarSesion } = useSesion();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [verContrasena, setVerContrasena] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const enviar = async (evento) => {
    evento.preventDefault();
    setError('');
    setCargando(true);
    try {
      const usuario = await iniciarSesion(correo, contrasena);
      navegar(paginaInicialDelRol(usuario.role), { replace: true });
    } catch (excepcion) {
      setError(mensajeDeError(excepcion));
    } finally {
      setCargando(false);
    }
  };

  return (
    <PlantillaAuth
      titulo="Bienvenido de vuelta"
      subtitulo="Inicia sesión para ver cómo va tu negocio."
      pie={<>¿Aún no tienes cuenta? <Link to="/registro" className="font-semibold text-pulso-600 hover:underline">Registra tu negocio</Link></>}
    >
      <form onSubmit={enviar} className="space-y-4" noValidate>
        <CampoTexto etiqueta="Correo electrónico" type="email" autoComplete="email" required value={correo}
          onChange={(e) => setCorreo(e.target.value)} placeholder="tu@correo.com" />
        <div className="relative">
          <CampoTexto etiqueta="Contraseña" type={verContrasena ? 'text' : 'password'} autoComplete="current-password"
            required value={contrasena} onChange={(e) => setContrasena(e.target.value)} className="pr-11" />
          <button type="button" onClick={() => setVerContrasena((v) => !v)} aria-label={verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute right-3 top-[30px] text-tinta-400 hover:text-tinta-900">
            {verContrasena ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {error && <p role="alert" className="rounded-lg bg-peligro-100 px-3 py-2 text-sm text-peligro-500">{error}</p>}
        <Boton type="submit" tamano="lg" className="w-full" cargando={cargando} disabled={!correo || !contrasena}>Iniciar sesión</Boton>
      </form>

      <div className="mt-8 rounded-2xl border border-dashed border-calido-300 bg-calido-100/60 p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-tinta-500">Probar con la cuenta demo (datos ficticios)</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {CUENTAS_DEMO.map(({ rotulo, correo: correoDemo, icono: Icono }) => (
            <button key={correoDemo} type="button" onClick={() => { setCorreo(correoDemo); setContrasena(CONTRASENA_DEMO); setError(''); }}
              className="flex flex-col items-center gap-1 rounded-xl border border-calido-300 bg-white px-2 py-3 text-xs font-semibold text-tinta-700 transition-colors hover:border-pulso-500 hover:text-pulso-600">
              <Icono className="size-5" aria-hidden />{rotulo}
            </button>
          ))}
        </div>
      </div>
    </PlantillaAuth>
  );
}
