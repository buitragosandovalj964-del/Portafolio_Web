"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import type { Pais } from "@/dominio/paises";
import type { EventoClimatico } from "@/dominio/tipos";
import { Atmosfera } from "./Atmosfera";
import { ControlCamara, type DestinoCamara } from "./ControlCamara";
import { EtiquetasPaises } from "./EtiquetasPaises";
import { FronterasPaises } from "./FronterasPaises";
import { MarcadorEvento } from "./MarcadorEvento";
import { Nubes } from "./Nubes";
import { DIRECCION_SOL, Planeta } from "./Planeta";

interface Propiedades {
  eventos: EventoClimatico[];
  eventoSeleccionado: EventoClimatico | null;
  alSeleccionar?: (evento: EventoClimatico) => void;
  /** Desactívalo en la landing para no bloquear el scroll de la página. */
  permitirZoom?: boolean;
  modoSatelite?: boolean;
  /** Si se entregan países y `mostrarPaises` es true, se dibujan fronteras y nombres. */
  paises?: Pais[];
  mostrarPaises?: boolean;
  destinoCamara?: DestinoCamara | null;
}

export function GloboTerrestre({
  eventos,
  eventoSeleccionado,
  alSeleccionar,
  permitirZoom = true,
  modoSatelite = false,
  paises = [],
  mostrarPaises = false,
  destinoCamara = null,
}: Propiedades) {
  return (
    <Canvas camera={{ position: [0, 0.4, 3.2], fov: 42 }} dpr={[1, 2]} gl={{ antialias: true }}>
      <ambientLight intensity={0.25} />
      <directionalLight position={DIRECCION_SOL.toArray().map((valor) => valor * 10) as [number, number, number]} intensity={2.2} />
      <Stars radius={60} depth={40} count={4000} factor={3.5} fade speed={0.5} />
      <Suspense fallback={null}>
        <Planeta modoSatelite={modoSatelite} />
        {!modoSatelite && <Nubes />}
      </Suspense>
      <Atmosfera />

      {paises.length > 0 && (
        <>
          <FronterasPaises paises={paises} visible={mostrarPaises} />
          <EtiquetasPaises paises={paises} visible={mostrarPaises} />
        </>
      )}

      {eventos.map((evento) => (
        <MarcadorEvento
          key={evento.id}
          evento={evento}
          seleccionado={evento.id === eventoSeleccionado?.id}
          alSeleccionar={alSeleccionar ?? (() => undefined)}
        />
      ))}

      <ControlCamara destino={destinoCamara} permitirZoom={permitirZoom} />
    </Canvas>
  );
}
