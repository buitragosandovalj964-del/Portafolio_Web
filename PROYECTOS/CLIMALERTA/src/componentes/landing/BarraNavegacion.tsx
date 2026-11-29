import Link from "next/link";

export function BarraNavegacion() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-4 backdrop-blur-md md:px-12">
      <Link href="/" prefetch={false} className="text-lg font-semibold tracking-tight text-white">
        Clima<span className="text-sky-400">Alerta</span>
      </Link>
      <nav className="flex items-center gap-6 text-sm text-zinc-300">
        <a href="#problema" className="hidden hover:text-white md:block">El problema</a>
        <a href="#como-funciona" className="hidden hover:text-white md:block">Cómo funciona</a>
        <a href="#tecnologia" className="hidden hover:text-white md:block">Tecnología</a>
        <Link href="/monitor" prefetch={false} className="rounded-full bg-white px-4 py-1.5 font-medium text-black transition hover:bg-sky-300">
          Abrir monitor
        </Link>
      </nav>
    </header>
  );
}
