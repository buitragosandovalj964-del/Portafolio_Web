"use client";

import type { EventoClimatico } from "@/dominio/tipos";
import { useResumen } from "@/ganchos/useResumen";

export function ResumenEvento({ evento }: { evento: EventoClimatico }) {
  const { texto, origen, cargando, error, solicitar } = useResumen();

  return (
    <div className="mt-2 rounded-xl border border-sky-400/20 bg-sky-400/5 p-3 text-sm">
      {!texto && (
        <button
          onClick={() => solicitar(evento)}
          disabled={cargando}
          className="rounded-lg bg-sky-500/20 px-3 py-1.5 text-xs font-medium text-sky-200 transition hover:bg-sky-500/30 disabled:opacity-50"
        >
          {cargando ? "Analizando…" : "✨ Explicar y qué hacer"}
        </button>
      )}
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      {texto && (
        <>
          <p className="whitespace-pre-line text-zinc-200">{texto}</p>
          <p className="mt-2 text-[11px] text-zinc-500">
            {origen === "ia" ? "Generado con Claude (IA)" : "Guía de seguridad predefinida"}
          </p>
        </>
      )}
    </div>
  );
}
