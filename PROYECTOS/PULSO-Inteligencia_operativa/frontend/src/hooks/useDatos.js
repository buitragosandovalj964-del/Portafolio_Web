import { useCallback, useEffect, useRef, useState } from 'react';
import { mensajeDeError } from '../servicios/clienteHttp.js';

/**
 * Carga datos de la API y expone { datos, cargando, error, recargar }.
 * Ignora respuestas "viejas": si cambian los filtros mientras llega una respuesta anterior, se descarta.
 */
export function useDatos(funcionDeCarga, dependencias = []) {
  const [estado, setEstado] = useState({ datos: null, cargando: true, error: null });
  const contador = useRef(0);

  const cargar = useCallback(() => {
    const numeroDePeticion = ++contador.current;
    setEstado((previo) => ({ ...previo, cargando: true, error: null }));
    funcionDeCarga()
      .then((datos) => {
        if (numeroDePeticion === contador.current) setEstado({ datos, cargando: false, error: null });
      })
      .catch((error) => {
        if (numeroDePeticion === contador.current) {
          setEstado({ datos: null, cargando: false, error: mensajeDeError(error) });
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencias);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { ...estado, recargar: cargar };
}
