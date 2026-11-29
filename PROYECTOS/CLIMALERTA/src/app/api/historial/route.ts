import { NextResponse } from "next/server";
import { obtenerEstadisticas } from "@/repositorios/repositorioEventos";

export async function GET(solicitud: Request) {
  const parametro = Number(new URL(solicitud.url).searchParams.get("dias") ?? 7);
  const dias = Number.isFinite(parametro) ? Math.min(Math.max(Math.trunc(parametro), 1), 90) : 7;

  try {
    return NextResponse.json(await obtenerEstadisticas(dias));
  } catch {
    return NextResponse.json({ error: "Historial no disponible" }, { status: 503 });
  }
}
