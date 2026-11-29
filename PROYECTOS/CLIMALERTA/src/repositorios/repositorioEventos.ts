import { clientePrisma } from "@/datos/clientePrisma";
import type { EventoClimatico } from "@/dominio/tipos";

/** Guarda (o actualiza) los eventos observados para construir el historial. */
export async function guardarEventos(eventos: EventoClimatico[]): Promise<void> {
  await clientePrisma.$transaction(
    eventos.map((evento) =>
      clientePrisma.eventoHistorico.upsert({
        where: { id: evento.id },
        create: {
          id: evento.id,
          titulo: evento.titulo,
          categoria: evento.categoria,
          severidad: evento.severidad,
          latitud: evento.latitud,
          longitud: evento.longitud,
          fecha: new Date(evento.fechaIso),
          fuente: evento.fuente,
          enlace: evento.enlace,
          magnitud: evento.magnitud ?? null,
        },
        update: { severidad: evento.severidad },
      }),
    ),
  );
}

export interface EstadisticasHistorial {
  totalRegistrado: number;
  porCategoria: { categoria: string; total: number }[];
  porDia: { dia: string; total: number }[];
}

export async function obtenerEstadisticas(dias: number): Promise<EstadisticasHistorial> {
  const desde = new Date(Date.now() - dias * 24 * 60 * 60 * 1000);

  const [totalRegistrado, agrupadoPorCategoria, filasPorDia] = await Promise.all([
    clientePrisma.eventoHistorico.count({ where: { fecha: { gte: desde } } }),
    clientePrisma.eventoHistorico.groupBy({
      by: ["categoria"],
      where: { fecha: { gte: desde } },
      _count: { _all: true },
    }),
    clientePrisma.$queryRaw<{ dia: Date; total: bigint }[]>`
      SELECT date_trunc('day', "fecha") AS dia, COUNT(*) AS total
      FROM "EventoHistorico"
      WHERE "fecha" >= ${desde}
      GROUP BY dia
      ORDER BY dia`,
  ]);

  return {
    totalRegistrado,
    porCategoria: agrupadoPorCategoria.map((fila) => ({ categoria: fila.categoria, total: fila._count._all })),
    porDia: filasPorDia.map((fila) => ({ dia: fila.dia.toISOString().slice(0, 10), total: Number(fila.total) })),
  };
}
