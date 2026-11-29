import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Receipt } from 'lucide-react';
import { apiVentas } from '../../servicios/api.js';
import { useDatos } from '../../hooks/useDatos.js';
import { useSesion } from '../../contexto/ContextoSesion.jsx';
import { ETIQUETAS, formatearFechaHora, formatearMoneda } from '../../utilidades/formato.js';
import Boton from '../../componentes/ui/Boton.jsx';
import EncabezadoPagina from '../../componentes/ui/EncabezadoPagina.jsx';
import EstadoVacio from '../../componentes/ui/EstadoVacio.jsx';
import Insignia from '../../componentes/ui/Insignia.jsx';
import Paginacion from '../../componentes/ui/Paginacion.jsx';
import Tabla from '../../componentes/ui/Tabla.jsx';
import Tarjeta from '../../componentes/ui/Tarjeta.jsx';

export default function HistorialVentas() {
  const navegar = useNavigate();
  const { usuario } = useSesion();
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [estado, setEstado] = useState('');
  const [metodo, setMetodo] = useState('');
  const [pagina, setPagina] = useState(0);
  useEffect(() => setPagina(0), [desde, hasta, estado, metodo]);

  const { datos, cargando, error, recargar } = useDatos(() => apiVentas.listar({
    from: desde || undefined, to: hasta || undefined, status: estado || undefined, paymentMethod: metodo || undefined, page: pagina, size: 15,
  }), [desde, hasta, estado, metodo, pagina]);

  const columnas = [
    { clave: 'number', titulo: 'N.º', render: (v) => <span className="font-bold text-tinta-900">#{v.number}</span> },
    { clave: 'createdAt', titulo: 'Fecha', render: (v) => <span className="whitespace-nowrap">{formatearFechaHora(v.createdAt)}</span> },
    { clave: 'customerName', titulo: 'Cliente', ocultarEnMovil: true, render: (v) => v.customerName ?? <span className="text-tinta-400">General</span> },
    { clave: 'userName', titulo: 'Vendedor', ocultarEnMovil: true },
    { clave: 'paymentMethod', titulo: 'Pago', ocultarEnMovil: true, render: (v) => ETIQUETAS.metodoPago[v.paymentMethod] },
    { clave: 'status', titulo: 'Estado', render: (v) => <Insignia tono={v.status === 'COMPLETED' ? 'exito' : 'peligro'}>{ETIQUETAS.estadoVenta[v.status]}</Insignia> },
    { clave: 'total', titulo: 'Total', alinear: 'derecha', render: (v) => <span className={`font-bold ${v.status === 'CANCELLED' ? 'text-tinta-400 line-through' : 'text-tinta-900'}`}>{formatearMoneda(v.total)}</span> },
  ];

  return (
    <div className="animar-aparecer">
      <EncabezadoPagina titulo="Ventas" descripcion={usuario.role === 'CASHIER' ? 'Tus ventas registradas.' : 'Historial de ventas de tu negocio.'} />
      <Tarjeta cuerpoClassName="!p-0">
        <div className="grid grid-cols-2 gap-2 border-b border-calido-100 p-4 lg:flex lg:items-center">
          <label className="flex items-center gap-2 text-xs font-semibold text-tinta-500">Desde
            <input type="date" value={desde} max={hasta || undefined} onChange={(e) => setDesde(e.target.value)} className="h-9 flex-1 rounded-lg border border-calido-300 bg-white px-2 text-sm font-normal text-tinta-900" /></label>
          <label className="flex items-center gap-2 text-xs font-semibold text-tinta-500">Hasta
            <input type="date" value={hasta} min={desde || undefined} onChange={(e) => setHasta(e.target.value)} className="h-9 flex-1 rounded-lg border border-calido-300 bg-white px-2 text-sm font-normal text-tinta-900" /></label>
          <select aria-label="Estado" value={estado} onChange={(e) => setEstado(e.target.value)} className="h-9 rounded-lg border border-calido-300 bg-white px-2 text-sm">
            <option value="">Todos los estados</option><option value="COMPLETED">Completadas</option><option value="CANCELLED">Anuladas</option></select>
          <select aria-label="Método de pago" value={metodo} onChange={(e) => setMetodo(e.target.value)} className="h-9 rounded-lg border border-calido-300 bg-white px-2 text-sm">
            <option value="">Todos los métodos</option>
            {Object.entries(ETIQUETAS.metodoPago).map(([clave, texto]) => <option key={clave} value={clave}>{texto}</option>)}</select>
          {(desde || hasta || estado || metodo) && <Boton variante="fantasma" tamano="sm" onClick={() => { setDesde(''); setHasta(''); setEstado(''); setMetodo(''); }}>Limpiar</Boton>}
        </div>
        {error ? <EstadoVacio titulo="No se pudo cargar el historial" descripcion={error} accion={<Boton onClick={recargar}>Reintentar</Boton>} /> : (
          <Tabla columnas={columnas} filas={datos?.content} cargando={cargando} alHacerClic={(v) => navegar(`/app/ventas/${v.id}`)}
            vacio={<EstadoVacio icono={Receipt} titulo="Sin ventas" descripcion="No hay ventas que coincidan con los filtros." />} />
        )}
        {datos && <Paginacion pagina={datos.page} totalPaginas={datos.totalPages} totalElementos={datos.totalElements} onCambiar={setPagina} />}
      </Tarjeta>
    </div>
  );
}
