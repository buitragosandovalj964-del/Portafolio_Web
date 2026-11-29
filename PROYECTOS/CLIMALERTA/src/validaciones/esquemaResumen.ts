import { z } from "zod";

export const esquemaResumen = z.object({
  titulo: z.string().min(1).max(200),
  categoria: z.enum(["sismo", "incendio", "tormenta", "volcan", "inundacion", "sequia", "otro"]),
  severidad: z.enum(["bajo", "medio", "alto", "critico"]),
  latitud: z.number().min(-90).max(90),
  longitud: z.number().min(-180).max(180),
  fechaIso: z.string().max(40),
  magnitud: z.number().min(0).max(10).optional(),
});

export type DatosResumen = z.infer<typeof esquemaResumen>;
