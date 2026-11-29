import Link from "next/link";
import { Aparecer } from "./Aparecer";

export function LlamadoAccion() {
  return (
    <section className="px-6 pb-32 md:px-12">
      <Aparecer className="mx-auto max-w-4xl rounded-3xl border border-white/10 bg-gradient-to-br from-sky-500/15 to-indigo-500/10 p-10 text-center md:p-16">
        <h2 className="text-4xl font-semibold tracking-tight text-white md:text-5xl">Míralo con tus propios ojos.</h2>
        <p className="mx-auto mt-4 max-w-xl text-zinc-400">
          Gira el planeta, filtra por tipo de evento y pide una explicación de lo que ocurre en cualquier punto.
        </p>
        <Link href="/monitor" prefetch={false} className="mt-8 inline-block rounded-full bg-white px-8 py-3 font-medium text-black transition hover:bg-sky-300">
          Abrir el monitor
        </Link>
      </Aparecer>
      <footer className="mx-auto mt-16 max-w-4xl text-center text-xs text-zinc-600">
        Datos: USGS y NASA EONET. Proyecto de portafolio con fines informativos; ante una emergencia, sigue a las autoridades de tu país.
      </footer>
    </section>
  );
}
