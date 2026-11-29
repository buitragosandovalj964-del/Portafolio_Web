import { useEffect, useState } from 'react';
import { History, Pencil, Plus, Power, Search, Truck } from 'lucide-react';
import { apiProveedores } from '../../servicios/api.js';
import { mensajeDeError } from '../../servicios/clienteHttp.js';
import { useDatos } from '../../hooks/useDatos.js';
import { useFormulario } from '../../hooks/useFormulario.js';
import { useRetardo } from '../../hooks/useRetardo.js';
import { formatearFechaHora } from '../../utilidades/formato.js';
import Boton from '../../componentes/ui/Boton.jsx';
import { CampoTexto } from '../../componentes/ui/Campos.jsx';
import EncabezadoPagina from '../../componentes/ui/EncabezadoPagina.jsx';
import EstadoVacio from '../../componentes/ui/EstadoVacio.jsx';
import Insignia from '../../componentes/ui/Insignia.jsx';
import Modal from '../../componentes/ui/Modal.jsx';
import { useNotificar } from '../../componentes/ui/Notificaciones.jsx';
import Paginacion from '../../componentes/ui/Paginacion.jsx';
import Tabla from '../../componentes/ui/Tabla.jsx';
import Tarjeta from '../../componentes/ui/Tarjeta.jsx';

