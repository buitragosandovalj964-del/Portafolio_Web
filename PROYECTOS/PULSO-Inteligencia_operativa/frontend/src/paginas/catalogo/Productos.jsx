import { useEffect, useState } from 'react';
import { PackagePlus, Pencil, Power, Search } from 'lucide-react';
import { apiCategorias, apiProductos } from '../../servicios/api.js';
import { mensajeDeError } from '../../servicios/clienteHttp.js';
import { useDatos } from '../../hooks/useDatos.js';
import { useFormulario } from '../../hooks/useFormulario.js';
import { useRetardo } from '../../hooks/useRetardo.js';
import { useSesion } from '../../contexto/ContextoSesion.jsx';
import { GESTION } from '../../utilidades/permisos.js';
import { formatearMoneda } from '../../utilidades/formato.js';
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

const VACIO = {
  sku: '', name: '', description: '', barcode: '', unit: 'unidad', categoryId: '',
  costPrice: '', salePrice: '', taxRate: '19', minStock: '5', initialStock: '0',
};

function FormularioProducto({ producto, categorias, onGuardado, onCerrar }) {
  const notificar = useNotificar();
  const { valores, cambiar } = useFormulario(producto ? {
    sku: producto.sku, name: producto.name, description: producto.description ?? '', barcode: producto.barcode ?? '',
    unit: producto.unit, categoryId: producto.categoryId ?? '', costPrice: producto.costPrice, salePrice: producto.salePrice,
    taxRate: String(Number(producto.taxRate)), minStock: producto.minStock, initialStock: '0',
  } : VACIO);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const costo = Number(valores.costPrice);
  const precio = Number(valores.salePrice);
  const margen = precio > 0 && costo >= 0 ? ((precio - costo) / precio) * 100 : null;

  const guardar = async (evento) => {
    evento.preventDefault();
    setGuardando(true);
    setError('');
    const cuerpo = {
      sku: valores.sku, name: valores.name, description: valores.description, barcode: valores.barcode,
      unit: valores.unit, categoryId: valores.categoryId || null, costPrice: costo, salePrice: precio,
      taxRate: Number(valores.taxRate), minStock: Number(valores.minStock), initialStock: Number(valores.initialStock || 0),
    };
    try {
      if (producto) await apiProductos.actualizar(producto.id, cuerpo);
      else await apiProductos.crear(cuerpo);
      notificar.exito(producto ? 'Producto actualizado' : 'Producto creado');
      onGuardado();
    } catch (excepcion) {
      setError(mensajeDeError(excepcion));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal abierto titulo={producto ? 'Editar producto' : 'Nuevo producto'} onCerrar={onCerrar} ancho="max-w-2xl"
      pie={<>
        <Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton>
        <Boton type="submit" form="form-producto" cargando={guardando}>Guardar</Boton>
      </>}>
      <form id="form-producto" onSubmit={guardar} className="grid gap-4 sm:grid-cols-2">
        <CampoTexto etiqueta="SKU (código interno)" required value={valores.sku} onChange={cambiar('sku')} />
        <CampoTexto etiqueta="Nombre" required value={valores.name} onChange={cambiar('name')} />
        <CampoSelect etiqueta="Categoría" value={valores.categoryId} onChange={cambiar('categoryId')}>
          <option value="">Sin categoría</option>
          {categorias.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </CampoSelect>
        <CampoTexto etiqueta="Unidad de medida" value={valores.unit} onChange={cambiar('unit')} />
        <CampoTexto etiqueta="Precio de compra (costo)" type="number" min="0" step="1" required value={valores.costPrice} onChange={cambiar('costPrice')} />
        <CampoTexto etiqueta="Precio de venta (IVA incluido)" type="number" min="0" step="1" required value={valores.salePrice} onChange={cambiar('salePrice')}
          ayuda={margen !== null ? `Margen bruto: ${margen.toFixed(1)}%` : undefined} />
        <CampoSelect etiqueta="IVA" value={valores.taxRate} onChange={cambiar('taxRate')}>
          <option value="0">0% (exento)</option><option value="5">5%</option><option value="19">19%</option>
        </CampoSelect>
        <CampoTexto etiqueta="Stock mínimo" type="number" min="0" required value={valores.minStock} onChange={cambiar('minStock')} />
        {!producto && (
          <CampoTexto etiqueta="Stock inicial" type="number" min="0" value={valores.initialStock} onChange={cambiar('initialStock')}
            ayuda="Se registra como un movimiento de inventario." />
        )}
        <CampoTexto etiqueta="Código de barras (opcional)" value={valores.barcode} onChange={cambiar('barcode')} />
        <div className="sm:col-span-2">
          <CampoAreaTexto etiqueta="Descripción (opcional)" value={valores.description} onChange={cambiar('description')} />
        </div>
        {producto && <p className="text-xs text-tinta-500 sm:col-span-2">El stock se modifica desde Inventario para mantener el historial.</p>}
        {error && <p role="alert" className="rounded-lg bg-peligro-100 px-3 py-2 text-sm text-peligro-500 sm:col-span-2">{error}</p>}
      </form>
    </Modal>
  );
}

export default function Productos() {
  const { usuario } = useSesion();
  const notificar = useNotificar();
  const puedeEditar = GESTION.includes(usuario.role);
  const [busqueda, setBusqueda] = useState('');
  const textoBusqueda = useRetardo(busqueda);
  const [categoriaId, setCategoriaId] = useState('');
  const [estado, setEstado] = useState('true');
  const [soloStockBajo, setSoloStockBajo] = useState(false);
  const [orden, setOrden] = useState('name:asc');
  const [pagina, setPagina] = useState(0);
  const [edicion, setEdicion] = useState(null); // null = cerrado, {} = nuevo, objeto = editar

  useEffect(() => setPagina(0), [textoBusqueda, categoriaId, estado, soloStockBajo, orden]);

  const categorias = useDatos(() => apiCategorias.listar(), []);
  const [campoOrden, direccion] = orden.split(':');
  const { datos, cargando, error, recargar } = useDatos(() => apiProductos.buscar({
    search: textoBusqueda || undefined, categoryId: categoriaId || undefined,
    active: estado === '' ? undefined : estado === 'true', lowStock: soloStockBajo,
    page: pagina, size: 12, sortBy: campoOrden, direction: direccion,
  }), [textoBusqueda, categoriaId, estado, soloStockBajo, orden, pagina]);

  const cambiarEstado = async (producto) => {
    try {
      if (producto.active) await apiProductos.desactivar(producto.id);
      else await apiProductos.activar(producto.id);
      notificar.exito(producto.active ? 'Producto desactivado' : 'Producto activado');
      recargar();
    } catch (excepcion) {
      notificar.error(mensajeDeError(excepcion));
    }
  };

  const columnas = [
    { clave: 'name', titulo: 'Producto', render: (p) => (
      <div><p className="font-semibold text-tinta-900">{p.name}</p><p className="text-xs text-tinta-500">{p.sku}{p.barcode ? ` · ${p.barcode}` : ''}</p></div>) },
    { clave: 'categoryName', titulo: 'Categoría', ocultarEnMovil: true, render: (p) => p.categoryName ?? <span className="text-tinta-400">—</span> },
    { clave: 'salePrice', titulo: 'Precio', alinear: 'derecha', render: (p) => <span className="font-semibold">{formatearMoneda(p.salePrice)}</span> },
    ...(puedeEditar ? [{ clave: 'costPrice', titulo: 'Costo', alinear: 'derecha', ocultarEnMovil: true, render: (p) => formatearMoneda(p.costPrice) }] : []),
    { clave: 'stock', titulo: 'Stock', alinear: 'centro', render: (p) => (
      <Insignia tono={p.stock === 0 ? 'peligro' : p.lowStock ? 'alerta' : 'exito'}>{p.stock} {p.unit}</Insignia>) },
    { clave: 'active', titulo: 'Estado', ocultarEnMovil: true, alinear: 'centro', render: (p) => <Insignia tono={p.active ? 'neutro' : 'peligro'}>{p.active ? 'Activo' : 'Inactivo'}</Insignia> },
    ...(puedeEditar ? [{ clave: 'acciones', titulo: '', alinear: 'derecha', render: (p) => (
      <div className="flex justify-end gap-1">
        <Boton variante="fantasma" tamano="sm" icono={Pencil} aria-label={`Editar ${p.name}`} onClick={() => setEdicion(p)} />
        <Boton variante="fantasma" tamano="sm" icono={Power} aria-label={p.active ? `Desactivar ${p.name}` : `Activar ${p.name}`} onClick={() => cambiarEstado(p)} />
      </div>) }] : []),
  ];

  return (
    <div className="animar-aparecer">
      <EncabezadoPagina titulo="Productos" descripcion="Catálogo, precios y existencias de tu negocio."
        acciones={puedeEditar && <Boton icono={PackagePlus} onClick={() => setEdicion({})}>Nuevo producto</Boton>} />

      <Tarjeta cuerpoClassName="!p-0">
        <div className="flex flex-col gap-3 border-b border-calido-100 p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-tinta-400" aria-hidden />
            <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por nombre, SKU o código de barras"
              aria-label="Buscar productos" className="h-10 w-full rounded-lg border border-calido-300 bg-white pl-9 pr-3 text-sm focus:border-pulso-500 focus:outline-none focus:ring-2 focus:ring-pulso-500/20" />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex">
            <select aria-label="Categoría" value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)} className="h-10 rounded-lg border border-calido-300 bg-white px-2 text-sm">
              <option value="">Todas las categorías</option>
              {(categorias.datos ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select aria-label="Estado" value={estado} onChange={(e) => setEstado(e.target.value)} className="h-10 rounded-lg border border-calido-300 bg-white px-2 text-sm">
              <option value="true">Activos</option><option value="false">Inactivos</option><option value="">Todos</option>
            </select>
            <select aria-label="Ordenar" value={orden} onChange={(e) => setOrden(e.target.value)} className="h-10 rounded-lg border border-calido-300 bg-white px-2 text-sm">
              <option value="name:asc">Nombre A-Z</option><option value="name:desc">Nombre Z-A</option>
              <option value="salePrice:desc">Mayor precio</option><option value="salePrice:asc">Menor precio</option>
              <option value="stock:asc">Menor stock</option><option value="stock:desc">Mayor stock</option>
            </select>
            <label className="flex h-10 items-center gap-2 rounded-lg border border-calido-300 bg-white px-3 text-sm">
              <input type="checkbox" checked={soloStockBajo} onChange={(e) => setSoloStockBajo(e.target.checked)} className="accent-pulso-500" /> Stock bajo
            </label>
          </div>
        </div>
        {error ? <EstadoVacio titulo="No se pudieron cargar los productos" descripcion={error} accion={<Boton onClick={recargar}>Reintentar</Boton>} /> : (
          <Tabla columnas={columnas} filas={datos?.content} cargando={cargando}
            vacio={<EstadoVacio titulo="No hay productos con esos filtros" descripcion="Prueba cambiando la búsqueda o crea un producto nuevo." />} />
        )}
        {datos && <Paginacion pagina={datos.page} totalPaginas={datos.totalPages} totalElementos={datos.totalElements} onCambiar={setPagina} />}
      </Tarjeta>

      {edicion && (
        <FormularioProducto producto={edicion.id ? edicion : null} categorias={categorias.datos ?? []}
          onCerrar={() => setEdicion(null)} onGuardado={() => { setEdicion(null); recargar(); }} />
      )}
    </div>
  );
}
