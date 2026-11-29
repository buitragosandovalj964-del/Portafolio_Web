import { COLORES_CATEGORIA, ETIQUETAS_CATEGORIA } from "@/configuracion/categorias";
import type { EventoClimatico } from "@/dominio/tipos";
import { formatearFechaRelativa } from "@/utilidades/fechas";

interface Propiedades {
  evento: EventoClimatico;
  activo: boolean;
  alSeleccionar: (evento: EventoClimatico) => void;
}

export function TarjetaEvento({ evento, activo, alSeleccionar }: Propiedades) {
  return (
    <button
      onClick={() => alSeleccionar(evento)}
      className={`w-full rounded-xl border p-3 text-left transition ${
        activo ? "border-sky-400/60 bg-sky-400/10" : "border-white/5 bg-white/[0.03] hover:bg-white/[0.07]"
      }`}
    >
      <div className="flex items-center gap-2 text-xs text-zinc-400">
        <span className="size-2 rounded-full" style={{ background: COLORES_CATEGORIA[evento.categoria] }} />
        {ETIQUETAS_CATEGORIA[evento.categoria]}
        {evento.magnitud !== undefined && <span>· M {evento.magnitud.toFixed(1)}</span>}
        <span className="ml-auto">{formatearFechaRelativa(evento.fechaIso)}</span>
      </div>
      <p className="mt-1 text-sm font-medium text-zinc-100">{evento.titulo}</p>
      {activo && (
        <a href={evento.enlace} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-sky-300 underline">
          Ver fuente: {evento.fuente}
        </a>
      )}
    </button>
  );
}
