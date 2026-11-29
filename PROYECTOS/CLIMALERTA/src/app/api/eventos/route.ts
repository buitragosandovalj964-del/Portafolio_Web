import { NextResponse } from "next/server";
import { guardarEventos } from "@/repositorios/repositorioEventos";
import { obtenerTodosLosEventos } from "@/servicios/servicioEventos";

export async function GET() {
  const respuesta = await obtenerTodosLosEventos();

  // El historial es opcional: si la base de datos no responde, la API sigue sirviendo los eventos
  guardarEventos(respuesta.eventos).catch(() => undefined);

  return NextResponse.json(respuesta);
}
