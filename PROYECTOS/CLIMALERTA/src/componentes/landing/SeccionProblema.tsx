import { ETIQUETAS_CATEGORIA, COLORES_CATEGORIA } from "@/configuracion/categorias";
import type { CategoriaEvento } from "@/dominio/tipos";
import { Aparecer } from "./Aparecer";

interface Propiedades {
  conteoPorCategoria: Partial<Record<CategoriaEvento, number>>;
}

export function SeccionProblema({ conteoPorCategoria }: Propiedades) {
  const categorias = Object.entries(conteoPorCategoria) as [CategoriaEvento, number][];

  return (
    <section id="problema" className="mx-auto max-w-6xl px-6 py-32 md:px-12">
      <Aparecer>
        <p className="text-sm uppercase tracking-widest text-sky-400">El problema</p>
        <h2 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-5xl">
          La información para protegerse existe, pero está dispersa y es difícil de entender.
        </h2>
      </Aparecer>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {[
          ["Fuentes fragmentadas", "Cada agencia publica sus datos en un formato distinto. Ver el panorama completo exige abrir muchas páginas."],
          ["Lenguaje técnico", "Magnitudes, coordenadas y comunicados científicos que la mayoría de las personas no sabe traducir en acciones."],
          ["Alertas sin contexto", "Saber que algo ocurrió no basta: importa si está cerca de ti y qué conviene hacer en ese momento."],
        ].map(([titulo, texto], indice) => (
          <Aparecer key={titulo} retraso={indice * 0.12}>
            <div className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <h3 className="text-lg font-medium text-white">{titulo}</h3>
              <p className="mt-2 text-zinc-400">{texto}</p>
            </div>
          </Aparecer>
        ))}
      </div>

      {categorias.length > 0 && (
        <Aparecer retraso={0.2} className="mt-16">
          <p className="text-sm text-zinc-500">Lo que está pasando ahora mismo, según las fuentes oficiales:</p>
          <div className="mt-4 flex flex-wrap gap-4">
            {categorias.map(([categoria, total]) => (
              <div key={categoria} className="rounded-2xl border border-white/10 px-5 py-4">
                <p className="text-3xl font-semibold text-white">{total}</p>
                <p className="mt-1 flex items-center gap-2 text-sm text-zinc-400">
                  <span className="size-2 rounded-full" style={{ background: COLORES_CATEGORIA[categoria] }} />
                  {ETIQUETAS_CATEGORIA[categoria]}
                </p>
              </div>
            ))}
          </div>
        </Aparecer>
      )}
    </section>
  );
}
