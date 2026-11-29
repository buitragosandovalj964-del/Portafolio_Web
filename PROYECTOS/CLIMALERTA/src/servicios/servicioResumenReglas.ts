import { ETIQUETAS_CATEGORIA } from "@/configuracion/categorias";
import { RECOMENDACIONES_POR_CATEGORIA } from "@/configuracion/recomendaciones";
import type { DatosResumen } from "@/validaciones/esquemaResumen";

/** Resumen y guía de seguridad sin IA: gratuito y apto para ejecutarse en el navegador. */
export function resumenPorReglas(evento: DatosResumen): string {
  const magnitud = evento.magnitud !== undefined ? ` de magnitud ${evento.magnitud.toFixed(1)}` : "";
  const encabezado = `${ETIQUETAS_CATEGORIA[evento.categoria]}${magnitud} cerca de ${evento.titulo} (severidad ${evento.severidad}).`;
  const pasos = RECOMENDACIONES_POR_CATEGORIA[evento.categoria].map((paso) => `• ${paso}`).join("\n");
  return `${encabezado}\n\n${pasos}`;
}
