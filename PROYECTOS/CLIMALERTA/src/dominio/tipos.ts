/** Categorías de riesgo climático/natural que maneja la aplicación. */
export type CategoriaEvento =
  | "sismo"
  | "incendio"
  | "tormenta"
  | "volcan"
  | "inundacion"
  | "sequia"
  | "otro";

export type NivelSeveridad = "bajo" | "medio" | "alto" | "critico";

export interface EventoClimatico {
  id: string;
  titulo: string;
  categoria: CategoriaEvento;
  severidad: NivelSeveridad;
  latitud: number;
  longitud: number;
  fechaIso: string;
  fuente: "USGS" | "NASA EONET";
  enlace: string;
  /** Magnitud solo para sismos. */
  magnitud?: number;
}

export interface RespuestaEventos {
  eventos: EventoClimatico[];
  actualizadoEn: string;
  fuentesConError: string[];
}
