import { Loader2 } from 'lucide-react';

const VARIANTES = {
  primario: 'bg-pulso-500 text-white hover:bg-pulso-600 shadow-sm shadow-pulso-500/25',
  oscuro: 'bg-noche-900 text-white hover:bg-noche-700',
  secundario: 'bg-white text-tinta-900 border border-calido-300 hover:bg-calido-100',
  fantasma: 'text-tinta-700 hover:bg-calido-100',
  peligro: 'bg-peligro-500 text-white hover:bg-red-700',
  peligroSuave: 'bg-peligro-100 text-peligro-500 hover:bg-red-200',
};

const TAMANOS = {
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
};

export default function Boton({
  variante = 'primario', tamano = 'md', cargando = false, icono: Icono, children, className = '', ...resto
}) {
  return (
    <button
      type="button"
      disabled={cargando || resto.disabled}
      className={`inline-flex items-center justify-center rounded-lg font-semibold transition-colors
        disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTES[variante]} ${TAMANOS[tamano]} ${className}`}
      {...resto}
    >
      {cargando ? <Loader2 className="size-4 animate-spin" aria-hidden /> : Icono && <Icono className="size-4" aria-hidden />}
      {children}
    </button>
  );
}
