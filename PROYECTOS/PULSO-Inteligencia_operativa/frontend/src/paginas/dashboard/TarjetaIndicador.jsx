import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import Esqueleto from '../../componentes/ui/Esqueleto.jsx';

/**
 * KPI con comparación contra el periodo anterior.
 * invertir=true cuando "subir" es malo (ej: gastos): la flecha roja/verde se invierte.
 */
export default function TarjetaIndicador({ titulo, valor, icono: Icono, variacion, invertir = false, nota, cargando, destacada = false }) {
  const sinBase = variacion === null || variacion === undefined;
  const sube = !sinBase && variacion > 0.05;
  const baja = !sinBase && variacion < -0.05;
  const bueno = invertir ? baja : sube;
  const malo = invertir ? sube : baja;
  const Flecha = sube ? ArrowUpRight : baja ? ArrowDownRight : Minus;

  return (
    <article className={`rounded-2xl border p-5 shadow-tarjeta ${destacada ? 'border-noche-900 bg-noche-900 text-white' : 'border-calido-200 bg-white'}`}>
      <div className="flex items-center justify-between">
        <p className={`text-xs font-semibold ${destacada ? 'text-noche-100/70' : 'text-tinta-500'}`}>{titulo}</p>
        <span className={`grid size-8 place-items-center rounded-lg ${destacada ? 'bg-white/10 text-pulso-400' : 'bg-calido-100 text-tinta-700'}`}>
          <Icono className="size-4" aria-hidden />
        </span>
      </div>
      {cargando ? (
        <Esqueleto className="mt-4 h-8 w-32" />
      ) : (
        <p className="cifras mt-3 text-2xl font-extrabold tracking-tight sm:text-[1.7rem]">{valor}</p>
      )}
      <div className="mt-2 flex min-h-5 items-center gap-2 text-xs">
        {!cargando && variacion !== undefined && (
          <span className={`inline-flex items-center gap-0.5 font-semibold ${
            bueno ? 'text-exito-500' : malo ? 'text-peligro-500' : destacada ? 'text-noche-100/60' : 'text-tinta-500'}`}>
            <Flecha className="size-3.5" aria-hidden />
            {sinBase ? 'Sin base' : `${Math.abs(variacion).toFixed(1).replace('.', ',')}%`}
          </span>
        )}
        {nota && <span className={destacada ? 'text-noche-100/60' : 'text-tinta-500'}>{nota}</span>}
      </div>
    </article>
  );
}
