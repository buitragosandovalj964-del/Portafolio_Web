"use client";

import { useMemo } from "react";
import type { CategoriaEvento } from "@/dominio/tipos";
import { useEventos } from "@/ganchos/useEventos";
import { Portada } from "./Portada";
import { SeccionProblema } from "./SeccionProblema";

/** Portada y sección del problema con eventos reales, cargados desde el navegador. */
export function ContenidoConDatos() {
  const { datos } = useEventos();
  const eventos = useMemo(() => datos?.eventos ?? [], [datos]);

  const conteoPorCategoria = useMemo(() => {
    const conteo: Partial<Record<CategoriaEvento, number>> = {};
    for (const evento of eventos) conteo[evento.categoria] = (conteo[evento.categoria] ?? 0) + 1;
    return conteo;
  }, [eventos]);

  return (
    <>
      <Portada eventos={eventos} />
      <SeccionProblema conteoPorCategoria={conteoPorCategoria} />
    </>
  );
}
