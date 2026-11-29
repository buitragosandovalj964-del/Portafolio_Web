/** URLs de las fuentes de datos abiertas (no requieren llave de API). */
export const FUENTES_DATOS = {
  sismosUsgs:
    "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson",
  eventosNasaEonet:
    "https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=150",
} as const;

/** Segundos que Next.js cachea cada respuesta externa. */
export const SEGUNDOS_CACHE = 600;
