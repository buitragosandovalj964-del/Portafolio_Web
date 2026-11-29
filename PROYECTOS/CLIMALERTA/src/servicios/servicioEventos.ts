import type { RespuestaEventos } from "@/dominio/tipos";
import { obtenerEventosNaturales } from "./servicioEventosNaturales";
import { obtenerSismos } from "./servicioSismos";

/** Agrega todas las fuentes; si una falla, las demás siguen funcionando. */
export async function obtenerTodosLosEventos(): Promise<RespuestaEventos> {
  const fuentes = [
    { nombre: "USGS", cargar: obtenerSismos },
    { nombre: "NASA EONET", cargar: obtenerEventosNaturales },
  ];
  const resultados = await Promise.allSettled(fuentes.map((f) => f.cargar()));

  const eventos = resultados.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  const fuentesConError = resultados.flatMap((r, indice) =>
    r.status === "rejected" ? [fuentes[indice].nombre] : [],
  );

  eventos.sort((a, b) => b.fechaIso.localeCompare(a.fechaIso));
  return { eventos, actualizadoEn: new Date().toISOString(), fuentesConError };
}
