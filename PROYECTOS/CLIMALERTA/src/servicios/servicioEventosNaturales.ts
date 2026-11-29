import { FUENTES_DATOS, SEGUNDOS_CACHE } from "@/configuracion/fuentesDatos";
import type { CategoriaEvento, EventoClimatico } from "@/dominio/tipos";

interface EventoEonet {
  id: string;
  title: string;
  link: string;
  categories: { id: string }[];
  geometry: { date: string; type: string; coordinates: unknown }[];
}

const CATEGORIA_POR_ID_EONET: Record<string, CategoriaEvento> = {
  wildfires: "incendio",
  severeStorms: "tormenta",
  volcanoes: "volcan",
  floods: "inundacion",
  drought: "sequia",
};

export async function obtenerEventosNaturales(): Promise<EventoClimatico[]> {
  const respuesta = await fetch(FUENTES_DATOS.eventosNasaEonet, {
    next: { revalidate: SEGUNDOS_CACHE },
  });
  if (!respuesta.ok) throw new Error(`EONET respondió ${respuesta.status}`);
  const datos = (await respuesta.json()) as { events: EventoEonet[] };

  const eventos: EventoClimatico[] = [];
  for (const evento of datos.events) {
    const ultimaGeometria = evento.geometry.at(-1);
    if (!ultimaGeometria || ultimaGeometria.type !== "Point") continue;
    const [longitud, latitud] = ultimaGeometria.coordinates as [number, number];
    const idCategoria = evento.categories[0]?.id ?? "";

    eventos.push({
      id: `eonet-${evento.id}`,
      titulo: evento.title,
      categoria: CATEGORIA_POR_ID_EONET[idCategoria] ?? "otro",
      severidad: "medio",
      latitud,
      longitud,
      fechaIso: ultimaGeometria.date,
      fuente: "NASA EONET",
      enlace: evento.link,
    });
  }
  return eventos;
}
