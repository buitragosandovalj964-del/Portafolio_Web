import { useEffect, useState } from 'react';
import { BadgeCheck, CalendarClock, Pencil, Plus, Trash2, Wallet } from 'lucide-react';
import { apiGastos } from '../../servicios/api.js';
import { mensajeDeError } from '../../servicios/clienteHttp.js';
import { useDatos } from '../../hooks/useDatos.js';
import { useFormulario } from '../../hooks/useFormulario.js';
import { useSesion } from '../../contexto/ContextoSesion.jsx';
import { ETIQUETAS, formatearFecha, formatearMoneda, hoyIso } from '../../utilidades/formato.js';
import Boton from '../../componentes/ui/Boton.jsx';
import { CampoAreaTexto, CampoSelect, CampoTexto } from '../../componentes/ui/Campos.jsx';
import EncabezadoPagina from '../../componentes/ui/EncabezadoPagina.jsx';
import EstadoVacio from '../../componentes/ui/EstadoVacio.jsx';
import Insignia from '../../componentes/ui/Insignia.jsx';
import Modal from '../../componentes/ui/Modal.jsx';
import { useNotificar } from '../../componentes/ui/Notificaciones.jsx';
import Paginacion from '../../componentes/ui/Paginacion.jsx';
import Tabla from '../../componentes/ui/Tabla.jsx';
import Tarjeta from '../../componentes/ui/Tarjeta.jsx';

