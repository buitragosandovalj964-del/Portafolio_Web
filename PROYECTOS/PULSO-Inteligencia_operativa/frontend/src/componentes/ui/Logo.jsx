/** Marca PULSO: un latido (línea de pulso) en naranja sobre azul noche. */
export default function Logo({ tamano = 'md', conTexto = true, claro = false }) {
  const lado = tamano === 'lg' ? 'size-11' : 'size-9';
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 64 64" className={lado} aria-hidden>
        <rect width="64" height="64" rx="16" fill={claro ? '#ffffff' : '#0B1530'} fillOpacity={claro ? 0.1 : 1} />
        <path d="M8 34h10l6-16 10 30 8-22 4 8h10" fill="none" stroke="#F97316" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {conTexto && (
        <span className={`text-xl font-extrabold tracking-[0.18em] ${claro ? 'text-white' : 'text-noche-900'}`}>PULSO</span>
      )}
    </span>
  );
}
