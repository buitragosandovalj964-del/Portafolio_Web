/**
 * Modo estático: se activa al compilar para GitHub Pages (sin servidor ni base de datos).
 * En ese modo el navegador consulta USGS y NASA directamente y los resúmenes son siempre por reglas (sin costo).
 */
export const MODO_ESTATICO = process.env.NEXT_PUBLIC_MODO_ESTATICO === "true";

/** Prefijo de ruta cuando el sitio vive en una subcarpeta (por ejemplo /CLIMALERTA en GitHub Pages). */
export const RUTA_BASE = process.env.NEXT_PUBLIC_RUTA_BASE ?? "";

/** Ruta de un archivo de /public respetando el prefijo del sitio. */
export function rutaPublica(ruta: string): string {
  return `${RUTA_BASE}${ruta}`;
}
