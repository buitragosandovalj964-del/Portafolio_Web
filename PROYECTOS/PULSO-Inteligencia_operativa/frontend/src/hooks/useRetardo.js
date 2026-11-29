import { useEffect, useState } from 'react';

/** Devuelve el valor solo después de que deja de cambiar por `milisegundos` (para búsquedas mientras se escribe). */
export function useRetardo(valor, milisegundos = 350) {
  const [valorRetardado, setValorRetardado] = useState(valor);
  useEffect(() => {
    const temporizador = setTimeout(() => setValorRetardado(valor), milisegundos);
    return () => clearTimeout(temporizador);
  }, [valor, milisegundos]);
  return valorRetardado;
}
