import { Link } from 'react-router-dom';
import {
  ArrowRight, BarChart3, Boxes, CheckCircle2, ReceiptText, ShieldCheck, ShoppingCart, Sparkles, TrendingUp, Wallet,
} from 'lucide-react';
import Logo from '../../componentes/ui/Logo.jsx';

const FUNCIONES = [
  { icono: ShoppingCart, titulo: 'Punto de venta ágil', texto: 'Cobra en segundos, con efectivo, transferencia o tarjeta. Los totales los calcula el servidor: nadie puede alterarlos.' },
  { icono: Boxes, titulo: 'Inventario con trazabilidad', texto: 'Cada entrada, salida o ajuste queda registrado con quién lo hizo y por qué. Nada cambia en silencio.' },
  { icono: BarChart3, titulo: 'Dashboard que se entiende', texto: 'Ventas, ticket promedio, productos estrella y tendencia. Compara con el periodo anterior de un vistazo.' },
  { icono: Wallet, titulo: 'Gastos y compromisos', texto: 'Registra gastos, programa pagos pendientes y ve cuáles vencen pronto antes de que se te pasen.' },
  { icono: Sparkles, titulo: 'PULSO AI', texto: 'Pregunta en español: "¿qué producto debo reabastecer?" y obtén respuestas con los datos reales de tu negocio.' },
  { icono: ShieldCheck, titulo: 'Roles y permisos', texto: 'Administrador, gerente y cajero. Cada persona ve y hace solo lo que le corresponde.' },
];

const PASOS = [
  { n: '1', titulo: 'Registra tu negocio', texto: 'Crea tu cuenta y carga tus productos con precios, costos y stock mínimo.' },
  { n: '2', titulo: 'Vende y registra', texto: 'Usa el punto de venta. El inventario se actualiza solo, con su historial.' },
  { n: '3', titulo: 'Decide con datos', texto: 'Mira qué se vende, qué falta y cuánto ganas, sin cuadernos ni Excel.' },
];

function VistaIlustrativa() {
  const barras = [38, 52, 44, 68, 60, 82, 74, 96];
  return (
    <div className="relative mx-auto w-full max-w-md" aria-hidden>
      <div className="absolute -inset-6 rounded-[2rem] bg-pulso-500/20 blur-3xl" />
      <div className="relative rounded-2xl border border-white/10 bg-noche-800/80 p-5 shadow-elevada backdrop-blur">
        <div className="mb-4 flex items-center justify-between text-xs text-noche-100/60">
          <span className="font-semibold text-white">Ventas de la semana</span>
          <span>Vista ilustrativa</span>
        </div>
        <div className="flex h-36 items-end gap-2">
          {barras.map((alto, indice) => (
            <div key={indice} className="flex-1 rounded-t-md bg-gradient-to-t from-pulso-600 to-pulso-400" style={{ height: `${alto}%`, opacity: 0.55 + indice * 0.06 }} />
          ))}
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          {[['Ventas', '↑ 12%'], ['Ticket', '↑ 4%'], ['Stock bajo', '5']].map(([etiqueta, valor]) => (
            <div key={etiqueta} className="rounded-xl bg-white/5 px-2 py-3">
              <p className="text-[11px] text-noche-100/60">{etiqueta}</p>
              <p className="mt-0.5 text-sm font-bold text-white">{valor}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="bg-calido-50">
      <header className="absolute inset-x-0 top-0 z-10">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5">
          <Logo claro />
          <nav className="flex items-center gap-2">
            <Link to="/entrar" className="rounded-lg px-4 py-2 text-sm font-semibold text-white/90 hover:bg-white/10">Iniciar sesión</Link>
            <Link to="/registro" className="hidden rounded-lg bg-pulso-500 px-4 py-2 text-sm font-semibold text-white hover:bg-pulso-600 sm:block">Crear mi negocio</Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden bg-noche-900 pb-20 pt-32 sm:pt-40">
        <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, #2b4080 0, transparent 45%), radial-gradient(circle at 85% 70%, #ea580c33 0, transparent 40%)' }} aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-noche-100">
              <TrendingUp className="size-3.5 text-pulso-400" aria-hidden /> Inteligencia operativa para pequeños negocios
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Entiende tu negocio.<br /><span className="text-pulso-400">Anticípate a las ventas.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-noche-100/80">
              Ventas, inventario, clientes, proveedores y gastos en un solo lugar. Deja el cuaderno y el Excel:
              PULSO convierte tus registros diarios en información para decidir.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/entrar" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-pulso-500 px-6 text-base font-bold text-white shadow-lg shadow-pulso-500/30 hover:bg-pulso-600">
                Probar la demo <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link to="/registro" className="inline-flex h-12 items-center justify-center rounded-xl border border-white/20 px-6 text-base font-semibold text-white hover:bg-white/10">
                Registrar mi negocio
              </Link>
            </div>
            <p className="mt-4 text-xs text-noche-100/50">La demo usa datos ficticios. No necesitas tarjeta ni instalar nada.</p>
          </div>
          <VistaIlustrativa />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-tinta-900">Todo lo que necesita tu negocio, sin complicarlo</h2>
          <p className="mt-3 text-tinta-500">Pensado para tiendas de barrio, minimercados, papelerías, cafeterías y emprendimientos.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FUNCIONES.map(({ icono: Icono, titulo, texto }) => (
            <article key={titulo} className="rounded-2xl border border-calido-200 bg-white p-6 shadow-tarjeta transition-transform hover:-translate-y-0.5">
              <div className="mb-4 grid size-11 place-items-center rounded-xl bg-noche-900 text-pulso-400"><Icono className="size-5" aria-hidden /></div>
              <h3 className="font-bold text-tinta-900">{titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-tinta-500">{texto}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-calido-100 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-tinta-900">Así de simple</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {PASOS.map((paso) => (
              <div key={paso.n} className="text-center">
                <div className="mx-auto grid size-12 place-items-center rounded-full bg-pulso-500 text-lg font-extrabold text-white">{paso.n}</div>
                <h3 className="mt-4 font-bold text-tinta-900">{paso.titulo}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm text-tinta-500">{paso.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="overflow-hidden rounded-3xl bg-noche-900 px-8 py-14 text-center sm:px-16">
          <ReceiptText className="mx-auto size-10 text-pulso-400" aria-hidden />
          <h2 className="mt-5 text-3xl font-extrabold text-white">Empieza hoy, con tus propios datos</h2>
          <ul className="mx-auto mt-6 flex max-w-xl flex-col gap-2 text-left text-sm text-noche-100/80 sm:flex-row sm:justify-center sm:gap-6">
            {['Sin instalación', 'Roles para tu equipo', 'Tus datos aislados'].map((punto) => (
              <li key={punto} className="flex items-center gap-2"><CheckCircle2 className="size-4 text-exito-500" aria-hidden />{punto}</li>
            ))}
          </ul>
          <Link to="/registro" className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-pulso-500 px-7 font-bold text-white hover:bg-pulso-600">
            Crear mi negocio <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>

      <footer className="border-t border-calido-200 py-8 text-center text-xs text-tinta-500">
        <Logo conTexto={false} /> <p className="mt-2">PULSO · Proyecto de portafolio · Los datos de la demo son ficticios.</p>
      </footer>
    </div>
  );
}
