import { rangoRapido } from '../../utilidades/formato.js';

const OPCIONES = [
  { clave: 'hoy', texto: 'Hoy' },
  { clave: '7dias', texto: '7 días' },
  { clave: '30dias', texto: '30 días' },
  { clave: 'mes', texto: 'Mes actual' },
  { clave: 'personalizado', texto: 'Personalizado' },
];

/** Selector de periodo reutilizable (dashboard y reportes). */
export default function FiltroPeriodo({ periodo, onCambiar }) {
  const elegir = (clave) => {
    if (clave === 'personalizado') onCambiar({ ...periodo, clave });
    else onCambiar({ clave, ...rangoRapido(clave) });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div role="group" aria-label="Periodo" className="inline-flex rounded-xl border border-calido-200 bg-white p-1 shadow-tarjeta">
        {OPCIONES.map((opcion) => (
          <button
            key={opcion.clave}
            type="button"
            aria-pressed={periodo.clave === opcion.clave}
            onClick={() => elegir(opcion.clave)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
              periodo.clave === opcion.clave ? 'bg-noche-900 text-white' : 'text-tinta-700 hover:bg-calido-100'
            }`}
          >
            {opcion.texto}
          </button>
        ))}
      </div>
      {periodo.clave === 'personalizado' && (
        <div className="flex items-center gap-2 text-sm">
          <input type="date" aria-label="Desde" value={periodo.desde} max={periodo.hasta}
            onChange={(e) => e.target.value && onCambiar({ ...periodo, desde: e.target.value })}
            className="h-9 rounded-lg border border-calido-300 bg-white px-2" />
          <span className="text-tinta-500">a</span>
          <input type="date" aria-label="Hasta" value={periodo.hasta} min={periodo.desde}
            onChange={(e) => e.target.value && onCambiar({ ...periodo, hasta: e.target.value })}
            className="h-9 rounded-lg border border-calido-300 bg-white px-2" />
        </div>
      )}
    </div>
  );
}
