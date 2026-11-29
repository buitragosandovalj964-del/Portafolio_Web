import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3, Boxes, Building2, ChevronDown, LayoutDashboard, LogOut, Menu, Receipt, Settings, ShoppingCart,
  Sparkles, Tags, Truck, User, Users, UsersRound, Wallet, X, Package,
} from 'lucide-react';
import { useSesion } from '../../contexto/ContextoSesion.jsx';
import { ETIQUETAS } from '../../utilidades/formato.js';
import { GESTION, SOLO_ADMIN, TODOS } from '../../utilidades/permisos.js';
import Logo from '../ui/Logo.jsx';

const MENU = [
  { grupo: 'Resumen', elementos: [
    { a: '/app', texto: 'Dashboard', icono: LayoutDashboard, roles: GESTION, fin: true },
    { a: '/app/asistente', texto: 'PULSO AI', icono: Sparkles, roles: GESTION, insignia: 'Nuevo' },
  ] },
  { grupo: 'Operación', elementos: [
    { a: '/app/pos', texto: 'Punto de venta', icono: ShoppingCart, roles: TODOS },
    { a: '/app/ventas', texto: 'Ventas', icono: Receipt, roles: TODOS },
    { a: '/app/productos', texto: 'Productos', icono: Package, roles: TODOS },
    { a: '/app/categorias', texto: 'Categorías', icono: Tags, roles: GESTION },
    { a: '/app/inventario', texto: 'Inventario', icono: Boxes, roles: GESTION },
  ] },
  { grupo: 'Relaciones', elementos: [
    { a: '/app/clientes', texto: 'Clientes', icono: UsersRound, roles: TODOS },
    { a: '/app/proveedores', texto: 'Proveedores', icono: Truck, roles: GESTION },
  ] },
  { grupo: 'Finanzas', elementos: [
    { a: '/app/gastos', texto: 'Gastos', icono: Wallet, roles: GESTION },
    { a: '/app/reportes', texto: 'Reportes', icono: BarChart3, roles: GESTION },
  ] },
  { grupo: 'Administración', elementos: [
    { a: '/app/usuarios', texto: 'Usuarios', icono: Users, roles: SOLO_ADMIN },
    { a: '/app/configuracion', texto: 'Configuración', icono: Settings, roles: SOLO_ADMIN },
  ] },
];

function EnlaceMenu({ elemento, alNavegar }) {
  const Icono = elemento.icono;
  return (
    <NavLink
      to={elemento.a}
      end={elemento.fin}
      onClick={alNavegar}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          isActive ? 'bg-white/10 text-white' : 'text-noche-100/70 hover:bg-white/5 hover:text-white'
        }`}
    >
      {({ isActive }) => (
        <>
          <Icono className={`size-[18px] ${isActive ? 'text-pulso-400' : ''}`} aria-hidden />
          <span className="flex-1">{elemento.texto}</span>
          {elemento.insignia && (
            <span className="rounded-full bg-pulso-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">{elemento.insignia}</span>
          )}
        </>
      )}
    </NavLink>
  );
}

function BarraLateral({ rol, alNavegar }) {
  return (
    <div className="flex h-full flex-col bg-noche-900">
      <div className="flex h-16 items-center px-5"><Logo claro /></div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Navegación principal">
        {MENU.map((grupo) => {
          const visibles = grupo.elementos.filter((elemento) => elemento.roles.includes(rol));
          if (visibles.length === 0) return null;
          return (
            <div key={grupo.grupo}>
              <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-widest text-noche-100/40">{grupo.grupo}</p>
              <div className="space-y-0.5">
                {visibles.map((elemento) => <EnlaceMenu key={elemento.a} elemento={elemento} alNavegar={alNavegar} />)}
              </div>
            </div>
          );
        })}
      </nav>
      <p className="px-5 py-4 text-[11px] text-noche-100/40">Entiende tu negocio.<br />Anticípate a las ventas.</p>
    </div>
  );
}

export default function LayoutApp() {
  const { usuario, negocio, cerrarSesion } = useSesion();
  const navegar = useNavigate();
  const [menuMovil, setMenuMovil] = useState(false);
  const [menuUsuario, setMenuUsuario] = useState(false);
  const esDemo = negocio?.name?.includes('DEMOSTRACIÓN');

  const salir = async () => {
    await cerrarSesion();
    navegar('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-calido-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block"><BarraLateral rol={usuario.role} /></aside>

      {menuMovil && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-noche-950/60" onClick={() => setMenuMovil(false)} aria-hidden />
          <aside className="animar-toast relative h-full w-72 max-w-[85vw]">
            <BarraLateral rol={usuario.role} alNavegar={() => setMenuMovil(false)} />
            <button
              type="button"
              onClick={() => setMenuMovil(false)}
              aria-label="Cerrar menú"
              className="absolute right-3 top-4 grid size-8 place-items-center rounded-lg text-white hover:bg-white/10"
            >
              <X className="size-5" />
            </button>
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-calido-200 bg-calido-50/85 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setMenuMovil(true)}
            aria-label="Abrir menú"
            className="grid size-10 place-items-center rounded-lg text-tinta-700 hover:bg-calido-100 lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <div className="flex min-w-0 flex-1 items-center gap-2 text-sm text-tinta-500">
            <Building2 className="size-4 shrink-0" aria-hidden />
            <span className="truncate font-semibold text-tinta-900">{negocio?.name}</span>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuUsuario((abierto) => !abierto)}
              aria-expanded={menuUsuario}
              aria-haspopup="menu"
              className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-calido-100"
            >
              <span className="grid size-8 place-items-center rounded-full bg-noche-900 text-xs font-bold text-white">
                {usuario.fullName.split(' ').map((parte) => parte[0]).slice(0, 2).join('').toUpperCase()}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-semibold leading-tight text-tinta-900">{usuario.fullName}</span>
                <span className="block text-xs leading-tight text-tinta-500">{ETIQUETAS.rol[usuario.role]}</span>
              </span>
              <ChevronDown className="size-4 text-tinta-500" aria-hidden />
            </button>
            {menuUsuario && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuUsuario(false)} aria-hidden />
                <div role="menu" className="animar-aparecer absolute right-0 z-20 mt-2 w-52 rounded-xl border border-calido-200 bg-white p-1.5 shadow-elevada">
                  <button type="button" role="menuitem" onClick={() => { setMenuUsuario(false); navegar('/app/perfil'); }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-calido-100">
                    <User className="size-4" aria-hidden /> Mi perfil
                  </button>
                  <button type="button" role="menuitem" onClick={salir}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-peligro-500 hover:bg-peligro-100">
                    <LogOut className="size-4" aria-hidden /> Cerrar sesión
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        {esDemo && (
          <div className="bg-pulso-100 px-4 py-2 text-center text-xs font-semibold text-pulso-600">
            Estás viendo un negocio de DEMOSTRACIÓN: todos los datos son ficticios.
          </div>
        )}

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
