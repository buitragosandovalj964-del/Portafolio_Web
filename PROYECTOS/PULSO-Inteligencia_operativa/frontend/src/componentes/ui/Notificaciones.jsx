import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

const ContextoNotificaciones = createContext(null);

/** Toasts: mensajes breves de éxito o error que desaparecen solos. */
export function ProveedorNotificaciones({ children }) {
  const [notificaciones, setNotificaciones] = useState([]);

  const cerrar = useCallback((id) => {
    setNotificaciones((actuales) => actuales.filter((n) => n.id !== id));
  }, []);

  const mostrar = useCallback((tipo, mensaje) => {
    const id = crypto.randomUUID();
    setNotificaciones((actuales) => [...actuales.slice(-3), { id, tipo, mensaje }]);
    setTimeout(() => cerrar(id), tipo === 'error' ? 6000 : 3500);
  }, [cerrar]);

  const api = useMemo(
    () => ({ exito: (mensaje) => mostrar('exito', mensaje), error: (mensaje) => mostrar('error', mensaje) }),
    [mostrar],
  );

  return (
    <ContextoNotificaciones.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
        {notificaciones.map((n) => (
          <div
            key={n.id}
            role={n.tipo === 'error' ? 'alert' : 'status'}
            className="animar-toast pointer-events-auto flex items-start gap-3 rounded-xl border border-calido-200 bg-white p-4 shadow-elevada"
          >
            {n.tipo === 'error'
              ? <AlertCircle className="mt-0.5 size-5 shrink-0 text-peligro-500" aria-hidden />
              : <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-exito-500" aria-hidden />}
            <p className="flex-1 text-sm text-tinta-900">{n.mensaje}</p>
            <button type="button" onClick={() => cerrar(n.id)} aria-label="Cerrar notificación" className="text-tinta-400 hover:text-tinta-900">
              <X className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ContextoNotificaciones.Provider>
  );
}

export function useNotificar() {
  return useContext(ContextoNotificaciones);
}
