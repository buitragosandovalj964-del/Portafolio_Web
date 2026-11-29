import type { CategoriaEvento } from "@/dominio/tipos";

export const ETIQUETAS_CATEGORIA: Record<CategoriaEvento, string> = {
  sismo: "Sismo",
  incendio: "Incendio forestal",
  tormenta: "Tormenta severa",
  volcan: "Actividad volcánica",
  inundacion: "Inundación",
  sequia: "Sequía",
  otro: "Otro",
};

export const COLORES_CATEGORIA: Record<CategoriaEvento, string> = {
  sismo: "#fbbf24",
  incendio: "#f97316",
  tormenta: "#38bdf8",
  volcan: "#ef4444",
  inundacion: "#3b82f6",
  sequia: "#d4a373",
  otro: "#a1a1aa",
};
