"use client";

import { COLORES_CATEGORIA, ETIQUETAS_CATEGORIA } from "@/configuracion/categorias";
import type { CategoriaEvento } from "@/dominio/tipos";
import { useHistorial } from "@/ganchos/useHistorial";

export function EstadisticasHistorial() {
  const { datos, noDisponible } = useHistorial(7);

  if (noDisponible) return <p className="text-sm text-zinc-500">El historial no está disponible en este momento.</p>;
  if (!datos) return <p className="text-sm text-zinc-500">Cargando historial…</p>;

  const maximoDia = Math.max(...datos.porDia.map((fila) => fila.total), 1);
  const maximoCategoria = Math.max(...datos.porCategoria.map((fila) => fila.total), 1);

  return (
    <div className="space-y-5 text-sm">
      <p className="text-zinc-400">
        <span className="text-2xl font-semibold text-white">{datos.totalRegistrado}</span> eventos registrados en los últimos 7 días
      </p>

      <div>
        <h3 className="mb-2 text-xs uppercase tracking-wide text-zinc-500">Por día</h3>
        <div className="flex h-28 gap-1.5">
          {datos.porDia.map((fila) => (
            <div key={fila.dia} className="flex h-full flex-1 flex-col items-center gap-1" title={`${fila.dia}: ${fila.total}`}>
              <div className="flex w-full flex-1 items-end">
                <div className="w-full rounded-t bg-sky-400/70" style={{ height: `${(fila.total / maximoDia) * 100}%` }} />
              </div>
              <span className="text-[10px] text-zinc-500">{fila.dia.slice(8)}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-xs uppercase tracking-wide text-zinc-500">Por categoría</h3>
        <ul className="space-y-2">
          {datos.porCategoria.map((fila) => {
            const categoria = fila.categoria as CategoriaEvento;
            return (
              <li key={fila.categoria}>
                <div className="flex justify-between text-xs text-zinc-300">
                  <span>{ETIQUETAS_CATEGORIA[categoria] ?? fila.categoria}</span>
                  <span>{fila.total}</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-white/5">
                  <div className="h-full rounded-full" style={{ width: `${(fila.total / maximoCategoria) * 100}%`, background: COLORES_CATEGORIA[categoria] ?? "#a1a1aa" }} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
