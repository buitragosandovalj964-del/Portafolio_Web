import { clientePrisma } from "@/datos/clientePrisma";
import type { DatosSuscripcion } from "@/validaciones/esquemaSuscripcion";

export async function guardarSuscripcion(datos: DatosSuscripcion) {
  return clientePrisma.suscripcionAlerta.upsert({
    where: {
      correo_latitud_longitud: { correo: datos.correo, latitud: datos.latitud, longitud: datos.longitud },
    },
    create: datos,
    update: { radioKm: datos.radioKm, magnitudMinima: datos.magnitudMinima },
  });
}
