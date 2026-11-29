import { Navigate, Outlet } from 'react-router-dom';
import { useSesion } from '../../contexto/ContextoSesion.jsx';
import { paginaInicialDelRol } from '../../utilidades/permisos.js';
import Logo from '../ui/Logo.jsx';

function PantallaDeCarga() {
  return (
    <div className="grid min-h-screen place-items-center bg-calido-50">
      <div className="animate-pulse"><Logo tamano="lg" /></div>
    </div>
  );
}

/** Exige sesión iniciada y, opcionalmente, uno de los roles indicados. */
export default function RutaProtegida({ roles }) {
  const { cargando, usuario } = useSesion();
  if (cargando) return <PantallaDeCarga />;
  if (!usuario) return <Navigate to="/entrar" replace />;
  if (roles && !roles.includes(usuario.role)) return <Navigate to={paginaInicialDelRol(usuario.role)} replace />;
  return <Outlet />;
}
