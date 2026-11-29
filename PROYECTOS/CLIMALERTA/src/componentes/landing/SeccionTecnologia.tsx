import { Aparecer } from "./Aparecer";

const GRUPOS = [
  { titulo: "Frontend", elementos: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS v4", "Three.js / React Three Fiber", "GLSL shaders", "Framer Motion"] },
  { titulo: "Backend", elementos: ["Route Handlers", "Zod (validación)", "Agregación resiliente de APIs", "Caché con revalidación"] },
  { titulo: "Datos e IA", elementos: ["PostgreSQL 17", "Prisma ORM 7", "Docker Compose", "Claude (Anthropic API)", "USGS y NASA EONET"] },
];

export function SeccionTecnologia() {
  return (
    <section id="tecnologia" className="mx-auto max-w-6xl px-6 py-32 md:px-12">
      <Aparecer>
        <p className="text-sm uppercase tracking-widest text-sky-400">Tecnología</p>
        <h2 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-5xl">
          Full stack, de los shaders a la base de datos.
        </h2>
      </Aparecer>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {GRUPOS.map((grupo, indice) => (
          <Aparecer key={grupo.titulo} retraso={indice * 0.12}>
            <div className="h-full rounded-2xl border border-white/10 p-6">
              <h3 className="text-lg font-medium text-white">{grupo.titulo}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {grupo.elementos.map((elemento) => (
                  <li key={elemento} className="rounded-full bg-white/5 px-3 py-1 text-sm text-zinc-300">
                    {elemento}
                  </li>
                ))}
              </ul>
            </div>
          </Aparecer>
        ))}
      </div>
    </section>
  );
}
