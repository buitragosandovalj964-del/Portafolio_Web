import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Minus, PackageSearch, Plus, Search, ShoppingCart, Trash2, UserRound } from 'lucide-react';
import { apiClientes, apiProductos, apiVentas } from '../../servicios/api.js';
import { mensajeDeError } from '../../servicios/clienteHttp.js';
import { useDatos } from '../../hooks/useDatos.js';
import { useRetardo } from '../../hooks/useRetardo.js';
import { useSesion } from '../../contexto/ContextoSesion.jsx';
import { ETIQUETAS, formatearMoneda } from '../../utilidades/formato.js';
import Boton from '../../componentes/ui/Boton.jsx';
import EstadoVacio from '../../componentes/ui/EstadoVacio.jsx';
import Esqueleto from '../../componentes/ui/Esqueleto.jsx';
import Modal from '../../componentes/ui/Modal.jsx';
import { useNotificar } from '../../componentes/ui/Notificaciones.jsx';

const METODOS = ['CASH', 'TRANSFER', 'CARD', 'OTHER'];
const DESCUENTO_MAXIMO_CAJERO = 0.1;

/** Panel del carrito. Los totales mostrados son una VISTA PREVIA: el servidor recalcula todo al confirmar. */
function PanelCarrito({ lineas, cambiarCantidad, quitar, clientes, clienteId, setClienteId, metodo, setMetodo,
  descuento, setDescuento, subtotal, totalDescuento, total, errorDescuento, confirmando, onConfirmar }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto">
        {lineas.length === 0 ? (
          <EstadoVacio icono={ShoppingCart} titulo="El carrito está vacío" descripcion="Busca un producto y tócalo para agregarlo." />
        ) : (
          <ul className="divide-y divide-calido-100">
            {lineas.map(({ producto, cantidad }) => (
              <li key={producto.id} className="py-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold leading-tight text-tinta-900">{producto.name}</p>
                  <button type="button" onClick={() => quitar(producto.id)} aria-label={`Quitar ${producto.name}`} className="text-tinta-400 hover:text-peligro-500">
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-lg border border-calido-300">
                    <button type="button" onClick={() => cambiarCantidad(producto.id, cantidad - 1)} aria-label="Disminuir cantidad" className="grid size-8 place-items-center hover:bg-calido-100"><Minus className="size-3.5" /></button>
                    <span className="cifras w-9 text-center text-sm font-bold" aria-label={`Cantidad: ${cantidad}`}>{cantidad}</span>
                    <button type="button" onClick={() => cambiarCantidad(producto.id, cantidad + 1)} aria-label="Aumentar cantidad" disabled={cantidad >= producto.stock} className="grid size-8 place-items-center hover:bg-calido-100 disabled:opacity-40"><Plus className="size-3.5" /></button>
                  </div>
                  <p className="cifras text-sm font-bold text-tinta-900">{formatearMoneda(producto.salePrice * cantidad)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-3 border-t border-calido-100 pt-4">
        <label className="flex items-center gap-2 text-sm">
          <UserRound className="size-4 text-tinta-500" aria-hidden />
          <select aria-label="Cliente" value={clienteId} onChange={(e) => setClienteId(e.target.value)} className="h-9 flex-1 rounded-lg border border-calido-300 bg-white px-2 text-sm">
            <option value="">Cliente general (opcional)</option>
            {clientes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>

        <div role="group" aria-label="Método de pago" className="grid grid-cols-4 gap-1.5">
          {METODOS.map((clave) => (
            <button key={clave} type="button" aria-pressed={metodo === clave} onClick={() => setMetodo(clave)}
              className={`rounded-lg border px-1 py-2 text-xs font-semibold transition-colors ${metodo === clave ? 'border-noche-900 bg-noche-900 text-white' : 'border-calido-300 text-tinta-700 hover:bg-calido-100'}`}>
              {ETIQUETAS.metodoPago[clave]}
            </button>
          ))}
        </div>

        <div>
          <label className="flex items-center justify-between gap-3 text-sm text-tinta-700">
            Descuento ($)
            <input type="number" min="0" step="100" value={descuento} onChange={(e) => setDescuento(e.target.value)} aria-invalid={Boolean(errorDescuento)}
              className="cifras h-9 w-28 rounded-lg border border-calido-300 px-2 text-right text-sm focus:border-pulso-500 focus:outline-none" />
          </label>
          {errorDescuento && <p role="alert" className="mt-1 text-right text-xs text-peligro-500">{errorDescuento}</p>}
        </div>

        <dl className="cifras space-y-1 text-sm">
          <div className="flex justify-between text-tinta-500"><dt>Subtotal</dt><dd>{formatearMoneda(subtotal)}</dd></div>
          {totalDescuento > 0 && <div className="flex justify-between text-tinta-500"><dt>Descuento</dt><dd>−{formatearMoneda(totalDescuento)}</dd></div>}
          <div className="flex justify-between border-t border-calido-100 pt-2 text-lg font-extrabold text-tinta-900"><dt>Total</dt><dd>{formatearMoneda(total)}</dd></div>
        </dl>
        <p className="text-[11px] text-tinta-500">Precios con IVA incluido. El servidor confirma el valor final.</p>

        <Boton tamano="lg" className="w-full" disabled={lineas.length === 0 || Boolean(errorDescuento)} cargando={confirmando} onClick={onConfirmar}>
          Confirmar venta
        </Boton>
      </div>
    </div>
  );
}

export default function PuntoDeVenta() {
  const { usuario } = useSesion();
  const navegar = useNavigate();
  const notificar = useNotificar();
  const [busqueda, setBusqueda] = useState('');
  const textoBusqueda = useRetardo(busqueda, 250);
  const [lineas, setLineas] = useState([]); // [{ producto, cantidad }]
  const [clienteId, setClienteId] = useState('');
  const [metodo, setMetodo] = useState('CASH');
  const [descuento, setDescuento] = useState('');
  const [confirmando, setConfirmando] = useState(false);
  const [ventaCreada, setVentaCreada] = useState(null);
  const [carritoMovil, setCarritoMovil] = useState(false);
  const campoBusqueda = useRef(null);

  const productos = useDatos(() => apiProductos.buscar({ search: textoBusqueda || undefined, active: true, size: 24, sortBy: 'name' }), [textoBusqueda]);
  const clientes = useDatos(() => apiClientes.buscar({ active: true, size: 100 }), []);

  useEffect(() => { campoBusqueda.current?.focus(); }, [ventaCreada]);

  const agregar = (producto) => {
    if (producto.stock <= 0) {
      notificar.error(`"${producto.name}" está agotado`);
      return;
    }
    setLineas((actuales) => {
      const existente = actuales.find((l) => l.producto.id === producto.id);
      if (!existente) return [...actuales, { producto, cantidad: 1 }];
      if (existente.cantidad >= producto.stock) {
        notificar.error(`Solo hay ${producto.stock} unidades de "${producto.name}"`);
        return actuales;
      }
      return actuales.map((l) => (l.producto.id === producto.id ? { ...l, cantidad: l.cantidad + 1 } : l));
    });
  };

  const cambiarCantidad = (id, nueva) => {
    if (nueva < 1) {
      setLineas((actuales) => actuales.filter((l) => l.producto.id !== id));
      return;
    }
    setLineas((actuales) => actuales.map((l) => (l.producto.id === id ? { ...l, cantidad: Math.min(nueva, l.producto.stock) } : l)));
  };
  const quitar = (id) => setLineas((actuales) => actuales.filter((l) => l.producto.id !== id));

  // Escanear un código de barras (o escribirlo exacto) y pulsar Enter agrega el producto directamente.
  const alPresionarEnter = (evento) => {
    if (evento.key !== 'Enter') return;
    const exacto = (productos.datos?.content ?? []).find((p) => p.barcode === busqueda.trim() || p.sku.toLowerCase() === busqueda.trim().toLowerCase());
    if (exacto) { agregar(exacto); setBusqueda(''); }
  };

  const subtotal = useMemo(() => lineas.reduce((suma, l) => suma + l.producto.salePrice * l.cantidad, 0), [lineas]);
  const totalDescuento = Math.max(Number(descuento) || 0, 0);
  const total = Math.max(subtotal - totalDescuento, 0);
  const cantidadTotal = lineas.reduce((suma, l) => suma + l.cantidad, 0);

  let errorDescuento = '';
  if (totalDescuento > subtotal) errorDescuento = 'El descuento supera el subtotal';
  else if (usuario.role === 'CASHIER' && totalDescuento > subtotal * DESCUENTO_MAXIMO_CAJERO) errorDescuento = 'Como cajero puedes dar máximo 10%';

  const confirmar = async () => {
    setConfirmando(true);
    try {
      const venta = await apiVentas.crear({
        customerId: clienteId ? Number(clienteId) : null, paymentMethod: metodo, discount: totalDescuento || null,
        items: lineas.map((l) => ({ productId: l.producto.id, quantity: l.cantidad })),
      });
      setVentaCreada(venta);
      setLineas([]); setDescuento(''); setClienteId(''); setMetodo('CASH'); setCarritoMovil(false); setBusqueda('');
      productos.recargar();
    } catch (excepcion) {
      notificar.error(mensajeDeError(excepcion));
      productos.recargar(); // el stock pudo cambiar mientras vendías
    } finally {
      setConfirmando(false);
    }
  };

  const propsCarrito = { lineas, cambiarCantidad, quitar, clientes: clientes.datos?.content ?? [], clienteId, setClienteId, metodo, setMetodo,
    descuento, setDescuento, subtotal, totalDescuento, total, errorDescuento, confirmando, onConfirmar: confirmar };

  return (
    <div className="animar-aparecer pb-20 lg:pb-0">
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold tracking-tight text-tinta-900">Punto de venta</h1>
        <p className="mt-1 text-sm text-tinta-500">Busca o escanea un producto y tócalo para agregarlo a la venta.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="relative mb-4">
            <Search className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-tinta-400" aria-hidden />
            <input ref={campoBusqueda} type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} onKeyDown={alPresionarEnter}
              placeholder="Buscar por nombre, SKU o escanear código de barras…" aria-label="Buscar productos"
              className="h-12 w-full rounded-xl border border-calido-300 bg-white pl-11 pr-4 text-base shadow-tarjeta focus:border-pulso-500 focus:outline-none focus:ring-2 focus:ring-pulso-500/20" />
          </div>

          {productos.cargando && !productos.datos ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Esqueleto key={i} className="h-28" />)}</div>
          ) : productos.error ? (
            <EstadoVacio titulo="No se pudieron cargar los productos" descripcion={productos.error} accion={<Boton onClick={productos.recargar}>Reintentar</Boton>} />
          ) : productos.datos?.content.length === 0 ? (
            <EstadoVacio icono={PackageSearch} titulo="Ningún producto coincide" descripcion="Revisa la búsqueda o crea el producto en el catálogo." />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {productos.datos.content.map((producto) => {
                const agotado = producto.stock <= 0;
                const enCarrito = lineas.find((l) => l.producto.id === producto.id)?.cantidad ?? 0;
                return (
                  <button key={producto.id} type="button" onClick={() => agregar(producto)} disabled={agotado}
                    className={`relative flex flex-col justify-between rounded-xl border bg-white p-3 text-left shadow-tarjeta transition-all
                      ${agotado ? 'cursor-not-allowed opacity-50' : 'hover:-translate-y-0.5 hover:border-pulso-500'} ${enCarrito ? 'border-pulso-500 ring-1 ring-pulso-500' : 'border-calido-200'}`}>
                    {enCarrito > 0 && <span className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-pulso-500 text-xs font-bold text-white">{enCarrito}</span>}
                    <div>
                      <p className="line-clamp-2 text-sm font-semibold leading-tight text-tinta-900">{producto.name}</p>
                      <p className="mt-0.5 text-[11px] text-tinta-500">{producto.categoryName ?? producto.sku}</p>
                    </div>
                    <div className="mt-3 flex items-end justify-between">
                      <p className="cifras text-base font-extrabold text-tinta-900">{formatearMoneda(producto.salePrice)}</p>
                      <span className={`text-[11px] font-semibold ${agotado ? 'text-peligro-500' : producto.lowStock ? 'text-alerta-500' : 'text-tinta-500'}`}>
                        {agotado ? 'Agotado' : `${producto.stock} disp.`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 h-[calc(100vh-8rem)] rounded-2xl border border-calido-200 bg-white p-5 shadow-tarjeta">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-tinta-900"><ShoppingCart className="size-4" aria-hidden /> Venta actual</h2>
            <div className="h-[calc(100%-2rem)]"><PanelCarrito {...propsCarrito} /></div>
          </div>
        </aside>
      </div>

      {/* Móvil: barra inferior con el total y acceso al carrito */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-calido-200 bg-white p-3 shadow-elevada lg:hidden">
        <Boton tamano="lg" className="w-full justify-between" onClick={() => setCarritoMovil(true)} disabled={lineas.length === 0}>
          <span className="flex items-center gap-2"><ShoppingCart className="size-5" aria-hidden /> Ver carrito ({cantidadTotal})</span>
          <span className="cifras">{formatearMoneda(total)}</span>
        </Boton>
      </div>
      <Modal abierto={carritoMovil} titulo="Venta actual" onCerrar={() => setCarritoMovil(false)}>
        <div className="min-h-[50vh]"><PanelCarrito {...propsCarrito} /></div>
      </Modal>

      <Modal abierto={Boolean(ventaCreada)} titulo="Venta registrada" onCerrar={() => setVentaCreada(null)}
        pie={<>
          <Boton variante="secundario" onClick={() => { const id = ventaCreada.id; setVentaCreada(null); navegar(`/app/ventas/${id}`); }}>Ver detalle</Boton>
          <Boton onClick={() => setVentaCreada(null)}>Nueva venta</Boton>
        </>}>
        {ventaCreada && (
          <div className="text-center">
            <CheckCircle2 className="mx-auto size-14 text-exito-500" aria-hidden />
            <p className="mt-3 text-sm text-tinta-500">Venta #{ventaCreada.number} · {ETIQUETAS.metodoPago[ventaCreada.paymentMethod]}</p>
            <p className="cifras mt-1 text-4xl font-extrabold text-tinta-900">{formatearMoneda(ventaCreada.total)}</p>
            <p className="mt-2 text-xs text-tinta-500">Total confirmado por el servidor · IVA incluido: {formatearMoneda(ventaCreada.taxAmount)}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
