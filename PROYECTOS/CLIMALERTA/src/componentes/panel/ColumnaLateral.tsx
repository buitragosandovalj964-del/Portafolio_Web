"use client";

import { useState } from "react";
import { MODO_ESTATICO } from "@/configuracion/entorno";
import type { CategoriaEvento, EventoClimatico } from "@/dominio/tipos";
import { EstadisticasHistorial } from "./EstadisticasHistorial";
import { FormularioAlerta } from "./FormularioAlerta";
import { PanelEventos } from "./PanelEventos";

type Pestana = "eventos" | "alertas" | "historial";

const TODAS_LAS_PESTANAS: { id: Pestana; etiqueta: string }[] = [
  { id: "eventos", etiqueta: "Eventos" },
  { id: "alertas", etiqueta: "Alertas" },
  { id: "historial", etiqueta: "Historial" },
];

/** Alertas e historial requieren servidor y base de datos: no existen en la versión estática. */
const PESTANAS = MODO_ESTATICO ? TODAS_LAS_PESTANAS.filter((pestana) => pestana.id === "eventos") : TODAS_LAS_PESTANAS;

interface Propiedades {
  eventos: EventoClimatico[];
  eventoSeleccionado: EventoClimatico | null;
  alSeleccionar: (evento: EventoClimatico) => void;
  filtro: CategoriaEvento | null;
  alCambiarFiltro: (categoria: CategoriaEvento | null) => void;
}

export function ColumnaLateral(propiedades: Propiedades) {
  const [pestanaActiva, setPestanaActiva] = useState<Pestana>("eventos");

  return (
    <aside className="flex h-full min-h-0 flex-col gap-3 overflow-hidden">
      <nav className="flex gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1" role="tablist">
        {PESTANAS.map((pestana) => (
          <button
            key={pestana.id}
            role="tab"
            aria-selected={pestanaActiva === pestana.id}
            onClick={() => setPestanaActiva(pestana.id)}
            className={`flex-1 rounded-lg px-3 py-1.5 text-sm transition ${
              pestanaActiva === pestana.id ? "bg-white/10 text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            {pestana.etiqueta}
          </button>
        ))}
      </nav>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {pestanaActiva === "eventos" && <PanelEventos {...propiedades} />}
        {pestanaActiva === "alertas" && <FormularioAlerta eventoSeleccionado={propiedades.eventoSeleccionado} />}
        {pestanaActiva === "historial" && <EstadisticasHistorial />}
      </div>
    </aside>
  );
}
