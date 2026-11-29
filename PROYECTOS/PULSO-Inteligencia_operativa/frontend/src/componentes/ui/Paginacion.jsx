import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Paginacion({ pagina, totalPaginas, totalElementos, onCambiar }) {
  if (!totalPaginas || totalPaginas <= 1) {
    return totalElementos > 0 ? (
      <p className="px-5 py-3 text-xs text-tinta-500">{totalElementos} registro{totalElementos === 1 ? '' : 's'}</p>
    ) : null;
  }
  return (
    <nav className="flex items-center justify-between border-t border-calido-100 px-5 py-3" aria-label="Paginación">
      <p className="text-xs text-tinta-500">
        Página {pagina + 1} de {totalPaginas} · {totalElementos} registros
      </p>
      <div className="flex gap-1">
        <button
          type="button"
          onClick={() => onCambiar(pagina - 1)}
          disabled={pagina === 0}
          aria-label="Página anterior"
          className="grid size-8 place-items-center rounded-lg border border-calido-300 hover:bg-calido-100 disabled:opacity-40"
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => onCambiar(pagina + 1)}
          disabled={pagina + 1 >= totalPaginas}
          aria-label="Página siguiente"
          className="grid size-8 place-items-center rounded-lg border border-calido-300 hover:bg-calido-100 disabled:opacity-40"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </nav>
  );
}
