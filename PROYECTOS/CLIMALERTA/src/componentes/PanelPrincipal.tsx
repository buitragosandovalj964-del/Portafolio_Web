"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Pais } from "@/dominio/paises";
import type { CategoriaEvento, EventoClimatico } from "@/dominio/tipos";
import { useEventos } from "@/ganchos/useEventos";
import { usePaises } from "@/ganchos/usePaises";
import type { DestinoCamara } from "./globo/ControlCamara";
import { ColumnaLateral } from "./panel/ColumnaLateral";
import { ControlesGlobo } from "./panel/ControlesGlobo";

const GloboTerrestre = dynamic(
  () => import("./globo/GloboTerrestre").then((modulo) => modulo.GloboTerrestre),
  { ssr: false },
);

export function PanelPrincipal() {
  const { datos, error, cargando } = useEventos();
  const [seleccionado, setSeleccionado] = useState<EventoClimatico | null>(null);
  const [filtro, setFiltro] = useState<CategoriaEvento | null>(null);
  const [modoSatelite, setModoSatelite] = useState(true);
  const [mostrarPaises, setMostrarPaises] = useState(true);
  const [destinoCamara, setDestinoCamara] = useState<DestinoCamara | null>(null);
  const paises = usePaises();

  function seleccionarEvento(evento: EventoClimatico) {
    setSeleccionado(evento);
    setDestinoCamara({ latitud: evento.latitud, longitud: evento.longitud });
  }

  function elegirPais(pais: Pais | null) {
    setDestinoCamara(pais && { latitud: pais.latitud, longitud: pais.longitud });
  }

  const eventosFiltrados = useMemo(
    () => (datos?.eventos ?? []).filter((evento) => !filtro || evento.categoria === filtro),
    [datos, filtro],
  );

  return (
    <section className="grid h-[100svh] grid-cols-1 grid-rows-[1fr_1fr] gap-4 p-4 lg:grid-cols-[1fr_380px] lg:grid-rows-1 lg:p-6">
      <div className="relative min-h-0 overflow-hidden rounded-3xl border border-white/10 bg-black/40">
        <GloboTerrestre
          eventos={eventosFiltrados}
          eventoSeleccionado={seleccionado}
          alSeleccionar={seleccionarEvento}
          modoSatelite={modoSatelite}
          paises={paises}
          mostrarPaises={mostrarPaises}
          destinoCamara={destinoCamara}
        />
        <ControlesGlobo
          paises={paises}
          modoSatelite={modoSatelite}
          mostrarPaises={mostrarPaises}
          alCambiarModoSatelite={setModoSatelite}
          alCambiarMostrarPaises={setMostrarPaises}
          alElegirPais={elegirPais}
        />
        <div className="pointer-events-none absolute left-6 top-6">
          <Link href="/" prefetch={false} className="pointer-events-auto text-xs text-zinc-500 hover:text-zinc-300">← Inicio</Link>
          <h1 className="text-3xl font-semibold tracking-tight text-white">ClimaAlerta</h1>
          <p className="mt-1 max-w-xs text-sm text-zinc-400">
            Monitor global en tiempo casi real de sismos, incendios, tormentas y volcanes.
          </p>
          {datos && (
            <p className="mt-3 text-xs text-sky-300">
              {datos.eventos.length} eventos activos · fuentes: USGS y NASA
            </p>
          )}
        </div>
        {cargando && <p className="absolute inset-0 grid place-items-center text-zinc-400">Cargando datos…</p>}
        {error && <p className="absolute inset-0 grid place-items-center text-red-400">{error}</p>}
      </div>
      <ColumnaLateral
        eventos={datos?.eventos ?? []}
        eventoSeleccionado={seleccionado}
        alSeleccionar={seleccionarEvento}
        filtro={filtro}
        alCambiarFiltro={setFiltro}
      />
    </section>
  );
}