function FormularioProveedor({ proveedor, onGuardado, onCerrar }) {
  const notificar = useNotificar();
  const { valores, cambiar } = useFormulario({
    name: proveedor?.name ?? '', taxId: proveedor?.taxId ?? '', contactName: proveedor?.contactName ?? '',
    phone: proveedor?.phone ?? '', email: proveedor?.email ?? '', address: proveedor?.address ?? '',
  });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const guardar = async (evento) => {
    evento.preventDefault();
    setGuardando(true);
    setError('');
    try {
      if (proveedor) await apiProveedores.actualizar(proveedor.id, valores);
      else await apiProveedores.crear(valores);
      notificar.exito(proveedor ? 'Proveedor actualizado' : 'Proveedor creado');
      onGuardado();
    } catch (excepcion) {
      setError(mensajeDeError(excepcion));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal abierto titulo={proveedor ? 'Editar proveedor' : 'Nuevo proveedor'} onCerrar={onCerrar} ancho="max-w-xl"
      pie={<><Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton><Boton type="submit" form="form-proveedor" cargando={guardando}>Guardar</Boton></>}>
      <form id="form-proveedor" onSubmit={guardar} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><CampoTexto etiqueta="Nombre" required value={valores.name} onChange={cambiar('name')} /></div>
        <CampoTexto etiqueta="NIT (opcional)" value={valores.taxId} onChange={cambiar('taxId')} />
        <CampoTexto etiqueta="Persona de contacto" value={valores.contactName} onChange={cambiar('contactName')} />
        <CampoTexto etiqueta="Teléfono" type="tel" value={valores.phone} onChange={cambiar('phone')} />
        <CampoTexto etiqueta="Correo" type="email" value={valores.email} onChange={cambiar('email')} />
        <div className="sm:col-span-2"><CampoTexto etiqueta="Dirección" value={valores.address} onChange={cambiar('address')} /></div>
        {error && <p role="alert" className="rounded-lg bg-peligro-100 px-3 py-2 text-sm text-peligro-500 sm:col-span-2">{error}</p>}
      </form>
    </Modal>
  );
}

function Abastecimientos({ proveedor, onCerrar }) {
  const { datos, cargando } = useDatos(() => apiProveedores.abastecimientos(proveedor.id, { size: 20 }), [proveedor.id]);
  const columnas = [
    { clave: 'createdAt', titulo: 'Fecha', render: (m) => formatearFechaHora(m.createdAt) },
    { clave: 'productName', titulo: 'Producto', render: (m) => <span className="font-semibold">{m.productName}</span> },
    { clave: 'quantityChange', titulo: 'Cantidad', alinear: 'derecha', render: (m) => `+${m.quantityChange}` },
  ];
  return (
    <Modal abierto titulo={`Abastecimiento · ${proveedor.name}`} onCerrar={onCerrar} ancho="max-w-2xl">
      <Tabla columnas={columnas} filas={datos?.content} cargando={cargando}
        vacio={<EstadoVacio titulo="Sin entradas registradas" descripcion="Cuando registres una entrada de inventario con este proveedor, aparecerá aquí." />} />
    </Modal>
  );
}

export default function Proveedores() {
  const notificar = useNotificar();
  const [busqueda, setBusqueda] = useState('');
  const textoBusqueda = useRetardo(busqueda);
  const [pagina, setPagina] = useState(0);
  const [edicion, setEdicion] = useState(null);
  const [abastecimiento, setAbastecimiento] = useState(null);
  useEffect(() => setPagina(0), [textoBusqueda]);

  const { datos, cargando, error, recargar } = useDatos(() => apiProveedores.buscar({ search: textoBusqueda || undefined, page: pagina, size: 12 }), [textoBusqueda, pagina]);

  const cambiarEstado = async (proveedor) => {
    try {
      if (proveedor.active) await apiProveedores.desactivar(proveedor.id); else await apiProveedores.activar(proveedor.id);
      notificar.exito(proveedor.active ? 'Proveedor desactivado' : 'Proveedor activado');
      recargar();
    } catch (excepcion) {
      notificar.error(mensajeDeError(excepcion));
    }
  };

  const columnas = [
    { clave: 'name', titulo: 'Proveedor', render: (p) => (<div><p className="font-semibold text-tinta-900">{p.name}</p><p className="text-xs text-tinta-500">{p.taxId ? `NIT ${p.taxId}` : 'Sin NIT'}</p></div>) },
    { clave: 'contactName', titulo: 'Contacto', ocultarEnMovil: true, render: (p) => (<div><p>{p.contactName ?? '—'}</p><p className="text-xs text-tinta-500">{p.phone ?? ''}</p></div>) },
    { clave: 'email', titulo: 'Correo', ocultarEnMovil: true, render: (p) => p.email ?? <span className="text-tinta-400">—</span> },
    { clave: 'active', titulo: 'Estado', alinear: 'centro', render: (p) => <Insignia tono={p.active ? 'neutro' : 'peligro'}>{p.active ? 'Activo' : 'Inactivo'}</Insignia> },
    { clave: 'acciones', titulo: '', alinear: 'derecha', render: (p) => (
      <div className="flex justify-end gap-1">
        <Boton variante="fantasma" tamano="sm" icono={History} aria-label={`Abastecimiento de ${p.name}`} onClick={() => setAbastecimiento(p)} />
        <Boton variante="fantasma" tamano="sm" icono={Pencil} aria-label={`Editar ${p.name}`} onClick={() => setEdicion(p)} />
        <Boton variante="fantasma" tamano="sm" icono={Power} aria-label={p.active ? `Desactivar ${p.name}` : `Activar ${p.name}`} onClick={() => cambiarEstado(p)} />
      </div>) },
  ];

  return (
    <div className="animar-aparecer">
      <EncabezadoPagina titulo="Proveedores" descripcion="Quién te surte y qué mercancía te ha entregado." acciones={<Boton icono={Plus} onClick={() => setEdicion({})}>Nuevo proveedor</Boton>} />
      <Tarjeta cuerpoClassName="!p-0">
        <div className="border-b border-calido-100 p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-tinta-400" aria-hidden />
            <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por nombre, contacto o NIT" aria-label="Buscar proveedores"
              className="h-10 w-full rounded-lg border border-calido-300 bg-white pl-9 pr-3 text-sm focus:border-pulso-500 focus:outline-none focus:ring-2 focus:ring-pulso-500/20" />
          </div>
        </div>
        {error ? <EstadoVacio titulo="No se pudieron cargar los proveedores" descripcion={error} accion={<Boton onClick={recargar}>Reintentar</Boton>} /> : (
          <Tabla columnas={columnas} filas={datos?.content} cargando={cargando}
            vacio={<EstadoVacio icono={Truck} titulo="Aún no hay proveedores" descripcion="Registra a quienes te surten para llevar el historial de abastecimiento." />} />
        )}
        {datos && <Paginacion pagina={datos.page} totalPaginas={datos.totalPages} totalElementos={datos.totalElements} onCambiar={setPagina} />}
      </Tarjeta>
      {edicion && <FormularioProveedor proveedor={edicion.id ? edicion : null} onCerrar={() => setEdicion(null)} onGuardado={() => { setEdicion(null); recargar(); }} />}
      {abastecimiento && <Abastecimientos proveedor={abastecimiento} onCerrar={() => setAbastecimiento(null)} />}
    </div>
  );
}
