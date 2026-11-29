import { useEffect, useState } from 'react';
import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, ClipboardCheck, Plus } from 'lucide-react';
import { apiInventario, apiProductos, apiProveedores } from '../../servicios/api.js';
import { mensajeDeError } from '../../servicios/clienteHttp.js';
import { useDatos } from '../../hooks/useDatos.js';
import { useFormulario } from '../../hooks/useFormulario.js';
import { ETIQUETAS, formatearFechaHora } from '../../utilidades/formato.js';
import Boton from '../../componentes/ui/Boton.jsx';
import { CampoSelect, CampoTexto } from '../../componentes/ui/Campos.jsx';
import EncabezadoPagina from '../../componentes/ui/EncabezadoPagina.jsx';
import EstadoVacio from '../../componentes/ui/EstadoVacio.jsx';
import Insignia from '../../componentes/ui/Insignia.jsx';
import Modal from '../../componentes/ui/Modal.jsx';
import { useNotificar } from '../../componentes/ui/Notificaciones.jsx';
import Paginacion from '../../componentes/ui/Paginacion.jsx';
import Tabla from '../../componentes/ui/Tabla.jsx';
import Tarjeta from '../../componentes/ui/Tarjeta.jsx';

const TONO_MOVIMIENTO = { ENTRY: 'exito', EXIT: 'alerta', ADJUSTMENT: 'azul', SALE: 'neutro', SALE_CANCEL: 'acento' };

