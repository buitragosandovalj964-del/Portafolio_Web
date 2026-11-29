import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { apiAsistente } from '../../servicios/api.js';
import { mensajeDeError } from '../../servicios/clienteHttp.js';
import EncabezadoPagina from '../../componentes/ui/EncabezadoPagina.jsx';
import Tarjeta from '../../componentes/ui/Tarjeta.jsx';

const SUGERENCIAS = [
  '¿Cuánto vendí hoy?',
  '¿Qué productos vendí más este mes?',
  '¿Qué productos tienen menos de cinco unidades?',
  '¿Cuál es mi categoría más vendida?',
  '¿Cuáles son mis gastos más altos?',
  '¿Qué productos debería reabastecer?',
  '¿Cómo se comportaron mis ventas esta semana?',
];

function TablaRespuesta({ tabla }) {
  return (
    <div className="mt-3 overflow-x-auto rounded-xl border border-calido-200 bg-white">
      <table className="w-full text-sm">
        <thead><tr className="border-b border-calido-100 text-xs uppercase text-tinta-500">
          {tabla.columns.map((columna) => <th key={columna} className="px-3 py-2 text-left font-semibold">{columna}</th>)}
        </tr></thead>
        <tbody className="divide-y divide-calido-100">
          {tabla.rows.map((fila, indice) => (
            <tr key={indice}>{fila.map((celda, columna) => <td key={columna} className="cifras px-3 py-2">{celda}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Asistente() {
  const [mensajes, setMensajes] = useState([{
    rol: 'asistente',
    texto: 'Hola, soy PULSO AI. Respondo con los datos reales de tu negocio. Elige una pregunta o escribe la tuya.',
  }]);
  const [pregunta, setPregunta] = useState('');
  const [pensando, setPensando] = useState(false);
  const final = useRef(null);

  useEffect(() => { final.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [mensajes, pensando]);

  const preguntar = async (texto) => {
    const limpio = texto.trim();
    if (!limpio || pensando) return;
    setMensajes((previos) => [...previos, { rol: 'usuario', texto: limpio }]);
    setPregunta('');
    setPensando(true);
    try {
      const respuesta = await apiAsistente.preguntar(limpio);
      setMensajes((previos) => [...previos, { rol: 'asistente', texto: respuesta.answer, tabla: respuesta.table, ayuda: respuesta.suggestions }]);
    } catch (excepcion) {
      setMensajes((previos) => [...previos, { rol: 'asistente', texto: mensajeDeError(excepcion), error: true }]);
    } finally {
      setPensando(false);
    }
  };

  return (
    <div className="animar-aparecer mx-auto max-w-3xl">
      <EncabezadoPagina titulo="PULSO AI" descripcion="Pregúntale a tu negocio. Solo consulta tus datos, nunca modifica nada." />
      <Tarjeta cuerpoClassName="!p-0 flex h-[calc(100vh-14rem)] min-h-[28rem] flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto p-5" aria-live="polite">
          {mensajes.map((mensaje, indice) => (
            <div key={indice} className={`flex ${mensaje.rol === 'usuario' ? 'justify-end' : 'justify-start'}`}>
              {mensaje.rol === 'asistente' && <span className="mr-2 mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-noche-900 text-pulso-400"><Sparkles className="size-4" aria-hidden /></span>}
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                mensaje.rol === 'usuario' ? 'rounded-br-sm bg-noche-900 text-white'
                  : mensaje.error ? 'rounded-bl-sm bg-peligro-100 text-peligro-500' : 'rounded-bl-sm bg-calido-100 text-tinta-900'}`}>
                <p className="whitespace-pre-line">{mensaje.texto}</p>
                {mensaje.tabla && <TablaRespuesta tabla={mensaje.tabla} />}
              </div>
            </div>
          ))}
          {pensando && (
            <div className="flex items-center gap-2 text-sm text-tinta-500">
              <span className="grid size-8 place-items-center rounded-full bg-noche-900 text-pulso-400"><Sparkles className="size-4 animate-pulse" aria-hidden /></span>
              Consultando tus datos…
            </div>
          )}
          <div ref={final} />
        </div>

        <div className="border-t border-calido-100 p-4">
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
            {SUGERENCIAS.map((sugerencia) => (
              <button key={sugerencia} type="button" onClick={() => preguntar(sugerencia)} disabled={pensando}
                className="shrink-0 rounded-full border border-calido-300 bg-white px-3 py-1.5 text-xs font-semibold text-tinta-700 transition-colors hover:border-pulso-500 hover:text-pulso-600 disabled:opacity-50">
                {sugerencia}
              </button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); preguntar(pregunta); }} className="flex gap-2">
            <input value={pregunta} onChange={(e) => setPregunta(e.target.value)} maxLength={300} placeholder="Escribe tu pregunta…" aria-label="Pregunta"
              className="h-11 flex-1 rounded-xl border border-calido-300 bg-white px-4 text-sm focus:border-pulso-500 focus:outline-none focus:ring-2 focus:ring-pulso-500/20" />
            <button type="submit" disabled={!pregunta.trim() || pensando} aria-label="Enviar pregunta"
              className="grid size-11 place-items-center rounded-xl bg-pulso-500 text-white hover:bg-pulso-600 disabled:opacity-50"><Send className="size-4" /></button>
          </form>
        </div>
      </Tarjeta>
    </div>
  );
}
