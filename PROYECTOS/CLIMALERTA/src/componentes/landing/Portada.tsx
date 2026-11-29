"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import type { EventoClimatico } from "@/dominio/tipos";

const GloboTerrestre = dynamic(
  () => import("../globo/GloboTerrestre").then((modulo) => modulo.GloboTerrestre),
  { ssr: false },
);

interface Propiedades {
  eventos: EventoClimatico[];
}

export function Portada({ eventos }: Propiedades) {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden px-6 md:px-12">
      <div className="absolute inset-0 md:left-[25%]">
        <GloboTerrestre eventos={eventos} eventoSeleccionado={null} permitirZoom={false} />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#05080f] via-[#05080f]/70 to-transparent" />

      <motion.div
        className="relative z-10 max-w-2xl pt-20"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-sky-300">
          <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
          {eventos.length > 0 ? `${eventos.length} eventos activos ahora mismo` : "Conectando con USGS y NASA…"}
        </p>
        <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight text-white md:text-7xl">
          El planeta nunca duerme.
          <span className="block bg-gradient-to-r from-sky-300 to-indigo-400 bg-clip-text text-transparent">
            Entérate a tiempo.
          </span>
        </h1>
        <p className="mt-6 max-w-lg text-lg text-zinc-400">
          Monitor global de sismos, incendios, tormentas y volcanes con datos abiertos de USGS y NASA, buscador de países y guías de
          seguridad para cada tipo de evento.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/monitor" prefetch={false} className="rounded-full bg-sky-500 px-6 py-3 font-medium text-white transition hover:bg-sky-400">
            Explorar el globo en vivo
          </Link>
          <a href="#como-funciona" className="rounded-full border border-white/15 px-6 py-3 text-zinc-200 transition hover:bg-white/10">
            Cómo funciona
          </a>
        </div>
      </motion.div>
    </section>
  );
}
