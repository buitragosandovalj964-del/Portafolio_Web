import { FUENTES_DATOS, SEGUNDOS_CACHE } from "@/configuracion/fuentesDatos";
import type { EventoClimatico } from "@/dominio/tipos";
import { severidadPorMagnitud } from "@/utilidades/severidad";

interface CaracteristicaUsgs {
  id: string;
  properties: { mag: number; place: string; time: number; url: string };
  geometry: { coordinates: [number, number, number] };
}

export async function obtenerSismos(): Promise<EventoClimatico[]> {
  const respuesta = await fetch(FUENTES_DATOS.sismosUsgs, {
    next: { revalidate: SEGUNDOS_CACHE },
  });
  if (!respuesta.ok) throw new Error(`USGS respondió ${respuesta.status}`);
  const datos = (await respuesta.json()) as { features: CaracteristicaUsgs[] };

  return datos.features.map((sismo) => ({
    id: `usgs-${sismo.id}`,
    titulo: sismo.properties.place ?? "Sismo",
    categoria: "sismo",
    severidad: severidadPorMagnitud(sismo.properties.mag),
    latitud: sismo.geometry.coordinates[1],
    longitud: sismo.geometry.coordinates[0],
    fechaIso: new Date(sismo.properties.time).toISOString(),
    fuente: "USGS",
    enlace: sismo.properties.url,
    magnitud: sismo.properties.mag,
  }));
}
