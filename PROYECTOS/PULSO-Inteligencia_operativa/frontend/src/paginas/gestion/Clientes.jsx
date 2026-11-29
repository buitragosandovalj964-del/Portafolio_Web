import { useEffect, useState } from 'react';
import { History, Pencil, Power, Search, UserPlus, UsersRound } from 'lucide-react';
import { apiClientes } from '../../servicios/api.js';
import { mensajeDeError } from '../../servicios/clienteHttp.js';
import { useDatos } from '../../hooks/useDatos.js';
import { useFormulario } from '../../hooks/useFormulario.js';
import { useRetardo } from '../../hooks/useRetardo.js';
import { useSesion } from '../../contexto/ContextoSesion.jsx';
import { GESTION } from '../../utilidades/permisos.js';
import { ETIQUETAS, formatearFechaHora, formatearMoneda } from '../../utilidades/formato.js';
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

function FormularioCliente({ cliente, onGuardado, onCerrar }) {
  const notificar = useNotificar();
  const { valores, cambiar } = useFormulario({
    name: cliente?.name ?? '', phone: cliente?.phone ?? '', email: cliente?.email ?? '', document: cliente?.document ?? '',
  });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const guardar = async (evento) => {
    evento.preventDefault();
    setGuardando(true);
    setError('');
    try {
      if (cliente) await apiClientes.actualizar(cliente.id, valores);
      else await apiClientes.crear(valores);
      notificar.exito(cliente ? 'Cliente actualizado' : 'Cliente creado');
      onGuardado();
    } catch (excepcion) {
      setError(mensajeDeError(excepcion));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal abierto titulo={cliente ? 'Editar cliente' : 'Nuevo cliente'} onCerrar={onCerrar}
      pie={<><Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton><Boton type="submit" form="form-cliente" cargando={guardando}>Guardar</Boton></>}>
      <form id="form-cliente" onSubmit={guardar} className="space-y-4">
        <CampoTexto etiqueta="Nombre" required value={valores.name} onChange={cambiar('name')} />
        <CampoTexto etiqueta="Teléfono" type="tel" value={valores.phone} onChange={cambiar('phone')} />
        <CampoTexto etiqueta="Correo (opcional)" type="email" value={valores.email} onChange={cambiar('email')} />
        <CampoTexto etiqueta="Identificación (opcional)" value={valores.document} onChange={cambiar('document')}
          ayuda="Solo guarda los datos que realmente necesites." />
        {error && <p role="alert" className="rounded-lg bg-peligro-100 px-3 py-2 text-sm text-peligro-500">{error}</p>}
      </form>
    </Modal>
  );
}

function HistorialCliente({ cliente, onCerrar }) {
  const { datos, cargando } = useDatos(() => apiClientes.historial(cliente.id, { size: 20 }), [cliente.id]);
  const columnas = [
    { clave: 'number', titulo: 'N.º', render: (v) => `#${v.number}` },
    { clave: 'createdAt', titulo: 'Fecha', render: (v) => formatearFechaHora(v.createdAt) },
    { clave: 'status', titulo: 'Estado', render: (v) => <Insignia tono={v.status === 'COMPLETED' ? 'exito' : 'peligro'}>{ETIQUETAS.estadoVenta[v.status]}</Insignia> },
    { clave: 'total', titulo: 'Total', alinear: 'derecha', render: (v) => formatearMoneda(v.total) },
  ];
  return (
    <Modal abierto titulo={`Compras de ${cliente.name}`} onCerrar={onCerrar} ancho="max-w-2xl">
      <Tabla columnas={columnas} filas={datos?.content} cargando={cargando} vacio={<EstadoVacio titulo="Sin compras registradas" />} />
    </Modal>
  );
}

export default function Clientes() {
  const { usuario } = useSesion();
  const notificar = useNotificar();
  const puedeEditar = GESTION.includes(usuario.role);
  const [busqueda, setBusqueda] = useState('');
  const textoBusqueda = useRetardo(busqueda);
  const [pagina, setPagina] = useState(0);
  const [edicion, setEdicion] = useState(null);
  const [historial, setHistorial] = useState(null);
  useEffect(() => setPagina(0), [textoBusqueda]);

  const { datos, cargando, error, recargar } = useDatos(
    () => apiClientes.buscar({ search: textoBusqueda || undefined, page: pagina, size: 12 }), [textoBusqueda, pagina]);

  const cambiarEstado = async (cliente) => {
    try {
      if (cliente.active) await apiClientes.desactivar(cliente.id); else await apiClientes.activar(cliente.id);
      notificar.exito(cliente.active ? 'Cliente desactivado' : 'Cliente activado');
      recargar();
    } catch (excepcion) {
      notificar.error(mensajeDeError(excepcion));
    }
  };

  const columnas = [
    { clave: 'name', titulo: 'Cliente', render: (c) => (<div><p className="font-semibold text-tinta-900">{c.name}</p><p className="text-xs text-tinta-500">{c.phone ?? 'Sin teléfono'}</p></div>) },
    { clave: 'purchaseCount', titulo: 'Compras', alinear: 'centro', ocultarEnMovil: true },
    { clave: 'totalPurchased', titulo: 'Total comprado', alinear: 'derecha', render: (c) => <span className="font-bold">{formatearMoneda(c.totalPurchased)}</span> },
    { clave: 'lastPurchaseAt', titulo: 'Última compra', ocultarEnMovil: true, render: (c) => (c.lastPurchaseAt ? formatearFechaHora(c.lastPurchaseAt) : <span className="text-tinta-400">—</span>) },
    { clave: 'active', titulo: 'Estado', alinear: 'centro', ocultarEnMovil: true, render: (c) => <Insignia tono={c.active ? 'neutro' : 'peligro'}>{c.active ? 'Activo' : 'Inactivo'}</Insignia> },
    ...(puedeEditar ? [{ clave: 'acciones', titulo: '', alinear: 'derecha', render: (c) => (
      <div className="flex justify-end gap-1">
        <Boton variante="fantasma" tamano="sm" icono={History} aria-label={`Historial de ${c.name}`} onClick={() => setHistorial(c)} />
        <Boton variante="fantasma" tamano="sm" icono={Pencil} aria-label={`Editar ${c.name}`} onClick={() => setEdicion(c)} />
        <Boton variante="fantasma" tamano="sm" icono={Power} aria-label={c.active ? `Desactivar ${c.name}` : `Activar ${c.name}`} onClick={() => cambiarEstado(c)} />
      </div>) }] : []),
  ];

  return (
    <div className="animar-aparecer">
      <EncabezadoPagina titulo="Clientes" descripcion="Quién te compra, cuánto y cuándo fue la última vez."
        acciones={puedeEditar && <Boton icono={UserPlus} onClick={() => setEdicion({})}>Nuevo cliente</Boton>} />
      <Tarjeta cuerpoClassName="!p-0">
        <div className="border-b border-calido-100 p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-tinta-400" aria-hidden />
            <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por nombre, teléfono o identificación" aria-label="Buscar clientes"
              className="h-10 w-full rounded-lg border border-calido-300 bg-white pl-9 pr-3 text-sm focus:border-pulso-500 focus:outline-none focus:ring-2 focus:ring-pulso-500/20" />
          </div>
        </div>
        {error ? <EstadoVacio titulo="No se pudieron cargar los clientes" descripcion={error} accion={<Boton onClick={recargar}>Reintentar</Boton>} /> : (
          <Tabla columnas={columnas} filas={datos?.content} cargando={cargando}
            vacio={<EstadoVacio icono={UsersRound} titulo="Aún no hay clientes" descripcion="Registra clientes para conocer su historial de compras." />} />
        )}
        {datos && <Paginacion pagina={datos.page} totalPaginas={datos.totalPages} totalElementos={datos.totalElements} onCambiar={setPagina} />}
      </Tarjeta>
      {edicion && <FormularioCliente cliente={edicion.id ? edicion : null} onCerrar={() => setEdicion(null)} onGuardado={() => { setEdicion(null); recargar(); }} />}
      {historial && <HistorialCliente cliente={historial} onCerrar={() => setHistorial(null)} />}
    </div>
  );
}
