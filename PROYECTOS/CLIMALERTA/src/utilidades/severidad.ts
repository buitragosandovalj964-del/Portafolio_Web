import type { NivelSeveridad } from "@/dominio/tipos";

export function severidadPorMagnitud(magnitud: number): NivelSeveridad {
  if (magnitud >= 7) return "critico";
  if (magnitud >= 6) return "alto";
  if (magnitud >= 5) return "medio";
  return "bajo";
}

export const PESO_SEVERIDAD: Record<NivelSeveridad, number> = {
  bajo: 1,
  medio: 2,
  alto: 3,
  critico: 4,
};
