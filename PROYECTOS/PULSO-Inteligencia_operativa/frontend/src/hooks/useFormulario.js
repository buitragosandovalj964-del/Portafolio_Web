import { useCallback, useState } from 'react';

/** Estado de formulario simple: valores + helper para enlazar inputs. */
export function useFormulario(valoresIniciales) {
  const [valores, setValores] = useState(valoresIniciales);

  const cambiar = useCallback((campo) => (evento) => {
    const valor = evento.target.type === 'checkbox' ? evento.target.checked : evento.target.value;
    setValores((previo) => ({ ...previo, [campo]: valor }));
  }, []);

  const establecer = useCallback((campo, valor) => setValores((previo) => ({ ...previo, [campo]: valor })), []);
  const reiniciar = useCallback((nuevos) => setValores(nuevos ?? valoresIniciales), [valoresIniciales]);

  return { valores, cambiar, establecer, reiniciar };
}
