"use client";

import { useCallback, useState } from "react";
import { MODO_ESTATICO } from "@/configuracion/entorno";
import type { EventoClimatico } from "@/dominio/tipos";
import { resumenPorReglas } from "@/servicios/servicioResumenReglas";

interface EstadoResumen {
  texto: string | null;
  origen: "ia" | "reglas" | null;
  cargando: boolean;
  error: string | null;
}

const ESTADO_INICIAL: EstadoResumen = { texto: null, origen: null, cargando: false, error: null };

export function useResumen() {
  const [estado, setEstado] = useState<EstadoResumen>(ESTADO_INICIAL);

  const solicitar = useCallback(async (evento: EventoClimatico) => {
    if (MODO_ESTATICO) {
      setEstado({ texto: resumenPorReglas(evento), origen: "reglas", cargando: false, error: null });
      return;
    }
    setEstado({ ...ESTADO_INICIAL, cargando: true });
    try {
      const respuesta = await fetch("/api/resumen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo: evento.titulo,
          categoria: evento.categoria,
          severidad: evento.severidad,
          latitud: evento.latitud,
          longitud: evento.longitud,
          fechaIso: evento.fechaIso,
          magnitud: evento.magnitud,
        }),
      });
      if (!respuesta.ok) throw new Error("No se pudo generar el resumen");
      const datos = (await respuesta.json()) as { texto: string; origen: "ia" | "reglas" };
      setEstado({ texto: datos.texto, origen: datos.origen, cargando: false, error: null });
    } catch (causa) {
      setEstado({ ...ESTADO_INICIAL, error: (causa as Error).message });
    }
  }, []);

  return { ...estado, solicitar };
}
