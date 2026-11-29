import { useEffect, useId } from 'react';
import { X } from 'lucide-react';

/** Ventana modal accesible: cierra con Esc o clic fuera, bloquea el scroll del fondo. */
export default function Modal({ abierto, titulo, onCerrar, ancho = 'max-w-lg', children, pie }) {
  const idTitulo = useId();

  useEffect(() => {
    if (!abierto) return undefined;
    const alTeclear = (evento) => evento.key === 'Escape' && onCerrar();
    document.addEventListener('keydown', alTeclear);
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', alTeclear);
      document.body.style.overflow = overflowPrevio;
    };
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-noche-950/60 backdrop-blur-sm" onClick={onCerrar} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        className={`animar-aparecer relative flex max-h-[92vh] w-full flex-col rounded-t-2xl bg-white shadow-elevada sm:rounded-2xl ${ancho}`}
      >
        <header className="flex items-center justify-between border-b border-calido-100 px-6 py-4">
          <h2 id={idTitulo} className="text-lg font-bold text-tinta-900">{titulo}</h2>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="grid size-8 place-items-center rounded-lg text-tinta-500 hover:bg-calido-100"
          >
            <X className="size-5" />
          </button>
        </header>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {pie && <footer className="flex justify-end gap-2 border-t border-calido-100 px-6 py-4">{pie}</footer>}
      </div>
    </div>
  );
}