function FormularioMovimiento({ productos, proveedores, productoInicial, onGuardado, onCerrar }) {
  const notificar = useNotificar();
  const { valores, cambiar } = useFormulario({
    productId: productoInicial ?? '', type: 'ENTRY', quantity: '', newStock: '', reason: '', supplierId: '',
  });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const producto = productos.find((p) => String(p.id) === String(valores.productId));

  const guardar = async (evento) => {
    evento.preventDefault();
    setGuardando(true);
    setError('');
    try {
      await apiInventario.registrar({
        productId: Number(valores.productId), type: valores.type,
        quantity: valores.type === 'ADJUSTMENT' ? null : Number(valores.quantity),
        newStock: valores.type === 'ADJUSTMENT' ? Number(valores.newStock) : null,
        reason: valores.reason, supplierId: valores.type === 'ENTRY' && valores.supplierId ? Number(valores.supplierId) : null,
      });
      notificar.exito('Movimiento registrado');
      onGuardado();
    } catch (excepcion) {
      setError(mensajeDeError(excepcion));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal abierto titulo="Registrar movimiento de inventario" onCerrar={onCerrar}
      pie={<><Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton><Boton type="submit" form="form-movimiento" cargando={guardando}>Registrar</Boton></>}>
      <form id="form-movimiento" onSubmit={guardar} className="space-y-4">
        <CampoSelect etiqueta="Producto" required value={valores.productId} onChange={cambiar('productId')}>
          <option value="">Selecciona un producto</option>
          {productos.map((p) => <option key={p.id} value={p.id}>{p.name} (stock {p.stock})</option>)}
        </CampoSelect>
        <CampoSelect etiqueta="Tipo de movimiento" value={valores.type} onChange={cambiar('type')}>
          <option value="ENTRY">Entrada (compra / reposición)</option>
          <option value="EXIT">Salida autorizada (merma, consumo)</option>
          <option value="ADJUSTMENT">Ajuste por conteo físico</option>
        </CampoSelect>
        {valores.type === 'ADJUSTMENT' ? (
          <CampoTexto etiqueta="Stock real contado" type="number" min="0" required value={valores.newStock} onChange={cambiar('newStock')}
            ayuda={producto ? `El sistema tiene ${producto.stock}. Se registrará la diferencia.` : undefined} />
        ) : (
          <CampoTexto etiqueta="Cantidad" type="number" min="1" required value={valores.quantity} onChange={cambiar('quantity')} />
        )}
        {valores.type === 'ENTRY' && (
          <CampoSelect etiqueta="Proveedor (opcional)" value={valores.supplierId} onChange={cambiar('supplierId')}>
            <option value="">Sin proveedor</option>
            {proveedores.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </CampoSelect>
        )}
        <CampoTexto etiqueta={valores.type === 'ENTRY' ? 'Motivo (opcional)' : 'Motivo (obligatorio)'} required={valores.type !== 'ENTRY'}
          value={valores.reason} onChange={cambiar('reason')} placeholder={valores.type === 'EXIT' ? 'Ej: producto vencido' : 'Ej: pedido semanal'} />
        {error && <p role="alert" className="rounded-lg bg-peligro-100 px-3 py-2 text-sm text-peligro-500">{error}</p>}
      </form>
    </Modal>
  );
}

export default function Inventario() {
  const [tipo, setTipo] = useState('');
  const [pagina, setPagina] = useState(0);
  const [abierto, setAbierto] = useState(false);
  useEffect(() => setPagina(0), [tipo]);

  const movimientos = useDatos(() => apiInventario.movimientos({ type: tipo || undefined, page: pagina, size: 15 }), [tipo, pagina]);
  const productos = useDatos(() => apiProductos.buscar({ active: true, size: 100, sortBy: 'name', direction: 'asc' }), []);
  const proveedores = useDatos(() => apiProveedores.buscar({ active: true, size: 100 }), []);
  const bajos = (productos.datos?.content ?? []).filter((p) => p.lowStock);

  const recargarTodo = () => { movimientos.recargar(); productos.recargar(); };

  const columnas = [
    { clave: 'createdAt', titulo: 'Fecha', render: (m) => <span className="whitespace-nowrap text-tinta-700">{formatearFechaHora(m.createdAt)}</span> },
    { clave: 'productName', titulo: 'Producto', render: (m) => <span className="font-semibold text-tinta-900">{m.productName}</span> },
    { clave: 'type', titulo: 'Tipo', render: (m) => <Insignia tono={TONO_MOVIMIENTO[m.type]}>{ETIQUETAS.movimiento[m.type]}</Insignia> },
    { clave: 'quantityChange', titulo: 'Cambio', alinear: 'derecha', render: (m) => (
      <span className={`font-bold ${m.quantityChange > 0 ? 'text-exito-500' : 'text-peligro-500'}`}>{m.quantityChange > 0 ? '+' : ''}{m.quantityChange}</span>) },
    { clave: 'stockAfter', titulo: 'Stock final', alinear: 'derecha', ocultarEnMovil: true },
    { clave: 'reason', titulo: 'Motivo / proveedor', ocultarEnMovil: true, render: (m) => (
      <span className="text-tinta-700">{m.reason ?? '—'}{m.supplierName ? ` · ${m.supplierName}` : ''}</span>) },
    { clave: 'userName', titulo: 'Usuario', ocultarEnMovil: true },
  ];

  return (
    <div className="animar-aparecer">
      <EncabezadoPagina titulo="Inventario" descripcion="Cada cambio de stock queda registrado: quién, cuándo y por qué."
        acciones={<Boton icono={Plus} onClick={() => setAbierto(true)}>Registrar movimiento</Boton>} />

      {bajos.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-alerta-500/30 bg-alerta-100 px-5 py-4 text-sm">
          <AlertTriangle className="size-5 text-alerta-500" aria-hidden />
          <span className="font-semibold text-tinta-900">{bajos.length} producto{bajos.length === 1 ? '' : 's'} con stock bajo:</span>
          <span className="text-tinta-700">{bajos.slice(0, 5).map((p) => `${p.name} (${p.stock})`).join(', ')}{bajos.length > 5 ? '…' : ''}</span>
        </div>
      )}

      <div className="mb-6 grid grid-cols-3 gap-3">
        {[['ENTRY', 'Entradas', ArrowDownToLine], ['EXIT', 'Salidas', ArrowUpFromLine], ['ADJUSTMENT', 'Ajustes', ClipboardCheck]].map(([clave, texto, Icono]) => (
          <button key={clave} type="button" onClick={() => setTipo(tipo === clave ? '' : clave)} aria-pressed={tipo === clave}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-left shadow-tarjeta transition-colors ${tipo === clave ? 'border-noche-900 bg-noche-900 text-white' : 'border-calido-200 bg-white hover:border-calido-300'}`}>
            <Icono className="size-5 text-pulso-500" aria-hidden /><span className="text-sm font-semibold">{texto}</span>
          </button>
        ))}
      </div>

      <Tarjeta titulo="Historial de movimientos" cuerpoClassName="!p-0"
        accion={tipo && <button type="button" onClick={() => setTipo('')} className="text-xs font-semibold text-pulso-600 hover:underline">Quitar filtro</button>}>
        {movimientos.error ? <EstadoVacio titulo="No se pudo cargar el historial" descripcion={movimientos.error} accion={<Boton onClick={movimientos.recargar}>Reintentar</Boton>} /> : (
          <Tabla columnas={columnas} filas={movimientos.datos?.content} cargando={movimientos.cargando}
            vacio={<EstadoVacio titulo="Sin movimientos" descripcion="Los movimientos aparecerán aquí al vender o ajustar inventario." />} />
        )}
        {movimientos.datos && <Paginacion pagina={movimientos.datos.page} totalPaginas={movimientos.datos.totalPages}
          totalElementos={movimientos.datos.totalElements} onCambiar={setPagina} />}
      </Tarjeta>

      {abierto && <FormularioMovimiento productos={productos.datos?.content ?? []} proveedores={proveedores.datos?.content ?? []}
        onCerrar={() => setAbierto(false)} onGuardado={() => { setAbierto(false); recargarTodo(); }} />}
    </div>
  );
}
