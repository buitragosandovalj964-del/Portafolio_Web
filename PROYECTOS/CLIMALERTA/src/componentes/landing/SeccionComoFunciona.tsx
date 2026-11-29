import { Aparecer } from "./Aparecer";

const PASOS = [
  { numero: "01", titulo: "Unifica", texto: "Consolida en una sola API los datos abiertos de USGS (sismos) y NASA EONET (incendios, volcanes, tormentas)." },
  { numero: "02", titulo: "Visualiza", texto: "Un globo 3D interactivo ubica cada evento sobre el planeta, con color por tipo y tamaño por severidad." },
  { numero: "03", titulo: "Explica", texto: "Cada evento se traduce a lenguaje simple con acciones concretas de seguridad (la versión completa puede usar IA de Claude)." },
  { numero: "04", titulo: "Avisa", texto: "En la versión completa, define un punto y un radio: el sistema guarda tu suscripción para alertarte de lo que ocurra cerca." },
];

export function SeccionComoFunciona() {
  return (
    <section id="como-funciona" className="bg-white/[0.02] py-32">
      <div className="mx-auto max-w-6xl px-6 md:px-12">
        <Aparecer>
          <p className="text-sm uppercase tracking-widest text-sky-400">Cómo funciona</p>
          <h2 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-5xl">
            De datos científicos a decisiones simples.
          </h2>
        </Aparecer>

        <ol className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 md:grid-cols-2">
          {PASOS.map((paso, indice) => (
            <li key={paso.numero} className="bg-[#070b14] p-8">
              <Aparecer retraso={indice * 0.1}>
                <span className="font-mono text-sm text-sky-400">{paso.numero}</span>
                <h3 className="mt-3 text-2xl font-medium text-white">{paso.titulo}</h3>
                <p className="mt-2 text-zinc-400">{paso.texto}</p>
              </Aparecer>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
