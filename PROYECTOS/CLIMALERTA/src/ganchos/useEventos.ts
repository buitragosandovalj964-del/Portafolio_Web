"use client";

import { useEffect, useState } from "react";
import { MODO_ESTATICO } from "@/configuracion/entorno";
import type { RespuestaEventos } from "@/dominio/tipos";
import { obtenerTodosLosEventos } from "@/servicios/servicioEventos";

export function useEventos() {
  const [datos, setDatos] = useState<RespuestaEventos | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controlador = new AbortController();
    const peticion: Promise<RespuestaEventos> = MODO_ESTATICO
      ? obtenerTodosLosEventos()
      : fetch("/api/eventos", { signal: controlador.signal }).then((respuesta) => {
          if (!respuesta.ok) throw new Error("No se pudieron cargar los eventos");
          return respuesta.json() as Promise<RespuestaEventos>;
        });

    peticion
      .then((resultado) => {
        if (!controlador.signal.aborted) setDatos(resultado);
      })
      .catch((causa: Error) => {
        if (causa.name !== "AbortError") setError(causa.message);
      });
    return () => controlador.abort();
  }, []);

  return { datos, error, cargando: !datos && !error };
}
