import Esqueleto from './Esqueleto.jsx';
import EstadoVacio from './EstadoVacio.jsx';

/**
 * Tabla genérica.
 * columnas: [{ clave, titulo, render?(fila), alinear?: 'derecha'|'centro', ocultarEnMovil?: boolean }]
 */
export default function Tabla({ columnas, filas, cargando, vacio, claveFila = (fila) => fila.id, alHacerClic }) {
  if (cargando) {
    return (
      <div className="space-y-3 p-5">
        {Array.from({ length: 6 }, (_, indice) => (
          <Esqueleto key={indice} className="h-9 w-full" />
        ))}
      </div>
    );
  }
  if (!filas || filas.length === 0) {
    return vacio ?? <EstadoVacio titulo="Sin resultados" descripcion="No hay registros para mostrar." />;
  }
  const alineacion = (columna) =>
    columna.alinear === 'derecha' ? 'text-right' : columna.alinear === 'centro' ? 'text-center' : 'text-left';

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-calido-100 text-xs uppercase tracking-wide text-tinta-500">
            {columnas.map((columna) => (
              <th
                key={columna.clave}
                scope="col"
                className={`px-5 py-3 font-semibold ${alineacion(columna)} ${columna.ocultarEnMovil ? 'hidden md:table-cell' : ''}`}
              >
                {columna.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-calido-100">
          {filas.map((fila) => (
            <tr
              key={claveFila(fila)}
              onClick={alHacerClic ? () => alHacerClic(fila) : undefined}
              className={`transition-colors hover:bg-calido-50 ${alHacerClic ? 'cursor-pointer' : ''}`}
            >
              {columnas.map((columna) => (
                <td
                  key={columna.clave}
                  className={`cifras px-5 py-3 ${alineacion(columna)} ${columna.ocultarEnMovil ? 'hidden md:table-cell' : ''}`}
                >
                  {columna.render ? columna.render(fila) : fila[columna.clave]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
