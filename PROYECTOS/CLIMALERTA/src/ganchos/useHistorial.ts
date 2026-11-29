"use client";

import { useEffect, useState } from "react";

export interface DatosHistorial {
  totalRegistrado: number;
  porCategoria: { categoria: string; total: number }[];
  porDia: { dia: string; total: number }[];
}

export function useHistorial(dias = 7) {
  const [datos, setDatos] = useState<DatosHistorial | null>(null);
  const [noDisponible, setNoDisponible] = useState(false);

  useEffect(() => {
    const controlador = new AbortController();
    fetch(`/api/historial?dias=${dias}`, { signal: controlador.signal })
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error("no disponible");
        return respuesta.json() as Promise<DatosHistorial>;
      })
      .then(setDatos)
      .catch((causa: Error) => {
        if (causa.name !== "AbortError") setNoDisponible(true);
      });
    return () => controlador.abort();
  }, [dias]);

  return { datos, noDisponible };
}
