"use client";

import { useMemo, useState } from "react";
import type { Pais } from "@/dominio/paises";

const CLASE_INTERRUPTOR = "rounded-full border px-3 py-1 text-xs transition";

interface Propiedades {
  paises: Pais[];
  modoSatelite: boolean;
  mostrarPaises: boolean;
  alCambiarModoSatelite: (valor: boolean) => void;
  alCambiarMostrarPaises: (valor: boolean) => void;
  alElegirPais: (pais: Pais | null) => void;
}

function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function ControlesGlobo({ paises, modoSatelite, mostrarPaises, alCambiarModoSatelite, alCambiarMostrarPaises, alElegirPais }: Propiedades) {
  const [busqueda, setBusqueda] = useState("");
  const [listaAbierta, setListaAbierta] = useState(false);

  const sugerencias = useMemo(() => {
    const consulta = normalizar(busqueda.trim());
    if (!consulta) return [];
    return paises
      .filter((pais) => normalizar(pais.nombre).includes(consulta))
      .sort((a, b) => a.nombre.localeCompare(b.nombre))
      .slice(0, 6);
  }, [busqueda, paises]);

  function elegir(pais: Pais) {
    setBusqueda(pais.nombre);
    setListaAbierta(false);
    alElegirPais(pais);
  }

  function limpiar() {
    setBusqueda("");
    setListaAbierta(false);
    alElegirPais(null);
  }

  return (
    <div className="absolute right-4 top-4 z-20 flex w-64 flex-col gap-2">
      <div className="relative">
        <input
          value={busqueda}
          onChange={(evento) => {
            setBusqueda(evento.target.value);
            setListaAbierta(true);
          }}
          onKeyDown={(evento) => {
            if (evento.key === "Enter" && sugerencias[0]) elegir(sugerencias[0]);
          }}
          placeholder="Buscar país…"
          aria-label="Buscar país"
          className="w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2 pr-8 text-sm text-white outline-none backdrop-blur focus:border-sky-400/60"
        />
        {busqueda && (
          <button onClick={limpiar} aria-label="Limpiar búsqueda" className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white">
            ✕
          </button>
        )}
        {listaAbierta && sugerencias.length > 0 && (
          <ul className="absolute mt-1 w-full overflow-hidden rounded-xl border border-white/15 bg-black/85 backdrop-blur">
            {sugerencias.map((pais) => (
              <li key={pais.codigo}>
                <button onClick={() => elegir(pais)} className="w-full px-3 py-2 text-left text-sm text-zinc-200 hover:bg-white/10">
                  {pais.nombre}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <button
          onClick={() => alCambiarModoSatelite(!modoSatelite)}
          aria-pressed={modoSatelite}
          className={`${CLASE_INTERRUPTOR} ${modoSatelite ? "border-sky-400/60 bg-sky-400/15 text-sky-200" : "border-white/15 bg-black/50 text-zinc-300"}`}
        >
          🛰 {modoSatelite ? "Satélite" : "Día y noche"}
        </button>
        <button
          onClick={() => alCambiarMostrarPaises(!mostrarPaises)}
          aria-pressed={mostrarPaises}
          className={`${CLASE_INTERRUPTOR} ${mostrarPaises ? "border-sky-400/60 bg-sky-400/15 text-sky-200" : "border-white/15 bg-black/50 text-zinc-300"}`}
        >
          🌍 Países
        </button>
      </div>
    </div>
  );
}
