import { z } from "zod";

export const esquemaSuscripcion = z.object({
  correo: z.email("Correo inválido").max(200).transform((valor) => valor.toLowerCase()),
  latitud: z.number().min(-90).max(90),
  longitud: z.number().min(-180).max(180),
  radioKm: z.number().int().min(50).max(5000).default(500),
  magnitudMinima: z.number().min(3).max(9).default(5),
});

export type DatosSuscripcion = z.infer<typeof esquemaSuscripcion>;
