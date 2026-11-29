/** Bloque gris animado que ocupa el lugar del contenido mientras carga. */
export default function Esqueleto({ className = 'h-4 w-full' }) {
  return <div className={`esqueleto ${className}`} aria-hidden />;
}