function FormularioGasto({ gasto, onGuardado, onCerrar }) {
  const notificar = useNotificar();
  const { valores, cambiar } = useFormulario({
    category: gasto?.category ?? 'OTHER', description: gasto?.description ?? '', amount: gasto?.amount ?? '',
    expenseDate: gasto?.expenseDate ?? hoyIso(), dueDate: gasto?.dueDate ?? '', status: gasto?.status ?? 'PAID',
    paymentMethod: gasto?.paymentMethod ?? 'CASH', notes: gasto?.notes ?? '',
  });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const pendiente = valores.status === 'PENDING';

  const guardar = async (evento) => {
    evento.preventDefault();
    setGuardando(true);
    setError('');
    const cuerpo = { ...valores, amount: Number(valores.amount), dueDate: valores.dueDate || null, notes: valores.notes || null };
    try {
      if (gasto) await apiGastos.actualizar(gasto.id, cuerpo); else await apiGastos.crear(cuerpo);
      notificar.exito(gasto ? 'Gasto actualizado' : 'Gasto registrado');
      onGuardado();
    } catch (excepcion) {
      setError(mensajeDeError(excepcion));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal abierto titulo={gasto ? 'Editar gasto' : 'Registrar gasto'} onCerrar={onCerrar} ancho="max-w-xl"
      pie={<><Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton><Boton type="submit" form="form-gasto" cargando={guardando}>Guardar</Boton></>}>
      <form id="form-gasto" onSubmit={guardar} className="grid gap-4 sm:grid-cols-2">
        <CampoSelect etiqueta="Categoría" value={valores.category} onChange={cambiar('category')}>
          {Object.entries(ETIQUETAS.categoriaGasto).map(([clave, texto]) => <option key={clave} value={clave}>{texto}</option>)}
        </CampoSelect>
        <CampoTexto etiqueta="Valor ($)" type="number" min="1" step="1" required value={valores.amount} onChange={cambiar('amount')} />
        <div className="sm:col-span-2"><CampoTexto etiqueta="Descripción" required value={valores.description} onChange={cambiar('description')} /></div>
        <CampoTexto etiqueta="Fecha del gasto" type="date" required value={valores.expenseDate} onChange={cambiar('expenseDate')} />
        <CampoSelect etiqueta="Método de pago" value={valores.paymentMethod} onChange={cambiar('paymentMethod')}>
          {Object.entries(ETIQUETAS.metodoPago).map(([clave, texto]) => <option key={clave} value={clave}>{texto}</option>)}
        </CampoSelect>
        <CampoSelect etiqueta="Estado" value={valores.status} onChange={cambiar('status')}>
          <option value="PAID">Pagado</option><option value="PENDING">Pendiente de pago</option>
        </CampoSelect>
        {pendiente && <CampoTexto etiqueta="Vence el" type="date" required value={valores.dueDate} onChange={cambiar('dueDate')} />}
        <div className="sm:col-span-2"><CampoAreaTexto etiqueta="Observaciones (opcional)" value={valores.notes} onChange={cambiar('notes')} /></div>
        {error && <p role="alert" className="rounded-lg bg-peligro-100 px-3 py-2 text-sm text-peligro-500 sm:col-span-2">{error}</p>}
      </form>
    </Modal>
  );
}

export default function Gastos() {
  const { usuario } = useSesion();
  const notificar = useNotificar();
  const [categoria, setCategoria] = useState('');
  const [estado, setEstado] = useState('');
  const [pagina, setPagina] = useState(0);
  const [edicion, setEdicion] = useState(null);
  useEffect(() => setPagina(0), [categoria, estado]);

  const { datos, cargando, error, recargar } = useDatos(() => apiGastos.buscar({
    category: categoria || undefined, status: estado || undefined, page: pagina, size: 12 }), [categoria, estado, pagina]);
  const proximos = useDatos(() => apiGastos.proximos(7), []);

  const refrescar = () => { recargar(); proximos.recargar(); };

  const pagar = async (gasto) => {
    try { await apiGastos.pagar(gasto.id); notificar.exito('Marcado como pagado'); refrescar(); }
    catch (excepcion) { notificar.error(mensajeDeError(excepcion)); }
  };
  const eliminar = async (gasto) => {
    if (!window.confirm(`¿Eliminar el gasto "${gasto.description}"?`)) return;
    try { await apiGastos.eliminar(gasto.id); notificar.exito('Gasto eliminado'); refrescar(); }
    catch (excepcion) { notificar.error(mensajeDeError(excepcion)); }
  };

  const columnas = [
    { clave: 'expenseDate', titulo: 'Fecha', render: (g) => <span className="whitespace-nowrap">{formatearFecha(g.expenseDate)}</span> },
    { clave: 'description', titulo: 'Descripción', render: (g) => (<div><p className="font-semibold text-tinta-900">{g.description}</p><p className="text-xs text-tinta-500">{ETIQUETAS.categoriaGasto[g.category]} · {g.userName}</p></div>) },
    { clave: 'paymentMethod', titulo: 'Pago', ocultarEnMovil: true, render: (g) => ETIQUETAS.metodoPago[g.paymentMethod] },
    { clave: 'status', titulo: 'Estado', render: (g) => (
      g.status === 'PAID' ? <Insignia tono="exito">Pagado</Insignia>
        : <Insignia tono={g.dueDate < hoyIso() ? 'peligro' : 'alerta'}>{g.dueDate < hoyIso() ? 'Vencido' : 'Vence'} {formatearFecha(g.dueDate)}</Insignia>) },
    { clave: 'amount', titulo: 'Valor', alinear: 'derecha', render: (g) => <span className="font-bold">{formatearMoneda(g.amount)}</span> },
    { clave: 'acciones', titulo: '', alinear: 'derecha', render: (g) => (
      <div className="flex justify-end gap-1">
        {g.status === 'PENDING' && <Boton variante="fantasma" tamano="sm" icono={BadgeCheck} aria-label={`Marcar pagado: ${g.description}`} onClick={() => pagar(g)} />}
        <Boton variante="fantasma" tamano="sm" icono={Pencil} aria-label={`Editar ${g.description}`} onClick={() => setEdicion(g)} />
        {usuario.role === 'ADMIN' && <Boton variante="fantasma" tamano="sm" icono={Trash2} aria-label={`Eliminar ${g.description}`} onClick={() => eliminar(g)} />}
      </div>) },
  ];

  return (
    <div className="animar-aparecer">
      <EncabezadoPagina titulo="Gastos" descripcion="Registra lo que sale de tu negocio y no olvides los pagos pendientes."
        acciones={<Boton icono={Plus} onClick={() => setEdicion({})}>Registrar gasto</Boton>} />

      {proximos.datos?.length > 0 && (
        <div className="mb-6 rounded-2xl border border-alerta-500/30 bg-alerta-100 p-5">
          <p className="mb-3 flex items-center gap-2 text-sm font-bold text-tinta-900"><CalendarClock className="size-4 text-alerta-500" aria-hidden /> Pagos vencidos o próximos a vencer (7 días)</p>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {proximos.datos.map((g) => (
              <li key={g.id} className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-sm shadow-tarjeta">
                <div className="min-w-0"><p className="truncate font-semibold text-tinta-900">{g.description}</p>
                  <p className={`text-xs ${g.dueDate < hoyIso() ? 'font-semibold text-peligro-500' : 'text-tinta-500'}`}>{g.dueDate < hoyIso() ? 'Venció' : 'Vence'} {formatearFecha(g.dueDate)}</p></div>
                <span className="cifras font-bold">{formatearMoneda(g.amount)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Tarjeta cuerpoClassName="!p-0">
        <div className="flex flex-col gap-2 border-b border-calido-100 p-4 sm:flex-row">
          <select aria-label="Categoría" value={categoria} onChange={(e) => setCategoria(e.target.value)} className="h-10 rounded-lg border border-calido-300 bg-white px-2 text-sm">
            <option value="">Todas las categorías</option>
            {Object.entries(ETIQUETAS.categoriaGasto).map(([clave, texto]) => <option key={clave} value={clave}>{texto}</option>)}
          </select>
          <select aria-label="Estado" value={estado} onChange={(e) => setEstado(e.target.value)} className="h-10 rounded-lg border border-calido-300 bg-white px-2 text-sm">
            <option value="">Todos los estados</option><option value="PAID">Pagados</option><option value="PENDING">Pendientes</option>
          </select>
        </div>
        {error ? <EstadoVacio titulo="No se pudieron cargar los gastos" descripcion={error} accion={<Boton onClick={recargar}>Reintentar</Boton>} /> : (
          <Tabla columnas={columnas} filas={datos?.content} cargando={cargando}
            vacio={<EstadoVacio icono={Wallet} titulo="Sin gastos registrados" descripcion="Registra arriendo, servicios, nómina y demás gastos para ver a dónde se va el dinero." />} />
        )}
        {datos && <Paginacion pagina={datos.page} totalPaginas={datos.totalPages} totalElementos={datos.totalElements} onCambiar={setPagina} />}
      </Tarjeta>
      {edicion && <FormularioGasto gasto={edicion.id ? edicion : null} onCerrar={() => setEdicion(null)} onGuardado={() => { setEdicion(null); refrescar(); }} />}
    </div>
  );
}
