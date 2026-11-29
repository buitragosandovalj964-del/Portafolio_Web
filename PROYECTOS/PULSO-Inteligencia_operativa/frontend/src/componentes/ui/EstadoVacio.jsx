import { Inbox } from 'lucide-react';

export default function EstadoVacio({ icono: Icono = Inbox, titulo, descripcion, accion }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-calido-100 text-tinta-500">
        <Icono className="size-7" aria-hidden />
      </div>
      <h3 className="text-base font-bold text-tinta-900">{titulo}</h3>
      {descripcion && <p className="mt-1 max-w-sm text-sm text-tinta-500">{descripcion}</p>}
      {accion && <div className="mt-5">{accion}</div>}
    </div>
  );
}
