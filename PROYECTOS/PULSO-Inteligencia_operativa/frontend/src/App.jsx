import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import RutaProtegida from './componentes/layout/RutaProtegida.jsx';
import LayoutApp from './componentes/layout/LayoutApp.jsx';
import Esqueleto from './componentes/ui/Esqueleto.jsx';
import { useSesion } from './contexto/ContextoSesion.jsx';
import { GESTION, SOLO_ADMIN, paginaInicialDelRol } from './utilidades/permisos.js';

// Carga diferida: cada pantalla se descarga solo cuando se visita (el bundle inicial queda liviano).
const Landing = lazy(() => import('./paginas/landing/Landing.jsx'));
const Entrar = lazy(() => import('./paginas/auth/Entrar.jsx'));
const Registro = lazy(() => import('./paginas/auth/Registro.jsx'));
const Dashboard = lazy(() => import('./paginas/dashboard/Dashboard.jsx'));
const Productos = lazy(() => import('./paginas/catalogo/Productos.jsx'));
const Categorias = lazy(() => import('./paginas/catalogo/Categorias.jsx'));
const Inventario = lazy(() => import('./paginas/catalogo/Inventario.jsx'));
const PuntoDeVenta = lazy(() => import('./paginas/ventas/PuntoDeVenta.jsx'));
const HistorialVentas = lazy(() => import('./paginas/ventas/HistorialVentas.jsx'));
const DetalleVenta = lazy(() => import('./paginas/ventas/DetalleVenta.jsx'));
const Clientes = lazy(() => import('./paginas/gestion/Clientes.jsx'));
const Proveedores = lazy(() => import('./paginas/gestion/Proveedores.jsx'));
const Gastos = lazy(() => import('./paginas/gestion/Gastos.jsx'));
const Reportes = lazy(() => import('./paginas/reportes/Reportes.jsx'));
const Asistente = lazy(() => import('./paginas/asistente/Asistente.jsx'));
const Usuarios = lazy(() => import('./paginas/gestion/Usuarios.jsx'));
const Configuracion = lazy(() => import('./paginas/gestion/Configuracion.jsx'));
const Perfil = lazy(() => import('./paginas/gestion/Perfil.jsx'));

const Cargando = () => (
  <div className="space-y-4 p-6">
    <Esqueleto className="h-8 w-64" />
    <Esqueleto className="h-40 w-full" />
  </div>
);

function RedirigirSiHaySesion({ children }) {
  const { cargando, usuario } = useSesion();
  if (!cargando && usuario) return <Navigate to={paginaInicialDelRol(usuario.role)} replace />;
  return children;
}

export default function App() {
  return (
    <Suspense fallback={<Cargando />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/entrar" element={<RedirigirSiHaySesion><Entrar /></RedirigirSiHaySesion>} />
        <Route path="/registro" element={<RedirigirSiHaySesion><Registro /></RedirigirSiHaySesion>} />

        <Route element={<RutaProtegida />}>
          <Route path="/app" element={<LayoutApp />}>
            <Route element={<RutaProtegida roles={GESTION} />}>
              <Route index element={<Dashboard />} />
              <Route path="categorias" element={<Categorias />} />
              <Route path="inventario" element={<Inventario />} />
              <Route path="proveedores" element={<Proveedores />} />
              <Route path="gastos" element={<Gastos />} />
              <Route path="reportes" element={<Reportes />} />
              <Route path="asistente" element={<Asistente />} />
            </Route>
            <Route element={<RutaProtegida roles={SOLO_ADMIN} />}>
              <Route path="usuarios" element={<Usuarios />} />
              <Route path="configuracion" element={<Configuracion />} />
            </Route>
            <Route path="pos" element={<PuntoDeVenta />} />
            <Route path="ventas" element={<HistorialVentas />} />
            <Route path="ventas/:id" element={<DetalleVenta />} />
            <Route path="productos" element={<Productos />} />
            <Route path="clientes" element={<Clientes />} />
            <Route path="perfil" element={<Perfil />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
