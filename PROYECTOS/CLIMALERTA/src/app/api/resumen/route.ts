import { NextResponse } from "next/server";
import { generarResumen } from "@/servicios/servicioResumenIA";
import { esquemaResumen } from "@/validaciones/esquemaResumen";

export async function POST(solicitud: Request) {
  const cuerpo = await solicitud.json().catch(() => null);
  const resultado = esquemaResumen.safeParse(cuerpo);
  if (!resultado.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }
  return NextResponse.json(await generarResumen(resultado.data));
}
