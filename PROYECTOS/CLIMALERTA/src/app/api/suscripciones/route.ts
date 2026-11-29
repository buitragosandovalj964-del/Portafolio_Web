import { NextResponse } from "next/server";
import { guardarSuscripcion } from "@/repositorios/repositorioSuscripciones";
import { esquemaSuscripcion } from "@/validaciones/esquemaSuscripcion";

export async function POST(solicitud: Request) {
  const cuerpo = await solicitud.json().catch(() => null);
  const resultado = esquemaSuscripcion.safeParse(cuerpo);
  if (!resultado.success) {
    return NextResponse.json({ error: "Datos inválidos", detalles: resultado.error.issues }, { status: 400 });
  }

  try {
    const suscripcion = await guardarSuscripcion(resultado.data);
    return NextResponse.json({ id: suscripcion.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "No se pudo guardar la suscripción" }, { status: 503 });
  }
}
