import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, Printer } from 'lucide-react';
import { apiVentas } from '../../servicios/api.js';
import { mensajeDeError } from '../../servicios/clienteHttp.js';
import { useDatos } from '../../hooks/useDatos.js';
import { useSesion } from '../../contexto/ContextoSesion.jsx';
import { GESTION } from '../../utilidades/permisos.js';
import { ETIQUETAS, formatearFechaHora, formatearMoneda } from '../../utilidades/formato.js';
import Boton from '../../componentes/ui/Boton.jsx';
import { CampoTexto } from '../../componentes/ui/Campos.jsx';
import Esqueleto from '../../componentes/ui/Esqueleto.jsx';
import EstadoVacio from '../../componentes/ui/EstadoVacio.jsx';
import Insignia from '../../componentes/ui/Insignia.jsx';
import Modal from '../../componentes/ui/Modal.jsx';
import { useNotificar } from '../../componentes/ui/Notificaciones.jsx';
import Tabla from '../../componentes/ui/Tabla.jsx';
import Tarjeta from '../../componentes/ui/Tarjeta.jsx';

export default function DetalleVenta() {
  const { id } = useParams();
  const { usuario } = useSesion();
  const notificar = useNotificar();
  const { datos: venta, cargando, error, recargar } = useDatos(() => apiVentas.obtener(id), [id]);
  const [anulando, setAnulando] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [enviando, setEnviando] = useState(false);

  const anular = async (evento) => {
    evento.preventDefault();
    setEnviando(true);
    try {
      await apiVentas.anular(id, motivo);
      notificar.exito('Venta anulada. El stock fue devuelto al inventario.');
      setAnulando(false);
      setMotivo('');
      recargar();
    } catch (excepcion) {
      notificar.error(mensajeDeError(excepcion));
    } finally {
      setEnviando(false);
    }
  };

  const columnas = [
    { clave: 'productName', titulo: 'Producto', render: (l) => <span className="font-semibold text-tinta-900">{l.productName}</span> },
    { clave: 'quantity', titulo: 'Cant.', alinear: 'centro' },
    { clave: 'unitPrice', titulo: 'Precio', alinear: 'derecha', ocultarEnMovil: true, render: (l) => formatearMoneda(l.unitPrice) },
    { clave: 'taxRate', titulo: 'IVA', alinear: 'centro', ocultarEnMovil: true, render: (l) => `${Number(l.taxRate)}%` },
    { clave: 'lineTotal', titulo: 'Total', alinear: 'derecha', render: (l) => <span className="font-bold">{formatearMoneda(l.lineTotal)}</span> },
  ];

  if (error) {
    return <Tarjeta><EstadoVacio titulo="No encontramos esta venta" descripcion={error} accion={<Link to="/app/ventas"><Boton>Volver al historial</Boton></Link>} /></Tarjeta>;
  }

  return (
    <div className="animar-aparecer mx-auto max-w-4xl">
      <Link to="/app/ventas" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-tinta-500 hover:text-tinta-900"><ArrowLeft className="size-4" aria-hidden /> Ventas</Link>

      {cargando || !venta ? <Esqueleto className="h-80 w-full" /> : (
        <>
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="flex items-center gap-3 text-2xl font-extrabold tracking-tight text-tinta-900">
                Venta #{venta.number} <Insignia tono={venta.status === 'COMPLETED' ? 'exito' : 'peligro'}>{ETIQUETAS.estadoVenta[venta.status]}</Insignia>
              </h1>
              <p className="mt-1 text-sm text-tinta-500">{formatearFechaHora(venta.createdAt)} · {venta.userName}</p>
            </div>
            <div className="flex gap-2 print:hidden">
              <Boton variante="secundario" icono={Printer} onClick={() => window.print()}>Imprimir</Boton>
              {GESTION.includes(usuario.role) && venta.status === 'COMPLETED' && (
                <Boton variante="peligroSuave" icono={Ban} onClick={() => setAnulando(true)}>Anular venta</Boton>
              )}
            </div>
          </div>

          {venta.status === 'CANCELLED' && (
            <div role="status" className="mb-6 rounded-2xl border border-peligro-500/20 bg-peligro-100 px-5 py-4 text-sm text-tinta-900">
              <strong>Venta anulada</strong> el {formatearFechaHora(venta.cancelledAt)}. Motivo: {venta.cancelReason}
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-3">
            <Tarjeta titulo="Productos" className="md:col-span-2" cuerpoClassName="!p-0"><Tabla columnas={columnas} filas={venta.items} claveFila={(l) => l.productId} /></Tarjeta>
            <div className="space-y-6">
              <Tarjeta titulo="Resumen">
                <dl className="cifras space-y-2 text-sm">
                  <div className="flex justify-between text-tinta-500"><dt>Subtotal</dt><dd>{formatearMoneda(venta.subtotal)}</dd></div>
                  <div className="flex justify-between text-tinta-500"><dt>Descuento</dt><dd>−{formatearMoneda(venta.discount)}</dd></div>
                  <div className="flex justify-between text-tinta-500"><dt>IVA incluido</dt><dd>{formatearMoneda(venta.taxAmount)}</dd></div>
                  <div className="flex justify-between border-t border-calido-100 pt-2 text-lg font-extrabold text-tinta-900"><dt>Total</dt><dd>{formatearMoneda(venta.total)}</dd></div>
                </dl>
              </Tarjeta>
              <Tarjeta titulo="Información">
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between"><dt className="text-tinta-500">Pago</dt><dd className="font-semibold">{ETIQUETAS.metodoPago[venta.paymentMethod]}</dd></div>
                  <div className="flex justify-between"><dt className="text-tinta-500">Cliente</dt><dd className="font-semibold">{venta.customerName ?? 'General'}</dd></div>
                  <div className="flex justify-between"><dt className="text-tinta-500">Vendedor</dt><dd className="font-semibold">{venta.userName}</dd></div>
                </dl>
              </Tarjeta>
            </div>
          </div>
        </>
      )}

      <Modal abierto={anulando} titulo="Anular venta" onCerrar={() => setAnulando(false)}
        pie={<><Boton variante="secundario" onClick={() => setAnulando(false)}>Cancelar</Boton><Boton variante="peligro" type="submit" form="form-anulacion" cargando={enviando}>Anular venta</Boton></>}>
        <form id="form-anulacion" onSubmit={anular} className="space-y-4">
          <p className="text-sm text-tinta-700">Se devolverá el stock de los productos y quedará registrado quién anuló la venta. Esta acción no se puede deshacer.</p>
          <CampoTexto etiqueta="Motivo de la anulación" required value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ej: error de digitación" />
        </form>
      </Modal>
    </div>
  );
}
