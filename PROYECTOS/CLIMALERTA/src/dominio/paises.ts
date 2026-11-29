/** Punto geográfico en grados: [longitud, latitud]. */
export type PuntoGeografico = [number, number];

export interface Pais {
  nombre: string;
  codigo: string;
  latitud: number;
  longitud: number;
  /** Prioridad de la etiqueta: menor número = se muestra desde más lejos. */
  rangoEtiqueta: number;
  /** Contornos del país (cada anillo es una frontera cerrada). */
  anillos: PuntoGeografico[][];
}
