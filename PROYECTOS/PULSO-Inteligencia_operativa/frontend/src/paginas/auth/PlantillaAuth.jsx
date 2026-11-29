import { Link } from 'react-router-dom';
import { BarChart3, Boxes, ShieldCheck } from 'lucide-react';
import Logo from '../../componentes/ui/Logo.jsx';

const PUNTOS = [
  { icono: BarChart3, texto: 'Ventas y ganancias claras, todos los días' },
  { icono: Boxes, texto: 'Inventario siempre al día y con historial' },
  { icono: ShieldCheck, texto: 'Roles y datos aislados por negocio' },
];

/** Estructura compartida por Login y Registro: panel de marca a la izquierda, formulario a la derecha. */
export default function PlantillaAuth({ titulo, subtitulo, children, pie }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-noche-900 p-12 lg:flex">
        <div className="absolute inset-0 opacity-50" style={{ backgroundImage: 'radial-gradient(circle at 15% 15%, #2b4080 0, transparent 50%), radial-gradient(circle at 90% 85%, #ea580c40 0, transparent 45%)' }} aria-hidden />
        <Link to="/" className="relative"><Logo claro /></Link>
        <div className="relative">
          <h2 className="text-4xl font-extrabold leading-tight text-white">Entiende tu negocio.<br /><span className="text-pulso-400">Anticípate a las ventas.</span></h2>
          <ul className="mt-8 space-y-4">
            {PUNTOS.map(({ icono: Icono, texto }) => (
              <li key={texto} className="flex items-center gap-3 text-noche-100/85">
                <span className="grid size-9 place-items-center rounded-lg bg-white/10"><Icono className="size-[18px] text-pulso-400" aria-hidden /></span>
                {texto}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-noche-100/40">Proyecto de portafolio · Datos de demostración ficticios</p>
      </aside>

      <main className="flex flex-col justify-center px-6 py-10 sm:px-14">
        <div className="mx-auto w-full max-w-md animar-aparecer">
          <Link to="/" className="mb-8 inline-block lg:hidden"><Logo /></Link>
          <h1 className="text-3xl font-extrabold tracking-tight text-tinta-900">{titulo}</h1>
          <p className="mt-2 text-sm text-tinta-500">{subtitulo}</p>
          <div className="mt-8">{children}</div>
          {pie && <div className="mt-6 text-center text-sm text-tinta-500">{pie}</div>}
        </div>
      </main>
    </div>
  );
}
