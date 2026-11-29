"use client";

import { useMemo } from "react";
import { COLORES_CATEGORIA, ETIQUETAS_CATEGORIA } from "@/configuracion/categorias";
import type { CategoriaEvento, EventoClimatico } from "@/dominio/tipos";
import { ResumenEvento } from "./ResumenEvento";
import { TarjetaEvento } from "./TarjetaEvento";

const LIMITE_TARJETAS = 40;

interface Propiedades {
  eventos: EventoClimatico[];
  eventoSeleccionado: EventoClimatico | null;
  alSeleccionar: (evento: EventoClimatico) => void;
  filtro: CategoriaEvento | null;
  alCambiarFiltro: (categoria: CategoriaEvento | null) => void;
}

export function PanelEventos({ eventos, eventoSeleccionado, alSeleccionar, filtro, alCambiarFiltro }: Propiedades) {
  const conteo = useMemo(() => {
    const total: Partial<Record<CategoriaEvento, number>> = {};
    for (const evento of eventos) total[evento.categoria] = (total[evento.categoria] ?? 0) + 1;
    return total;
  }, [eventos]);

  const visibles = eventos.filter((evento) => !filtro || evento.categoria === filtro).slice(0, LIMITE_TARJETAS);

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-hidden">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(conteo) as CategoriaEvento[]).map((categoria) => (
          <button
            key={categoria}
            onClick={() => alCambiarFiltro(filtro === categoria ? null : categoria)}
            className={`rounded-full border px-3 py-1 text-xs transition ${
              filtro === categoria ? "border-white/60 text-white" : "border-white/10 text-zinc-400 hover:text-white"
            }`}
          >
            <span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: COLORES_CATEGORIA[categoria] }} />
            {ETIQUETAS_CATEGORIA[categoria]} · {conteo[categoria]}
          </button>
        ))}
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto pr-1">
        {visibles.map((evento) => {
          const activo = evento.id === eventoSeleccionado?.id;
          return (
            <div key={evento.id}>
              <TarjetaEvento evento={evento} activo={activo} alSeleccionar={alSeleccionar} />
              {activo && <ResumenEvento evento={evento} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
